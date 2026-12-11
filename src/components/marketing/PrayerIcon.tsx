import type { SkyName } from "./skies";

// Line-art sun phases, ported from the app's PrayerSunPhaseIcon (100 x 88 canvas).
const ray = (cx: number, cy: number, degrees: number, from: number, to: number) => {
  const angle = (degrees * Math.PI) / 180;
  const point = (radius: number) =>
    `${(cx + Math.cos(angle) * radius).toFixed(2)} ${(cy + Math.sin(angle) * radius).toFixed(2)}`;
  return `M${point(from)}L${point(to)}`;
};

const star = (cx: number, cy: number, size: number) => {
  const c = size * 0.25;
  return `M${cx} ${cy - size}Q${cx + c} ${cy - c} ${cx + size} ${cy}Q${cx + c} ${cy + c} ${cx} ${cy + size}Q${cx - c} ${cy + c} ${cx - size} ${cy}Q${cx - c} ${cy - c} ${cx} ${cy - size}Z`;
};

const PATHS: Record<SkyName, string> = {
  fajr: `M34 53.7H66${star(50, 39.7, 6)}`,
  sunrise: `M18 58H82M36 58A14 14 0 0 1 64 58${[-135, -90, -45].map((d) => ray(50, 58, d, 20, 28)).join("")}`,
  dhuhr: `M62 44A12 12 0 1 1 38 44A12 12 0 1 1 62 44${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => ray(50, 44, d, 18, 26)).join("")}`,
  asr: "M40 32.6V46.6L68 54.6",
  maghrib: "M18 57H82M36 57A14 14 0 0 1 64 57M50 31V39M47 36L50 39L53 36",
  isha: `${star(46, 44, 8)}${star(62, 38, 4)}${star(60, 52, 3)}`,
};

export default function PrayerIcon({ prayer, className }: { prayer: SkyName; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 88"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={PATHS[prayer]} />
    </svg>
  );
}
