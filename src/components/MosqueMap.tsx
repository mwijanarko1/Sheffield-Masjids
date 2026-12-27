"use client";

import { useEffect, useMemo, useState } from "react";
import { Mosque } from "@/types/prayer-times";

interface MosqueMapProps {
  mosque: Mosque;
}

type MapProvider = "google" | "osm";

export default function MosqueMap({ mosque }: MosqueMapProps) {
  const [mapProvider, setMapProvider] = useState<MapProvider>("google");
  // The embed contacts Google (or OpenStreetMap) only after the visitor asks for it,
  // and only for the mosque they asked about.
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const mapLoaded = loadedFor === mosque.id;

  const googleEmbedUrl = useMemo(() => {
    const encodedQuery = encodeURIComponent(`${mosque.lat},${mosque.lng}`);
    return `https://www.google.com/maps?hl=en&q=${encodedQuery}&z=16&output=embed`;
  }, [mosque.lat, mosque.lng]);

  const openStreetMapEmbedUrl = useMemo(() => {
    const delta = 0.01;
    const left = (mosque.lng - delta).toFixed(6);
    const right = (mosque.lng + delta).toFixed(6);
    const top = (mosque.lat + delta).toFixed(6);
    const bottom = (mosque.lat - delta).toFixed(6);
    return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${mosque.lat}%2C${mosque.lng}`;
  }, [mosque.lat, mosque.lng]);

  useEffect(() => {
    setMapProvider("google");
  }, [mosque.id]);

  const embedUrl =
    mapProvider === "google" ? googleEmbedUrl : openStreetMapEmbedUrl;

  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${mosque.lat},${mosque.lng}`;

  return (
    <div className={`flex w-full flex-col ${mapLoaded ? "h-[50vh] min-h-[280px] max-h-[400px] sm:h-[360px] md:h-[400px]" : ""}`}>
      <p className="mb-3 shrink-0 break-words">{mosque.address}</p>
      {mapLoaded ? (
        <iframe
          className="min-h-0 flex-1"
          width="100%"
          height="100%"
          frameBorder="0"
          style={{ border: 0 }}
          src={embedUrl}
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          title={`Map showing location of ${mosque.name}`}
          onError={() => {
            if (mapProvider === "google") {
              setMapProvider("osm");
            }
          }}
        />
      ) : (
        <div className="flex flex-col items-start gap-3">
          <button
            type="button"
            onClick={() => setLoadedFor(mosque.id)}
            className="liquid-glass min-h-11 rounded-full px-5 font-medium"
          >
            Show map
          </button>
          <p className="max-w-sm text-sm text-white/80">
            Showing the map shares your IP address and browser details with{" "}
            <a href="https://policies.google.com/privacy" className="underline">Google Maps</a>. If it cannot load,
            we use{" "}
            <a href="https://osmfoundation.org/wiki/Privacy_Policy" className="underline">OpenStreetMap</a> instead.
            See our{" "}
            <a href="/privacy#maps" className="underline">
              privacy policy
            </a>
            .
          </p>
        </div>
      )}
      <div className="shrink-0 pt-2 text-sm">
        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#FFB380] hover:text-[#FFB380]/80"
        >
          Open location in Google Maps
        </a>
      </div>
    </div>
  );
}
