import type { Lang } from "./i18n";
import type { Resort } from "./winter-trips";
import { htmlLang } from "./winter-locale.ts";
import { absoluteSiteUrl, canonicalLink } from "./seo.ts";

export const winterTopics = [
  "goderdzi-transfer",
  "goderdzi-private",
  "gudauri-transfer",
  "bakuriani-transfer",
  "svaneti-transfer",
  "batumi-to-goderdzi",
  "goderdzi-ski-rental",
  "batumi-ski-shop",
] as const;
export type WinterTopic = (typeof winterTopics)[number];
export const resortGuides = {
  goderdzi: "goderdzi-private",
  gudauri: "gudauri-transfer",
  bakuriani: "bakuriani-transfer",
  svaneti: "svaneti-transfer",
} as const satisfies Record<Resort, WinterTopic>;
export const winterLanguages = Object.keys(htmlLang) as Lang[];

export function winterParams(locale: string, slug: string) {
  const lang = winterLanguages.find((lang) => htmlLang[lang] === locale);
  const topic = winterTopics.find((topic) => topic === slug);
  return lang && topic ? { lang, topic } : undefined;
}

export function winterPath(lang: Lang, topic: WinterTopic) {
  return "/" + htmlLang[lang] + "/winter/" + topic;
}

export function winterLinks(lang: Lang, topic: WinterTopic) {
  return localizedLinks(lang, (alt) => winterPath(alt, topic));
}

export function localizedLinks(lang: Lang, path: (alt: Lang) => string) {
  return [
    canonicalLink(path(lang)),
    ...winterLanguages.map((alt) => ({
      rel: "alternate",
      hrefLang: htmlLang[alt],
      href: absoluteSiteUrl(path(alt)),
    })),
    {
      rel: "alternate",
      hrefLang: "x-default",
      href: absoluteSiteUrl(path("RU")),
    },
  ];
}

export const winterLabels: Record<Lang, Record<WinterTopic, string>> = {
  RU: {
    "goderdzi-transfer": "Групповой трансфер в Годердзи",
    "goderdzi-private": "Индивидуальный трансфер в Годердзи",
    "gudauri-transfer": "Трансфер в Гудаури",
    "bakuriani-transfer": "Трансфер в Бакуриани",
    "svaneti-transfer": "Трансфер в Сванети",
    "batumi-to-goderdzi": "Как добраться в Годердзи",
    "goderdzi-ski-rental": "Прокат для поездки в Годердзи",
    "batumi-ski-shop": "Где купить снаряжение в Батуми",
  },
  EN: {
    "goderdzi-transfer": "Shared ride to Goderdzi",
    "goderdzi-private": "Private transfer to Goderdzi",
    "gudauri-transfer": "Transfer to Gudauri",
    "bakuriani-transfer": "Transfer to Bakuriani",
    "svaneti-transfer": "Transfer to Svaneti",
    "batumi-to-goderdzi": "How to get to Goderdzi",
    "goderdzi-ski-rental": "Ski rentals for Goderdzi",
    "batumi-ski-shop": "Where to buy ski gear in Batumi",
  },
  GE: {
    "goderdzi-transfer": "ჯგუფური ტრანსფერი გოდერძიზე",
    "goderdzi-private": "ინდივიდუალური ტრანსფერი გოდერძიზე",
    "gudauri-transfer": "ტრანსფერი გუდაურში",
    "bakuriani-transfer": "ტრანსფერი ბაკურიანში",
    "svaneti-transfer": "ტრანსფერი სვანეთში",
    "batumi-to-goderdzi": "როგორ ჩავიდეთ გოდერძიზე",
    "goderdzi-ski-rental": "აღჭურვილობის ქირაობა გოდერძისთვის",
    "batumi-ski-shop": "სად ვიყიდოთ სათხილამურო აღჭურვილობა ბათუმში",
  },
};

export const guideText = {
  RU: {
    plan: "Спланируйте поездку",
    faq: "Частые вопросы",
    shop: "Открыть каталог",
    rent: "Выбрать снаряжение",
    gear: "Прокат лыж и сноубордов",
    seeMap: "Показать на карте",
    ask: "Уточнить даты",
    compare: "Сравнить стоимость",
    schedule: "Расписание трансферов",
    adults: "Взрослых",
    duration: "Срок поездки",
    total: "Итого за дорогу туда и обратно",
    vehicles: "Машины",
    terms:
      "Кнопка откроет черновик в Telegram. Организатор подтвердит дату и наличие мест.",
    groupRide: "Места в группе",
    privateRide: "Отдельная машина",
    message: "Здравствуйте! Подскажите, есть ли места на групповой трансфер?",
    privateMessage:
      "Здравствуйте! Хочу уточнить даты индивидуального трансфера из Батуми.",
    otherDates: "Уточните у организатора даты следующих выездов.",
    lesson: "Уроки горных лыж и сноуборда в Годердзи",
  },
  EN: {
    plan: "Plan your trip",
    faq: "Frequently asked questions",
    shop: "Browse ski gear",
    rent: "Choose rental gear",
    gear: "Ski and snowboard rental",
    seeMap: "View on map",
    ask: "Check dates",
    compare: "Compare fares",
    schedule: "Transfer schedule",
    adults: "Adults",
    duration: "Trip length",
    total: "Total return fare for your party",
    vehicles: "Vehicles",
    terms:
      "Open a draft in Telegram to ask the organiser about dates and availability.",
    groupRide: "Shared ride",
    privateRide: "Private vehicle",
    message: "Hello! Are there seats available on a shared transfer?",
    privateMessage:
      "Hello! I’d like to check dates for a private transfer from Batumi.",
    otherDates: "Ask the organiser about upcoming departures.",
    lesson: "Ski and snowboard lessons in Goderdzi",
  },
  GE: {
    plan: "დაგეგმეთ მოგზაურობა",
    faq: "ხშირი კითხვები",
    shop: "კატალოგის ნახვა",
    rent: "აღჭურვილობის შერჩევა",
    gear: "თხილამურებისა და სნოუბორდის ქირაობა",
    seeMap: "რუკაზე ნახვა",
    ask: "თარიღების დაზუსტება",
    compare: "ფასების შედარება",
    schedule: "ტრანსფერების განრიგი",
    adults: "ზრდასრულები",
    duration: "ხანგრძლივობა",
    total: "მგზავრობის ჯამური ფასი ორივე მიმართულებით",
    vehicles: "მანქანები",
    terms:
      "ღილაკი Telegram-ში შეტყობინების მონახაზს გახსნის. თარიღსა და ადგილებს ორგანიზატორი დაგიდასტურებთ.",
    groupRide: "ჯგუფური ტრანსფერი",
    privateRide: "ინდივიდუალური ტრანსფერი",
    message: "გამარჯობა! არის თავისუფალი ადგილები ჯგუფურ ტრანსფერზე?",
    privateMessage:
      "გამარჯობა! მაინტერესებს ბათუმიდან ინდივიდუალური ტრანსფერის თარიღები.",
    otherDates: "შემდეგი გასვლების თარიღები ორგანიზატორთან დააზუსტეთ.",
    lesson: "თხილამურებისა და სნოუბორდის გაკვეთილები გოდერძიზე",
  },
};
