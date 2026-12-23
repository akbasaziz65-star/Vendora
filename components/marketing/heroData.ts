import type { FeatureCardProps } from "./FeatureCard";
import { BarsIcon, BoxIcon, CameraIcon, ChatIcon } from "./icons";

type Feature = Omit<FeatureCardProps, "className"> & {
  /** Place in the composition, a class of Hero.module.css. */
  slot: "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
};

export const features: readonly Feature[] = [
  {
    slot: "topLeft",
    icon: CameraIcon,
    tone: "accent",
    title: "İlan yazarı",
    text: "Fotoğraftan otomatik",
  },
  {
    slot: "topRight",
    icon: BarsIcon,
    tone: "warning",
    title: "Haftalık özet",
    text: "Satışların 5 maddede",
  },
  {
    slot: "bottomLeft",
    icon: BoxIcon,
    tone: "success",
    title: "Stok uyarısı",
    text: "Bitmeden uyarır",
  },
  {
    slot: "bottomRight",
    icon: ChatIcon,
    tone: "dark",
    title: "Soru asistanı",
    text: "Taslak cevap hazır",
  },
];

/** Sample figures from the design. Always show them with the "Örnek" label. */
export const sampleSales: {
  today: number;
  /** Bar heights in percent of the tallest bar, not sales amounts. */
  week: readonly { day: string; height: number; highlight?: boolean }[];
} = {
  today: 96_480,
  week: [
    { day: "Pzt", height: 44 },
    { day: "Sal", height: 60 },
    { day: "Çar", height: 51 },
    { day: "Per", height: 82 },
    { day: "Cum", height: 67 },
    { day: "Cmt", height: 100, highlight: true },
    { day: "Paz", height: 74 },
  ],
};
