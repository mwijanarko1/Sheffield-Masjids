import { BatteryFull, SignalHigh, Wifi } from "lucide-react";
import styles from "./story.module.css";

/** The status bar every phone mockup shares. Omit `time` where the screen shows its own clock. */
export default function StatusBar({ time }: { time?: string }) {
  return (
    <div className={styles.statusBar} aria-hidden>
      <span className={styles.statusTime}>{time}</span>
      <span className={styles.statusIcons}>
        <SignalHigh />
        <Wifi />
        <BatteryFull />
      </span>
    </div>
  );
}
