"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMasjidlyTheme } from "@/contexts/MasjidlyThemeContext";
import {
  glassPanelStyle,
  MASJIDLY_MODERN_SKIES,
  mutedTextForTheme,
  textColorForTheme,
} from "@/lib/masjidly-theme";

export type GlassSelectOption = { id: string; name: string };

export interface GlassSelectProps {
  options: GlassSelectOption[];
  value: string | undefined;
  onChange: (value: string) => void;
  /** Shown when `value` is missing or not in `options` */
  placeholder?: string;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  /** Popper alignment vs trigger. */
  contentAlign?: "start" | "center" | "end";
  searchPlaceholder?: string;
  /** Hide search when the list is shorter than this. Default 5. */
  searchMinOptions?: number;
  /** Focus the search field when the panel opens. Default true. */
  autoFocusSearch?: boolean;
  /** Liquid glass trigger and a white panel, for pages that sit on their own sky. */
  liquid?: boolean;
}

function filterOptions(options: GlassSelectOption[], query: string): GlassSelectOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter(
    (opt) =>
      opt.name.toLowerCase().includes(q) ||
      opt.id.toLowerCase().includes(q),
  );
}

export function GlassSelect({
  options,
  value,
  onChange,
  placeholder = "Select…",
  ariaLabel,
  disabled,
  className,
  triggerClassName,
  contentClassName,
  contentAlign = "start",
  searchPlaceholder = "Search…",
  searchMinOptions = 5,
  autoFocusSearch = true,
  liquid = false,
}: GlassSelectProps) {
  const { theme } = useMasjidlyTheme();
  const lightFg = !liquid && MASJIDLY_MODERN_SKIES[theme].lightForeground;
  const fg = liquid ? "#111111" : textColorForTheme(theme);
  const fgMuted = liquid ? "#565c69" : mutedTextForTheme(theme);
  const surface: React.CSSProperties = liquid
    ? {
        background: "#fff",
        boxShadow: "0 16px 40px rgba(29, 36, 51, 0.28)",
        fontFamily: "var(--font-sans-local)",
      }
    : glassPanelStyle(lightFg);

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [panelPos, setPanelPos] = React.useState<React.CSSProperties>({ top: 0, left: 0, width: 0 });

  const containerRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);

  const resolved =
    value !== undefined && value !== "" && options.some((o) => o.id === value)
      ? value
      : undefined;
  const selected = options.find((o) => o.id === resolved);
  const filtered = React.useMemo(() => filterOptions(options, query), [options, query]);
  const showSearch = options.length >= searchMinOptions;
  const listboxId = React.useId();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const activeId = open && filtered[activeIndex] ? `${listboxId}-${activeIndex}` : undefined;

  const openPanel = () => {
    setActiveIndex(Math.max(0, options.findIndex((o) => o.id === resolved)));
    setOpen(true);
  };

  const closeToTrigger = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const choose = (id: string) => {
    onChange(id);
    closeToTrigger();
  };

  // Shared by the trigger and the search field, whichever holds focus.
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openPanel();
      }
      return;
    }
    const onTrigger = event.currentTarget === buttonRef.current;
    const last = filtered.length - 1;
    let next: number | undefined;
    if (event.key === "ArrowDown") next = Math.min(last, activeIndex + 1);
    else if (event.key === "ArrowUp") next = Math.max(0, activeIndex - 1);
    // In the search field, Home and End move the text cursor.
    else if (onTrigger && event.key === "Home") next = 0;
    else if (onTrigger && event.key === "End") next = last;
    if (next !== undefined) {
      event.preventDefault();
      setActiveIndex(next);
    } else if (event.key === "Enter" || (event.key === " " && onTrigger)) {
      event.preventDefault();
      if (filtered[activeIndex]) choose(filtered[activeIndex].id);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeToTrigger();
    } else if (event.key === "Tab") {
      // The panel sits at the end of the body, so move on from the trigger.
      closeToTrigger();
    }
  };

  React.useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const updatePosition = React.useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    // The visual viewport is what pinch-zoom and an on-screen keyboard leave visible.
    const view = window.visualViewport;
    const viewLeft = view?.offsetLeft ?? 0;
    const viewWidth = view?.width ?? window.innerWidth;
    const width = Math.min(Math.max(rect.width, (liquid ? 22 : 12) * 16), viewWidth - 16);
    let left = rect.left;
    if (contentAlign === "center") {
      left = rect.left + rect.width / 2 - width / 2;
    } else if (contentAlign === "end") {
      left = rect.right - width;
    }
    left = Math.min(Math.max(viewLeft + 8, left), viewLeft + viewWidth - width - 8);
    const below = rect.bottom + 6;
    const maxH = 20 * 16;
    // The panel is never taller than the room on its side of the trigger.
    const viewTop = view?.offsetTop ?? 0;
    const roomBelow = viewTop + (view?.height ?? window.innerHeight) - 8 - below;
    const roomAbove = rect.top - viewTop - 14;
    if (roomBelow >= maxH || roomBelow >= roomAbove) {
      setPanelPos({ top: below, left, width, maxHeight: Math.min(maxH, roomBelow) });
    } else {
      setPanelPos({ bottom: window.innerHeight - rect.top + 6, left, width, maxHeight: Math.min(maxH, roomAbove) });
    }
  }, [contentAlign, liquid]);

  React.useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const onReposition = () => updatePosition();
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    const view = window.visualViewport;
    view?.addEventListener("resize", onReposition);
    view?.addEventListener("scroll", onReposition);
    return () => {
      view?.removeEventListener("resize", onReposition);
      view?.removeEventListener("scroll", onReposition);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open, updatePosition, filtered.length]);

  React.useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    if (!autoFocusSearch) return;
    const id = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open, autoFocusSearch]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (containerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  const hoverBg = lightFg ? "rgba(255,255,255,0.14)" : "rgba(29,36,51,0.08)";
  const selectedBg = lightFg ? "rgba(71,166,255,0.35)" : "rgba(71,166,255,0.18)";

  const panel = open
    ? createPortal(
        <div
          ref={panelRef}
          className={cn(
            "fixed z-[300] flex flex-col overflow-hidden rounded-xl shadow-lg",
            contentClassName,
          )}
          style={{
            ...panelPos,
            color: fg,
            ...surface,
          }}
        >
          {showSearch ? (
            <div
              className="flex items-center gap-2 border-b px-3"
              style={{ borderColor: lightFg ? "rgba(255,255,255,0.18)" : "rgba(29,36,51,0.12)" }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: fgMuted }} aria-hidden />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onKeyDown}
                role="combobox"
                aria-expanded
                aria-controls={listboxId}
                aria-activedescendant={activeId}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-11 w-full bg-transparent text-sm outline-none placeholder:opacity-70"
                style={{ color: fg }}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </div>
          ) : null}

          <ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className="max-h-60 min-h-0 overflow-y-auto overscroll-contain p-1"
          >
            {filtered.length === 0 ? (
              <li role="presentation" className="px-3 py-6 text-center text-sm" style={{ color: fgMuted }}>
                No matches.
              </li>
            ) : (
              filtered.map((opt, index) => {
                const isSelected = opt.id === resolved;
                const isActive = index === activeIndex;
                return (
                  <li
                    key={opt.id}
                    id={`${listboxId}-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm font-medium",
                      isActive && "ring-2 ring-inset ring-[#47A6FF]/60",
                    )}
                    style={{ color: fg, background: isSelected ? selectedBg : isActive ? hoverBg : "transparent" }}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(opt.id)}
                  >
                    <Check
                      className="h-4 w-4 shrink-0"
                      style={{ color: fg, opacity: isSelected ? 1 : 0 }}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 whitespace-normal break-words">{opt.name}</span>
                  </li>
                );
              })
            )}
          </ul>
        </div>,
        document.body,
      )
    : null;

  return (
    <div className={cn("relative w-full min-w-0", className)} ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={activeId}
        disabled={disabled}
        onKeyDown={onKeyDown}
        onClick={() => {
          if (disabled) return;
          if (open) setOpen(false);
          else openPanel();
        }}
        className={cn(
          "flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium shadow-sm",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#47A6FF]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
          "disabled:cursor-not-allowed disabled:opacity-50",
          liquid && "liquid-glass",
          triggerClassName,
        )}
        style={liquid ? undefined : { ...surface, color: fg }}
      >
        <span className="min-w-0 flex-1 truncate text-left">
          {selected?.name ?? placeholder}
        </span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")}
          style={{ opacity: 0.75 }}
          aria-hidden
        />
      </button>
      {panel}
    </div>
  );
}
