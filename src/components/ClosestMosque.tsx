"use client";

import { useState } from "react";
import { isCityCalendar } from "@/lib/mosque-cities";
import type { Mosque } from "@/types/prayer-times";

function kilometres(lat: number, lng: number, mosque: Mosque): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(radians(mosque.lat - lat) / 2) ** 2 +
    Math.cos(radians(lat)) * Math.cos(radians(mosque.lat)) * Math.sin(radians(mosque.lng - lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

const directionsUrl = (mosque: Mosque) =>
  `https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lng}`;

/** Find the nearest mosque from the browser's location. The location never leaves the device. */
export default function ClosestMosque({
  mosques,
  selected,
  onUse,
}: {
  mosques: Mosque[];
  selected: Mosque | null;
  onUse: (mosque: Mosque) => void;
}) {
  const [status, setStatus] = useState<"idle" | "locating" | "error">("idle");
  const [closest, setClosest] = useState<Mosque | null>(null);

  function locate() {
    if (!navigator.geolocation) {
      setStatus("error");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const distance = (mosque: Mosque) => kilometres(coords.latitude, coords.longitude, mosque);
        // City calendars are a whole city's timetable pinned at its centre, not a mosque to travel to.
        setClosest(
          mosques
            .filter((mosque) => !isCityCalendar(mosque))
            .sort((a, b) => distance(a) - distance(b))[0] ?? null,
        );
        setStatus("idle");
      },
      () => setStatus("error"),
      { timeout: 15000 },
    );
  }

  const action = "inline-flex min-h-11 items-center underline underline-offset-4";

  return (
    <div className="px-1 py-2 text-sm" role="status">
      {closest ? <p className="font-medium">Closest mosque: {closest.name}</p> : null}
      {status === "error" ? <p>We could not get your location. Allow location access and try again.</p> : null}
      <div className="flex flex-wrap gap-x-4">
        {closest && closest.id !== selected?.id ? (
          <button type="button" className={action} onClick={() => onUse(closest)}>
            Use closest mosque
          </button>
        ) : null}
        {!closest ? (
          <button type="button" className={action} onClick={locate} disabled={status === "locating"}>
            {status === "locating" ? "Finding your location" : "Find closest mosque"}
          </button>
        ) : null}
        {selected && !isCityCalendar(selected) ? (
          <a className={action} href={directionsUrl(closest ?? selected)} target="_blank" rel="noopener noreferrer">
            Directions
          </a>
        ) : null}
      </div>
    </div>
  );
}
