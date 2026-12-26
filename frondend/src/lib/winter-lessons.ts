import type { Lang } from "./i18n";
import { formatPrice } from "./price.ts";
import { WINTER_TRIP_TEXT } from "./winter-trip-text.ts";
import { telegramDraft, tripDate, winterLessons } from "./winter-trips.ts";

// The profile cards and booking picker share this display order.
export const instructorPhotos = {
  daniil: ["daniil"],
  lasha: ["lasha-snowboard", "lasha-ski"],
  nika: ["nika"],
  jimi: ["jimi"],
  redi: ["redi"],
  sozar: ["sozar"],
} as const;

export type InstructorId = keyof typeof instructorPhotos;
export const instructorIds = Object.keys(instructorPhotos) as InstructorId[];
export type LessonSport = "ski" | "snowboard" | "freeride";
const languageOrder = ["ka", "ru", "en", "tr"] as const;
export type LessonLanguage = (typeof languageOrder)[number];

// Keep reported CEFR levels, but use the same plain-language labels on every card.
const levelLabels = {
  native: "native",
  good: "good",
  intermediate: "intermediate",
  B2: "good",
  B1: "intermediate",
  A2: "basic",
  unknown: "unknown",
} as const;

type TeachingProfile = {
  sports: LessonSport[];
  languages: Partial<Record<LessonLanguage, keyof typeof levelLabels>>;
};

export const teachingProfiles: Record<InstructorId, TeachingProfile> = {
  lasha: {
    sports: ["ski", "snowboard"],
    languages: { ka: "native", ru: "B1", en: "B1", tr: "A2" },
  },
  jimi: {
    sports: ["ski", "snowboard"],
    languages: { ka: "native", ru: "good" },
  },
  redi: {
    sports: ["ski", "freeride"],
    languages: { ka: "native", ru: "B2", en: "B1" },
  },
  nika: {
    sports: ["ski", "snowboard"],
    languages: { ka: "native", ru: "intermediate", en: "good", tr: "good" },
  },
  sozar: {
    sports: ["ski", "snowboard"],
    languages: {
      ka: "native",
      ru: "good",
      en: "intermediate",
      tr: "intermediate",
    },
  },
  daniil: { sports: ["snowboard"], languages: { ru: "native", en: "A2" } },
};

export function lessonLanguages(id: InstructorId, lang: Lang) {
  const t = WINTER_TRIP_TEXT[lang].instructor;
  return languageOrder.flatMap((code) => {
    const level = teachingProfiles[id].languages[code];
    if (!level) return [];
    return [
      {
        code,
        name: t.languageNames[code],
        level: t.levels[levelLabels[level]],
        unknown: level === "unknown",
      },
    ];
  });
}

export function lessonDraft(
  lang: Lang,
  id: InstructorId,
  sport: LessonSport | "",
  language: LessonLanguage | "",
  date: string,
  hours: number,
) {
  const t = WINTER_TRIP_TEXT[lang].instructor;
  const requestedDate = date
    ? tripDate(date, lang) + " " + date.slice(0, 4)
    : t.discuss;
  return telegramDraft(
    winterLessons.contact,
    t.message,
    t.instructorLabel + " — " + t[id].name,
    t.sport + " — " + (sport ? t.sports[sport] : t.discuss),
    t.language + " — " + (language ? t.languageNames[language] : t.discuss),
    t.date + " — " + requestedDate,
    t.hours + " — " + hours,
    t.total + " — " + formatPrice(winterLessons.hourlyRate * hours),
  );
}
