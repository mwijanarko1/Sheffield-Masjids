import { Search } from "lucide-react";
import styles from "./marketing.module.css";

/** Plain GET form so the lookup works before and without JavaScript. */
export default function MosqueSearch({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action="/mosques" method="get" role="search" className={styles.search}>
      <Search size={20} aria-hidden />
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        aria-label="Mosque name or city"
        placeholder="Mosque or city"
        autoComplete="off"
      />
      <button type="submit" className="liquid-glass">Find my mosque</button>
    </form>
  );
}
