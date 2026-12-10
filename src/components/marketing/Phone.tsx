import type { ReactNode } from "react";
import styles from "./story.module.css";

/** A device frame. Children size themselves in `--u`, one point of a 402pt-wide screen. */
export default function Phone({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className={styles.phone} {...(label ? { role: "img", "aria-label": label } : {})}>
      <div className={styles.screen}>
        <span className={styles.island} aria-hidden />
        {children}
      </div>
    </div>
  );
}
