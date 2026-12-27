"use client";

import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { PickerDialog, PickerField, cityOptions, countryOptions } from "./shared";
import type { Mosque } from "@/types/prayer-times";

type Field = "country" | "city" | "mosque";

function Form({ mosques, current, onContinue }: { mosques: Mosque[]; current: Mosque; onContinue: (mosque: Mosque) => void }) {
  // Start near the mosque on screen: same city, then same country.
  const [mosqueId, setMosqueId] = useState(() => {
    const sameCountry = mosques.filter((mosque) => mosque.countryCode === current.countryCode);
    return (sameCountry.find((mosque) => mosque.citySlug === current.citySlug) ?? sameCountry[0] ?? mosques[0])?.id;
  });
  const [openField, setOpenField] = useState<Field | null>(null);
  const selected = mosques.find((mosque) => mosque.id === mosqueId);
  if (!selected) return null;

  const inCity = mosques.filter(
    (mosque) => mosque.countryCode === selected.countryCode && mosque.citySlug === selected.citySlug,
  );
  const choose = (mosque: Mosque | undefined) => {
    if (mosque) setMosqueId(mosque.id);
    setOpenField(null);
  };
  const field = (name: Field) => ({
    isOpen: openField === name,
    onToggle: () => setOpenField(openField === name ? null : name),
    className: "min-h-[52px] text-lg",
  });

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-2 text-center">
        <DialogPrimitive.Close
          aria-label="Cancel"
          className="liquid-glass absolute right-2 top-2 flex size-11 items-center justify-center rounded-full"
        >
          <X size={19} strokeWidth={2} aria-hidden />
        </DialogPrimitive.Close>
        <DialogPrimitive.Title className="px-8 font-heading text-[23px] font-bold">Pick your mosque</DialogPrimitive.Title>
        <DialogPrimitive.Description className="text-base opacity-80">
          Select your country, city, and mosque. Some places publish one calendar per city; those are labelled “city
          prayer times”.
        </DialogPrimitive.Description>
      </div>

      <div>
        <div className="border-b border-white/20">
          <PickerField
            {...field("country")}
            title="Country"
            searchPlaceholder="Search countries…"
            options={countryOptions(mosques)}
            selectedId={selected.countryCode}
            onSelect={(code) => {
              const city = cityOptions(mosques, code)[0]?.id;
              choose(mosques.find((mosque) => mosque.countryCode === code && mosque.citySlug === city));
            }}
          />
        </div>
        <div className="border-b border-white/20">
          <PickerField
            {...field("city")}
            title="City"
            searchPlaceholder="Search cities…"
            options={cityOptions(mosques, selected.countryCode)}
            selectedId={selected.citySlug}
            onSelect={(city) =>
              choose(mosques.find((mosque) => mosque.countryCode === selected.countryCode && mosque.citySlug === city))
            }
          />
        </div>
        <div>
          <PickerField
            {...field("mosque")}
            title={selected.kind === "city" ? "City prayer times" : "Mosque"}
            searchPlaceholder="Search mosques…"
            options={inCity.map((mosque) => ({
              id: mosque.id,
              label: mosque.kind === "city" ? `${mosque.name} (city prayer times)` : mosque.name,
            }))}
            selectedId={selected.id}
            onSelect={(id) => choose(inCity.find((mosque) => mosque.id === id))}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => onContinue(selected)}
        className="w-full rounded-full border border-white/25 bg-gradient-to-b from-[#47A6FF] to-[#2E8DFF] py-4 text-base font-semibold text-white shadow-[0_8px_15px_rgba(71,166,255,0.35)]"
      >
        Add mosque
      </button>
    </div>
  );
}

/** The app's "add a tab" card (`MosqueSelectionOnboardingView`). */
export default function AddMosqueTabDialog({
  open,
  onOpenChange,
  ...form
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Mosques that do not have a tab yet. */
  mosques: Mosque[];
  current: Mosque;
  onContinue: (mosque: Mosque) => void;
}) {
  return (
    <PickerDialog
      open={open}
      onOpenChange={onOpenChange}
      className="max-h-[calc(100dvh-5rem)] overflow-y-auto"
    >
      <Form {...form} />
    </PickerDialog>
  );
}
