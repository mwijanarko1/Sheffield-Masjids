"use client";

import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Circle, CircleCheck, Search } from "lucide-react";
import { PickerDialog, PickerField, cityOptions, countryOptions } from "./shared";
import { MAX_COMPARE_MOSQUES } from "@/lib/compare";
import type { Mosque } from "@/types/prayer-times";

type Props = {
  mosques: Mosque[];
  home: Mosque;
  /** Every mosque in the comparison, including yours. */
  selectedIds: string[];
  onToggle: (mosque: Mosque) => void;
};

function Sheet({ mosques, home, selectedIds, onToggle }: Props) {
  const [country, setCountry] = useState(home.countryCode);
  const [city, setCity] = useState(home.citySlug);
  const [openField, setOpenField] = useState<"country" | "city" | null>(null);
  const [search, setSearch] = useState("");
  const full = selectedIds.length >= MAX_COMPARE_MOSQUES;
  const needle = search.trim().toLowerCase();
  const listed = mosques.filter(
    (mosque) => mosque.countryCode === country && mosque.citySlug === city && mosque.name.toLowerCase().includes(needle),
  );
  const field = (name: "country" | "city") => ({
    isOpen: openField === name,
    onToggle: () => setOpenField(openField === name ? null : name),
    className: "min-h-11 text-base",
  });

  return (
    <>
      <div className="flex items-center justify-between px-5 pt-5">
        <DialogPrimitive.Title className="font-heading text-xl font-bold">Add masjid</DialogPrimitive.Title>
        <DialogPrimitive.Close className="liquid-glass rounded-full px-[18px] py-2 text-base font-semibold">
          Done
        </DialogPrimitive.Close>
      </div>

      <div className="px-5 pt-2">
        <div className="border-b border-white/20">
          <PickerField
            {...field("country")}
            title="Country"
            searchPlaceholder="Search countries…"
            options={countryOptions(mosques)}
            selectedId={country}
            onSelect={(code) => {
              setCountry(code);
              setCity(cityOptions(mosques, code)[0]?.id ?? "");
              setOpenField(null);
            }}
          />
        </div>
        <PickerField
          {...field("city")}
          title="City"
          searchPlaceholder="Search cities…"
          options={cityOptions(mosques, country)}
          selectedId={city}
          onSelect={(slug) => {
            setCity(slug);
            setOpenField(null);
          }}
        />
        <div className="mt-2 flex items-center gap-2 rounded-full bg-white/10 px-3.5">
          <Search size={16} className="shrink-0 opacity-60" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search masjids"
            aria-label="Search masjids"
            className="h-11 w-full bg-transparent text-base outline-none placeholder:text-current placeholder:opacity-60"
          />
        </div>
        {full ? <p className="pt-2 text-center text-[13px] font-medium opacity-70">Up to {MAX_COMPARE_MOSQUES} masjids</p> : null}
      </div>

      <p role="status" className="px-5 text-center text-sm opacity-80">
        {listed.length === 0 ? <span className="block py-6">No masjids match your search.</span> : null}
      </p>
      <ul className="mt-2 min-h-0 flex-1 overflow-y-auto pb-6">
        {listed.map((mosque) => {
          const selected = selectedIds.includes(mosque.id);
          const yours = mosque.id === home.id;
          return (
            <li key={mosque.id}>
              <button
                type="button"
                aria-pressed={selected}
                disabled={yours || (!selected && full)}
                onClick={() => onToggle(mosque)}
                className={`flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-base ${yours ? "font-semibold opacity-60" : "disabled:opacity-40"}`}
              >
                {mosque.name}
                {selected ? (
                  <CircleCheck size={22} className="shrink-0 fill-[#47A6FF] text-white" aria-hidden />
                ) : (
                  <Circle size={22} className="shrink-0 opacity-40" aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** The app's `CompareMosquePicker`: tick the masjids to compare. */
export default function CompareMosquePickerDialog({
  open,
  onOpenChange,
  ...sheet
}: Props & { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <PickerDialog
      open={open}
      onOpenChange={onOpenChange}
      describedBy={false}
      className="flex h-[min(720px,calc(100dvh-3rem))] flex-col overflow-hidden"
    >
      <Sheet {...sheet} />
    </PickerDialog>
  );
}
