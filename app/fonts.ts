import { Instrument_Serif, Poppins } from "next/font/google";

// latin-ext carries ğ, ş, ı, İ and ₺. Dropping it sends them to the fallback font.
export const poppins = Poppins({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-poppins",
});

export const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-instrument-serif",
});
