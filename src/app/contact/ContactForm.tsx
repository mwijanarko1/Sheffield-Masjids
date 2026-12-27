"use client";

import Script from "next/script";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FIELD, PRIMARY_BUTTON } from "@/components/marketing/form-styles";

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

export default function ContactForm({ siteKey }: { siteKey: string }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!scriptReady || !container.current || !window.turnstile) return;
    const id = window.turnstile.render(container.current, { sitekey: siteKey, action: "contact" });
    widgetId.current = id;
    return () => window.turnstile?.remove(id);
  }, [scriptReady, siteKey]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setNotice("");
    try {
      const response = await fetch("/api/contact", { method: "POST", body: new FormData(form) });
      if (response.ok) {
        form.reset();
        setNotice("Message sent. We will reply by email.");
      } else {
        // SAFETY: /api/contact returns { error } on non-2xx; no other success shape exists.
        const result = (await response.json()) as { error: string };
        setNotice(result.error);
      }
    } catch {
      setNotice("Your message was not sent. Please try again later.");
    } finally {
      // A Turnstile token works once, so get a new one for any further attempt.
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-[640px] space-y-4">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setScriptReady(true)}
      />
      <label className="block">
        Name
        <input name="name" required maxLength={100} autoComplete="name" className={FIELD} />
      </label>
      <label className="block">
        Email
        <input name="email" type="email" required maxLength={254} autoComplete="email" className={FIELD} />
      </label>
      <label className="block">
        Message
        <textarea name="message" required maxLength={5000} rows={6} className={FIELD} aria-describedby="contact-privacy" />
      </label>
      <p id="contact-privacy" className="text-sm">
        We use your name, email and message to reply and to check what you report. Cloudflare Turnstile checks
        that you are not a bot, and we limit how often one visitor can send. See the{" "}
        <a href="/privacy#contact-forms" className="underline">
          privacy policy
        </a>
        .
      </p>
      <div ref={container} />
      <button type="submit" disabled={sending} className={PRIMARY_BUTTON}>
        {sending ? "Sending" : "Send message"}
      </button>
      <p role="status">{notice}</p>
    </form>
  );
}
