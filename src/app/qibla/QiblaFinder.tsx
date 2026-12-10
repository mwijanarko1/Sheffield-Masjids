"use client";

import { useState } from "react";
import styles from "@/components/marketing/marketing.module.css";
import { compassPoint, qiblaBearing } from "@/lib/qibla";

type State =
  | { status: "idle" }
  | { status: "locating" }
  | { status: "found"; bearing: number }
  | { status: "error"; message: string };

export default function QiblaFinder() {
  const [state, setState] = useState<State>({ status: "idle" });

  function locate() {
    if (!navigator.geolocation) {
      setState({ status: "error", message: "This browser cannot share a location. Use the city table below." });
      return;
    }
    setState({ status: "locating" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setState({ status: "found", bearing: qiblaBearing(coords.latitude, coords.longitude) }),
      () =>
        setState({
          status: "error",
          message: "We could not get your location. Allow location access and try again, or use the city table below.",
        }),
      { timeout: 15000 },
    );
  }

  const bearing = state.status === "found" ? state.bearing : null;

  return (
    <div className={styles.finder}>
      <svg width="200" height="200" viewBox="0 0 200 200" aria-hidden>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        <g fill="currentColor" fontSize="14" fontWeight="600" textAnchor="middle">
          <text x="100" y="24">N</text>
          <text x="182" y="105">E</text>
          <text x="100" y="188">S</text>
          <text x="18" y="105">W</text>
        </g>
        {bearing !== null ? (
          <g transform={`rotate(${bearing} 100 100)`}>
            <path d="M100 34 L112 100 L100 92 L88 100 Z" fill="#60efff" />
            <line x1="100" y1="92" x2="100" y2="150" stroke="#60efff" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : null}
        <circle cx="100" cy="100" r="5" fill="currentColor" />
      </svg>
      <p role="status">
        {bearing !== null
          ? `Qibla is ${Math.round(bearing)}° from true north (${compassPoint(bearing)}).`
          : state.status === "error"
            ? state.message
            : "Share your location to see your qibla bearing. It stays in your browser."}
      </p>
      <button type="button" className="liquid-glass" onClick={locate} disabled={state.status === "locating"}>
        {state.status === "locating" ? "Finding your location" : "Use my location"}
      </button>
    </div>
  );
}
