import { Hind, Khand, Playfair_Display, Scheherazade_New } from "next/font/google";

/** Primary: headings and display text. */
export const khand = Khand({ subsets: ["latin"], weight: "700", display: "swap", variable: "--font-khand" });

/** Secondary: body text and controls. */
export const hind = Hind({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind",
});

/** Arabic quotations. Not preloaded: the browser fetches it only where Arabic uses it. */
export const arabic = Scheherazade_New({
  subsets: ["arabic"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-arabic",
});

export const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
});
