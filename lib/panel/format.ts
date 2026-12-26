const whole = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Istanbul",
});

/** ₺ 96.480 */
export const money = (amount: number) => `₺\u00a0${whole.format(amount)}`;
/** ₺ 1.980,00 */
export const exactMoney = (amount: number) => `₺\u00a0${exact.format(amount)}`;
/** ₺ 1.120, ₺ 1.250,50: a price is never rounded. */
export const priceText = (amount: number) => (Number.isInteger(amount) ? money(amount) : exactMoney(amount));
/** The way a price stands in a field. */
export const priceInput = (amount = 0) => (amount ? amount.toFixed(Number.isInteger(amount) ? 0 : 2).replace(".", ",") : "");
/** "1.120,50" and "1120,50" are the same. Undefined when it is not a price. */
export function readPrice(text: string) {
  const plain = text.replace(/[\s₺]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const price = /^\d+(\.\d{1,2})?$/.test(plain) ? Number(plain) : 0;
  return price > 0 ? price : undefined;
}
/** 18 Ara 2026 */
export const shortDate = (value: Date) => date.format(value);

/** 12 dk, 3 sa, 2 gün */
export function elapsed(since: Date, now: Date, long = false) {
  const minutes = Math.max(1, Math.round((now.getTime() - since.getTime()) / 60_000));
  if (minutes < 60) return `${minutes} ${long ? "dakika" : "dk"}`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${long ? "saat" : "sa"}`;
  return `${Math.round(hours / 24)} gün`;
}

/** 12 dk önce, Dün, 3 gün önce */
export function ago(since: Date, now: Date) {
  const text = elapsed(since, now);
  return text === "1 gün" ? "Dün" : `${text} önce`;
}

/** "Ece Kaya" becomes EK, with Turkish capitals. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const chosen = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return chosen.map((word) => [...word][0].toLocaleUpperCase("tr")).join("");
}

/** For searching: "Aydın", "AYDIN" and "aydin" are the same. */
export const searchable = (text: string) =>
  text
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");

const dayMonth = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" });
const dayMonthYear = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Istanbul",
});

/** 1 Ocak 2027 */
export const longDate = (value: Date) => dayMonthYear.format(value);

/** 15–21 Aralık 2026, 29 Aralık – 4 Ocak 2027 */
export function dateRange(from: Date, to: Date) {
  const [startDay, startMonth] = dayMonth.format(from).split(" ");
  const [, endMonth] = dayMonth.format(to).split(" ");
  return startMonth === endMonth
    ? `${startDay}–${longDate(to)}`
    : `${startDay} ${startMonth} – ${longDate(to)}`;
}

/* Turkey has kept one offset all year since 2016, so days can be counted in UTC
   once it is added. */
const offset = 3 * 60 * 60_000;
const oneDay = 24 * 60 * 60_000;

/** The seven days that end today, each at noon in Istanbul. */
export function lastSevenDays(now: Date) {
  const local = new Date(now.getTime() + offset);
  const noon = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 12) - offset;
  return Array.from({ length: 7 }, (_, index) => new Date(noon - (6 - index) * oneDay));
}

/** 0 is Monday. */
export const weekday = (value: Date) => (new Date(value.getTime() + offset).getUTCDay() + 6) % 7;

/** The month so far, and when the next one begins. */
export function monthOf(now: Date) {
  const local = new Date(now.getTime() + offset);
  const at = (month: number, day: number) =>
    new Date(Date.UTC(local.getUTCFullYear(), month, day, 12) - offset);
  const month = local.getUTCMonth();
  const next = at(month + 1, 1);
  const today = at(month, local.getUTCDate());
  return {
    from: at(month, 1),
    today,
    next,
    daysLeft: Math.round((next.getTime() - today.getTime()) / oneDay),
    day: local.getUTCDate(),
    length: Math.round((next.getTime() - at(month, 1).getTime()) / oneDay),
  };
}

/** 2026-12-21, the day in Istanbul. As text it compares like the date. */
export const dayKey = (value: Date) => new Date(value.getTime() + offset).toISOString().slice(0, 10);
/** Noon in Istanbul on a day of the database. */
export const noonOf = (day: string) => new Date(`${day}T12:00:00+03:00`);
