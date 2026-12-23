import type { Lang } from "./i18n";

// Keep the hiking catalogue and existing records for the next hiking season.
export const SKI_SEASON = true;

export const goderdziDates = [
  { date: "2026-12-19", event: "festival" },
  { date: "2026-12-20", event: "lift" },
  { date: "2026-12-21", event: "quiet" },
  { date: "2026-12-26", event: "saturday" },
  { date: "2026-12-27", event: "sunday" },
  { date: "2026-12-28", event: "holiday" },
  { date: "2026-12-29", event: "holiday" },
  { date: "2026-12-30", event: "holiday" },
  { date: "2026-12-31", event: "request" },
  { date: "2027-01-01", event: "request" },
  { date: "2027-01-02", event: "newYear" },
] as const;

const stasContact = "shpaksn";
const denisContact = "ForMountains";

export function telegramDraft(contact: string, ...lines: string[]) {
  return (
    "https://t.me/" + contact + "?text=" + encodeURIComponent(lines.join("\n"))
  );
}

export const trips = {
  goderdzi: {
    contact: denisContact,
    meetingTime: "06:45",
    departureTime: "07:00",
    fares: { oneWay: 80, dayReturn: 120, laterReturn: 160 },
  },
  forestvilla: {
    contact: denisContact,
    start: "2026-12-26",
    end: "2026-12-27",
    fares: { two: 750, three: 900 },
    equipment: 180,
  },
  gudauri: {
    contact: stasContact,
    outbound: { date: "2026-12-29", time: "07:00" },
    inbound: { date: "2027-01-02", time: "12:00" },
    fares: { oneWay: 150, roundTrip: 280 },
  },
} as const;

export type TripId = keyof typeof trips;

export const privateTransfers = {
  jeep: {
    name: "Jeep Wrangler",
    adults: 3,
    contact: denisContact,
    fares: [
      { resort: "goderdzi", prices: { 1: 550, 2: 800, 3: null } },
      { resort: "bakuriani", prices: { 1: null, 2: 1050, 3: 1250 } },
      { resort: "svaneti", prices: { 1: null, 2: 1750, 3: 1900 } },
      { resort: "gudauri", prices: { 1: null, 2: 1750, 3: 1900 } },
    ],
  },
  delica: {
    name: "Mitsubishi Delica",
    adults: 6,
    contact: denisContact,
    fares: [
      { resort: "goderdzi", prices: { 1: 600, 2: 850, 3: null } },
      { resort: "bakuriani", prices: { 1: null, 2: 1100, 3: 1400 } },
      { resort: "svaneti", prices: { 1: null, 2: 1100, 3: 1400 } },
      { resort: "gudauri", prices: { 1: null, 2: 1300, 3: 1600 } },
    ],
  },
} as const;

export type VehicleId = keyof typeof privateTransfers;
export type Resort = (typeof privateTransfers.jeep.fares)[number]["resort"];
export const resorts: Resort[] = [
  "goderdzi",
  "gudauri",
  "bakuriani",
  "svaneti",
];
export const vehicles = ["jeep", "delica"] as const;

export function tripLengths(resort: Resort) {
  return resort === "goderdzi" ? ([1, 2] as const) : ([2, 3] as const);
}

export function privateFare(id: VehicleId, resort: Resort, days: 1 | 2 | 3) {
  return (
    privateTransfers[id].fares.find((fare) => fare.resort === resort)?.prices[
      days
    ] ?? null
  );
}

// The fixed Gudauri holiday departure is longer than either private option.
// Only compare return fares for the same duration and party size.
export function transferQuotes(
  resort: Resort,
  days: 1 | 2 | 3,
  adults: number,
) {
  const quotes: { id: VehicleId | "group"; total: number }[] = [];
  if (
    !Number.isInteger(adults) ||
    adults < 1 ||
    adults > privateTransfers.delica.adults
  )
    return quotes;
  if (resort === "goderdzi" && days !== 3) {
    const { dayReturn, laterReturn } = trips.goderdzi.fares;
    quotes.push({
      id: "group",
      total: (days === 1 ? dayReturn : laterReturn) * adults,
    });
  }
  for (const id of vehicles) {
    const total = privateFare(id, resort, days);
    if (total !== null && privateTransfers[id].adults >= adults)
      quotes.push({ id, total });
  }
  return quotes;
}

export const snowboardLessons = {
  contact: stasContact,
  hourlyRate: 120,
  dates: [
    { date: "2026-12-20", available: null },
    { date: "2026-12-26", available: { start: "11:00", end: "16:00" } },
    { date: "2026-12-27", available: { start: "11:00", end: "16:00" } },
  ],
} as const;

const georgia = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Tbilisi",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function winterSchedule(now = new Date()) {
  const today = georgia.format(now);
  const departures = goderdziDates.filter(({ date }) => date >= today);
  const lessons = snowboardLessons.dates.filter(({ date, available }) =>
    available
      ? now.getTime() < Date.parse(`${date}T${available.end}:00+04:00`)
      : date >= today,
  );
  // Only the outbound Gudauri ride has a fixed departure time.
  const { outbound, inbound } = trips.gudauri;
  return {
    departures,
    lessons,
    showTour: today <= trips.forestvilla.start,
    showGudauri: today <= inbound.date,
    showOutbound:
      now.getTime() < Date.parse(`${outbound.date}T${outbound.time}:00+04:00`),
  };
}

export function dayMonth(date: string) {
  return date.slice(8, 10) + "." + date.slice(5, 7);
}

// Some browsers fall back to English when formatting Georgian weekdays.
const dayNames: Record<Lang, string[]> = {
  RU: ["вс", "пн", "вт", "ср", "чт", "пт", "сб"],
  EN: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  GE: ["კვი", "ორშ", "სამ", "ოთხ", "ხუთ", "პარ", "შაბ"],
};

export function weekday(date: string, lang: Lang) {
  return dayNames[lang][new Date(date).getUTCDay()];
}

// Month names are written out so the December–January change is clear in every language.
const months: Record<Lang, string[]> = {
  RU: [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря",
  ],
  EN: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  GE: [
    "იანვარი",
    "თებერვალი",
    "მარტი",
    "აპრილი",
    "მაისი",
    "ივნისი",
    "ივლისი",
    "აგვისტო",
    "სექტემბერი",
    "ოქტომბერი",
    "ნოემბერი",
    "დეკემბერი",
  ],
};

export function tripDate(date: string, lang: Lang) {
  const month = months[lang][Number(date.slice(5, 7)) - 1];
  return `${Number(date.slice(8))} ${month}`;
}

export function dateRange(start: string, end: string, lang: Lang) {
  if (start === end) return tripDate(start, lang);
  const from =
    start.slice(0, 7) === end.slice(0, 7)
      ? Number(start.slice(8))
      : tripDate(start, lang);
  return `${from}–${tripDate(end, lang)}`;
}

export function transferDates(
  departures: ReturnType<typeof winterSchedule>["departures"],
  lang: Lang,
) {
  const byMonth = new Map<string, { first: number; last: number }[]>();
  const onRequest: string[] = [];
  for (const { date, event } of departures) {
    if (event === "request") {
      onRequest.push(tripDate(date, lang));
      continue;
    }
    const month = months[lang][Number(date.slice(5, 7)) - 1];
    const day = Number(date.slice(8));
    const ranges = byMonth.get(month) ?? [];
    const previous = ranges.at(-1);
    if (previous && previous.last + 1 === day) {
      previous.last = day;
    } else {
      ranges.push({ first: day, last: day });
    }
    byMonth.set(month, ranges);
  }
  const and = { RU: " и ", EN: " and ", GE: " და " }[lang];
  const regular = Array.from(byMonth, ([month, ranges]) => {
    const days = ranges.map(({ first, last }) =>
      first === last ? first : `${first}–${last}`,
    );
    return `${days.join(and)}\u00a0${month}`;
  });
  return { regular: regular.join(", "), onRequest: onRequest.join(and) };
}
