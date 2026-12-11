"use client";

import { useState } from "react";
import styles from "@/components/marketing/pages.module.css";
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
    <div data-sky="fajr" className={styles.finder}>
      <div>
        <h1>Qibla finder</h1>
        <p role="status" className={styles.lead}>
          {bearing !== null
            ? `Qibla is ${Math.round(bearing)}° from true north (${compassPoint(bearing)}).`
            : state.status === "error"
              ? state.message
              : "Share your location to see your qibla bearing. It stays in your browser."}
        </p>
        <button
          type="button"
          className={`liquid-glass ${styles.button}`}
          onClick={locate}
          disabled={state.status === "locating"}
        >
          {state.status === "locating" ? "Finding your location" : "Use my location"}
        </button>
      </div>
      <svg width="200" height="200" viewBox="0 0 200 200" aria-hidden>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
        <circle
          cx="100"
          cy="100"
          r="90"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="5"
          strokeDasharray="0.5 6.5"
          pathLength="504"
        />
        <g fill="currentColor" fontSize="14" fontWeight="600" textAnchor="middle">
          <text x="100" y="30">N</text>
          <text x="174" y="105">E</text>
          <text x="100" y="180">S</text>
          <text x="26" y="105">W</text>
        </g>
        {bearing !== null ? (
          <g transform={`rotate(${bearing} 100 100)`}>
            <path d="M100 38 L112 100 L100 92 L88 100 Z" fill="#60efff" />
            <line x1="100" y1="92" x2="100" y2="150" stroke="#60efff" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : null}
        <circle cx="100" cy="100" r="5" fill="currentColor" />
      </svg>
    </div>
  );
}
