import { Hind, Khand, Playfair_Display } from "next/font/google";

/** Primary: headings and display text. */
export const khand = Khand({ subsets: ["latin"], weight: "700", display: "swap", variable: "--font-khand" });

/** Secondary: body text and controls. */
export const hind = Hind({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind",
});

export const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
});
