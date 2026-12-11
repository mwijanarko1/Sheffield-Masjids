"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import AddMosqueTabDialog from "@/components/mosque-picker/AddMosqueTabDialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useStoredIds } from "@/hooks/use-stored-ids";
import type { Mosque } from "@/types/prayer-times";

const OPEN_TABS_KEY = "masjidly-open-mosque-tabs";

/** The app's Home tabs: switch between saved mosques, add, remove and drag to reorder. */
export default function MosqueTabs({
  mosques,
  selected,
  onSelect,
  color,
  inverse,
}: {
  mosques: Mosque[];
  selected: Mosque;
  onSelect: (mosque: Mosque) => void;
  color: string;
  /** Text colour on the filled (selected) tab. */
  inverse: string;
}) {
  const [stored, save] = useStoredIds(OPEN_TABS_KEY);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Mosque | null>(null);
  const dragged = useRef<string | null>(null);
  const selectedRef = useRef<HTMLDivElement>(null);

  // The mosque on screen always has a tab, however it was chosen.
  useEffect(() => {
    if (stored && !stored.includes(selected.id)) save([...stored, selected.id]);
  }, [stored, selected.id, save]);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selected.id, stored]);

  if (!stored) return <div className="h-11" />;

  const tabs = stored.flatMap((id) => mosques.find((mosque) => mosque.id === id) ?? []);
  const available = mosques.filter((mosque) => !stored.includes(mosque.id));

  const moveTo = (targetId: string) => {
    const id = dragged.current;
    dragged.current = null;
    if (!id || id === targetId) return;
    const next = stored.filter((item) => item !== id);
    next.splice(stored.indexOf(targetId), 0, id);
    save(next);
  };

  const remove = (mosque: Mosque) => {
    const remaining = tabs.filter((tab) => tab.id !== mosque.id);
    save(remaining.map((tab) => tab.id));
    if (mosque.id === selected.id && remaining[0]) onSelect(remaining[0]);
    setRemoving(null);
  };

  return (
    <nav aria-label="Your mosques" className="flex w-full max-w-xl items-center gap-1.5 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
      {tabs.map((mosque) => {
        const active = mosque.id === selected.id;
        return (
          <div
            key={mosque.id}
            ref={active ? selectedRef : undefined}
            draggable
            onDragStart={(event) => {
              dragged.current = mosque.id;
              event.dataTransfer.setData("text/plain", mosque.id);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              moveTo(mosque.id);
            }}
            className="flex h-10 shrink-0 items-center rounded-full text-[13px] font-semibold"
            style={{ background: active ? color : "rgba(127,127,127,0.18)", color: active ? inverse : color }}
          >
            <button
              type="button"
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect(mosque)}
              className={`h-full whitespace-nowrap rounded-full pl-3 ${tabs.length > 1 ? "pr-1" : "pr-3"} ${active ? "" : "opacity-75"}`}
            >
              {mosque.name}
            </button>
            {tabs.length > 1 ? (
              <button
                type="button"
                aria-label={`Close ${mosque.name} tab`}
                onClick={() => setRemoving(mosque)}
                className="flex h-full w-8 items-center justify-center rounded-full"
              >
                <X size={12} strokeWidth={3} aria-hidden />
              </button>
            ) : null}
          </div>
        );
      })}
      {available.length > 0 ? (
        <button
          type="button"
          aria-label="Add mosque tab"
          onClick={() => setAdding(true)}
          className="liquid-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
        >
          <Plus size={18} aria-hidden />
        </button>
      ) : null}

      <AddMosqueTabDialog
        open={adding}
        onOpenChange={setAdding}
        mosques={available}
        current={selected}
        onContinue={(mosque) => {
          save([...stored, mosque.id]);
          onSelect(mosque);
          setAdding(false);
        }}
      />

      <Dialog open={removing !== null} onOpenChange={(open) => { if (!open) setRemoving(null); }}>
        <DialogContent className="max-w-sm" showCloseButton={false}>
          <DialogTitle>Remove tab?</DialogTitle>
          <DialogDescription>Remove {removing?.name} from your tabs?</DialogDescription>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setRemoving(null)} className="liquid-glass h-11 rounded-full px-5">
              Cancel
            </button>
            <button type="button" onClick={() => { if (removing) remove(removing); }} className="h-11 rounded-full bg-red-600 px-5 font-semibold">
              Remove
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </nav>
  );
}
