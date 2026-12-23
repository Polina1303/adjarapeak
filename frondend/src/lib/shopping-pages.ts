import type { Lang } from "./i18n";
import { htmlLang } from "./winter-locale.ts";
import { localizedLinks, winterLanguages } from "./winter-pages.ts";

export const shoppingTopics = [
  "buy-snowboard-georgia",
  "snowboard-size",
  "ski-clothing-batumi",
  "first-ski-trip",
  "sports-gifts",
  "buy-or-rent-snowboard",
] as const;
export type ShoppingTopic = (typeof shoppingTopics)[number];

export function shoppingParams(locale: string, slug: string) {
  const lang = winterLanguages.find((lang) => htmlLang[lang] === locale);
  const topic = shoppingTopics.find((topic) => topic === slug);
  return lang && topic ? { lang, topic } : undefined;
}

export function shoppingPath(lang: Lang, topic: ShoppingTopic) {
  return "/" + htmlLang[lang] + "/guides/" + topic;
}

export function shoppingLinks(lang: Lang, topic: ShoppingTopic) {
  return localizedLinks(lang, (alt) => shoppingPath(alt, topic));
}

export const rentalShoppingTopics = [
  "buy-or-rent-snowboard",
  "first-ski-trip",
] as const satisfies readonly ShoppingTopic[];

export function catalogShoppingTopics(
  group: string,
  category?: string,
): readonly ShoppingTopic[] {
  if (group === "skiRental" && (!category || category === "snowboard")) {
    return rentalShoppingTopics;
  }
  if (!category && (group === "fitness" || group === "martial")) {
    return ["sports-gifts"];
  }
  if (group !== "alpinesking") return [];
  if (!category) return shoppingTopics;
  if (
    ["snowboardsky", "snowboardsky_boots", "fasteners_sky"].includes(category)
  ) {
    return ["buy-snowboard-georgia", "snowboard-size", "buy-or-rent-snowboard"];
  }
  if (
    [
      "closes_ski",
      "thermalUnderwear",
      "gloves_sky",
      "socks_sky",
      "buff",
      "helmet_sky",
      "skigoggles",
      "sky_care",
      "bag_sky",
    ].includes(category)
  ) {
    return ["ski-clothing-batumi", "first-ski-trip"];
  }
  return [];
}

export const shoppingLabels: Record<Lang, Record<ShoppingTopic, string>> = {
  RU: {
    "buy-snowboard-georgia": "Где купить сноуборд в Грузии",
    "snowboard-size": "Как выбрать сноуборд по росту и весу",
    "ski-clothing-batumi": "Как выбрать горнолыжную одежду в Батуми",
    "first-ski-trip": "Что взять на склон в первый раз",
    "sports-gifts": "Подарки спортсмену до 100, 200 и 500 ₾",
    "buy-or-rent-snowboard": "Купить сноуборд или взять напрокат?",
  },
  EN: {
    "buy-snowboard-georgia": "Where to buy a snowboard in Georgia",
    "snowboard-size": "How to size a snowboard by height and weight",
    "ski-clothing-batumi": "Choosing ski clothing in Batumi",
    "first-ski-trip": "What to pack for your first day on the slopes",
    "sports-gifts": "Sports gifts under 100, 200 or 500 GEL",
    "buy-or-rent-snowboard": "Should you buy or rent a snowboard?",
  },
  GE: {
    "buy-snowboard-georgia": "სად ვიყიდოთ სნოუბორდი საქართველოში",
    "snowboard-size": "როგორ შევარჩიოთ სნოუბორდი სიმაღლისა და წონის მიხედვით",
    "ski-clothing-batumi": "როგორ შევარჩიოთ სათხილამურო ტანსაცმელი ბათუმში",
    "first-ski-trip": "რა წავიღოთ პირველად სასრიალოდ",
    "sports-gifts": "სპორტული საჩუქრები 100, 200 ან 500 ლარამდე",
    "buy-or-rent-snowboard": "სნოუბორდი ვიყიდოთ თუ ვიქირაოთ?",
  },
};
