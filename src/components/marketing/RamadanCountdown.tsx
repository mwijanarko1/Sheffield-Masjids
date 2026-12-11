"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./pages.module.css";

const MINUTE = 60_000;

/** `renderedAt` keeps the first client render identical to the server's. */
export default function RamadanCountdown({ target, renderedAt }: { target: number; renderedAt: number }) {
  const [now, setNow] = useState(renderedAt);
  const router = useRouter();
  const arrived = now >= target;

  // An open page asks the server again, which then says Ramadan is here.
  useEffect(() => {
    if (arrived) router.refresh();
  }, [arrived, router]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.max(0, Math.floor((target - now) / MINUTE));
  const parts = [
    { label: "days", value: Math.floor(minutes / 1440) },
    { label: "hours", value: Math.floor(minutes / 60) % 24 },
    { label: "minutes", value: minutes % 60 },
  ];

  return (
    <div className={styles.countdown} role="timer" aria-label="Time until Ramadan">
      {parts.map(({ label, value }) => (
        <p key={label}>
          <strong>{value}</strong> {label}
        </p>
      ))}
    </div>
  );
}
