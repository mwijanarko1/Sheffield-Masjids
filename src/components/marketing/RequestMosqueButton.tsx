"use client";

import Script from "next/script";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TURNSTILE_SITE_KEY } from "@/lib/site";
import { FIELD, PRIMARY_BUTTON } from "./form-styles";

type Turnstile = {
  render(element: HTMLElement, options: { sitekey: string; action: string }): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

interface RequestMosqueButtonProps {
  /** City the request is scoped to, shown in the dialog and email. */
  cityName?: string;
  className?: string;
  children?: ReactNode;
}

export default function RequestMosqueButton({ cityName, className, children }: RequestMosqueButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <RequestMosqueDialog cityName={cityName} open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          {children ?? (
            <>
              <Plus size={18} aria-hidden />
              Request a mosque{cityName ? <span className="sr-only"> in {cityName}</span> : null}
            </>
          )}
        </button>
      </DialogTrigger>
    </RequestMosqueDialog>
  );
}

interface RequestMosqueDialogProps {
  cityName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
  children?: ReactNode;
}

export function RequestMosqueDialog({
  cityName,
  open,
  onOpenChange,
  onCloseAutoFocus,
  children,
}: RequestMosqueDialogProps) {
  const [scriptReady, setScriptReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    // The dialog body mounts on open, so wait for its container before rendering the widget.
    if (!open || !scriptReady || !container || !window.turnstile) return;
    const id = window.turnstile.render(container, { sitekey: TURNSTILE_SITE_KEY, action: "mosque_request" });
    widgetId.current = id;
    return () => {
      window.turnstile?.remove(id);
      container.replaceChildren();
    };
  }, [open, scriptReady, container]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setNotice("");
    try {
      const response = await fetch("/api/contact", { method: "POST", body: new FormData(form) });
      if (response.ok) {
        form.reset();
        setNotice("Request sent. We will check the mosque and add it if we can verify its times.");
      } else {
        // SAFETY: /api/contact returns { error } on non-2xx; no other success shape exists.
        const result = (await response.json()) as { error: string };
        setNotice(result.error);
      }
    } catch {
      setNotice("Your request was not sent. Please try again later.");
    } finally {
      // A Turnstile token works once, so get a new one for any further attempt.
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children}
      <DialogContent showCloseButton={false} className="grid max-h-[calc(100dvh-1.5rem)] max-w-md overflow-y-auto" onCloseAutoFocus={onCloseAutoFocus}>
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setScriptReady(true)}
        />
        <DialogClose
          aria-label="Close"
          className="liquid-glass absolute right-2 top-2 flex size-11 items-center justify-center rounded-full"
        >
          <X size={19} strokeWidth={2} aria-hidden />
        </DialogClose>

        <DialogHeader className="space-y-1 pr-10 text-left">
          <DialogTitle className="text-xl sm:text-2xl">Request a mosque</DialogTitle>
          <DialogDescription>
            {cityName
              ? `Tell us which mosque in ${cityName} is missing, with a link to where it publishes its prayer times.`
              : "Tell us which mosque is missing, with a link to where it publishes its prayer times."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <input type="hidden" name="type" value="mosque_request" />
          {cityName ? <input type="hidden" name="city" value={cityName} /> : null}
          <label className="block">
            Mosque name
            <input
              name="mosqueName"
              required
              maxLength={200}
              autoComplete="off"
              placeholder="e.g. East London Mosque"
              className={FIELD}
            />
          </label>
          <label className="block">
            Website
            <input
              name="website"
              type="url"
              required
              maxLength={1000}
              autoComplete="url"
              placeholder="https://example.org/prayer-times"
              className={FIELD}
              aria-describedby="request-website-help"
            />
            <span id="request-website-help" className="mt-1 block text-sm text-white/80">
              A website or Facebook page where the mosque publishes its prayer times.
            </span>
          </label>
          <label className="block">
            Your email
            <input
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
              className={FIELD}
              aria-describedby="request-email-help"
            />
            <span id="request-email-help" className="mt-1 block text-sm text-white/80">
              We will email you to confirm your request or ask a follow-up question.
            </span>
          </label>
          <p className="text-sm text-white/80">Cloudflare Turnstile checks that you are not a bot.</p>
          <div ref={setContainer} />
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={sending} className={PRIMARY_BUTTON}>
              {sending ? "Sending" : "Send request"}
            </button>
            <DialogClose className="liquid-glass min-h-11 rounded-full px-5 font-medium">Cancel</DialogClose>
          </div>
          <p role="status" className="text-sm text-white/80">
            {notice}
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
