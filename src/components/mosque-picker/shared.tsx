"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Mosque } from "@/types/prayer-times";

export type PickerOption = { id: string; label: string };

function options(entries: [string, string][]): PickerOption[] {
  return Array.from(new Map(entries), ([id, label]) => ({ id, label })).sort((a, b) => a.label.localeCompare(b.label));
}

export const countryOptions = (mosques: Mosque[]) =>
  options(mosques.map((mosque) => [mosque.countryCode, mosque.countryName]));

export const cityOptions = (mosques: Mosque[], countryCode: string) =>
  options(mosques.filter((mosque) => mosque.countryCode === countryCode).map((mosque) => [mosque.citySlug, mosque.cityName]));

/** A centred glass modal. Tapping outside closes it. */
export function PickerDialog({
  open,
  onOpenChange,
  className,
  describedBy,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
  /** Pass `false` when the modal has no description. */
  describedBy?: false;
  children: ReactNode;
}) {
  // These dialogs have no Radix trigger, so remember what opened them.
  const opener = useRef<Element | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={() => {
          opener.current = document.activeElement;
        }}
        onCloseAutoFocus={(event) => {
          if (!(opener.current instanceof HTMLElement) || !opener.current.isConnected) return;
          event.preventDefault();
          opener.current.focus();
        }}
        {...(describedBy === false ? { "aria-describedby": undefined } : {})}
        showCloseButton={false}
        className={cn("w-[calc(100vw-2.25rem)] max-w-[420px] rounded-3xl p-0", className)}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

/** The app's `SearchablePickerField`: a label and value row that opens a searchable list under it. */
export function PickerField({
  title,
  options: choices,
  selectedId,
  searchPlaceholder,
  isOpen,
  onToggle,
  onSelect,
  className,
}: {
  title: string;
  options: PickerOption[];
  selectedId: string;
  searchPlaceholder: string;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (id: string) => void;
  className: string;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const filtered = choices.filter((choice) => choice.label.toLowerCase().includes(needle));

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => {
          setQuery("");
          onToggle();
        }}
        className={`flex w-full items-center justify-between gap-3 text-left ${className}`}
      >
        <span className="shrink-0">{title}</span>
        <span className="flex min-w-0 items-center gap-1.5 text-right">
          <span>{choices.find((choice) => choice.id === selectedId)?.label}</span>
          <ChevronDown size={14} className={`shrink-0 opacity-70 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
        </span>
      </button>

      {isOpen ? (
        <div className="mb-2 overflow-hidden rounded-[14px] border border-white/20 bg-white/10 shadow-lg">
          <div className="flex items-center gap-2 border-b border-white/20 px-3">
            <Search size={14} className="shrink-0 opacity-45" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-current placeholder:opacity-60"
            />
          </div>
          <ul className="max-h-[min(260px,30dvh)] overflow-y-auto p-1">
            {filtered.map((choice) => {
              const selected = choice.id === selectedId;
              return (
                <li key={choice.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(choice.id)}
                    className={`flex w-full items-center gap-2 rounded-[10px] p-2.5 text-left text-sm font-medium ${selected ? "bg-[#47A6FF]/35" : ""}`}
                  >
                    <Check size={14} className={`shrink-0 ${selected ? "" : "invisible"}`} aria-hidden />
                    {choice.label}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 ? <li className="py-5 text-center text-[13px] opacity-55">No matches.</li> : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
