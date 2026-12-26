import type { Lang } from "./i18n";

export const winterHeroCategories = [
  "snowboardsky",
  "skigoggles",
  "closes_ski",
  "helmet_sky",
] as const;
export type WinterHeroCategory = (typeof winterHeroCategories)[number];

export function isWinterHeroCategory(slug: string): slug is WinterHeroCategory {
  return winterHeroCategories.some((category) => category === slug);
}

type CategoryCopy = { title: string; description: string; action: string };

export const winterHeroCopy: Record<
  Lang,
  Record<WinterHeroCategory, CategoryCopy>
> = {
  RU: {
    snowboardsky: {
      title: "Сноуборды",
      description:
        "Для первых спусков, карвинга и фрирайда. Поможем подобрать длину и жёсткость доски.",
      action: "Выбрать сноуборд",
    },
    skigoggles: {
      title: "Горнолыжные маски",
      description:
        "Линзы для яркого солнца и пасмурных дней. Возьмите на примерку свой шлем.",
      action: "Выбрать маску",
    },
    closes_ski: {
      title: "Одежда для склона",
      description:
        "Куртки, анораки, брюки и полукомбинезоны. Соберите комплект для лыж или сноуборда.",
      action: "Выбрать одежду",
    },
    helmet_sky: {
      title: "Горнолыжные шлемы",
      description:
        "Модели для взрослых и детей. Поможем подобрать размер и проверить посадку в магазине в Батуми.",
      action: "Выбрать шлем",
    },
  },
  EN: {
    snowboardsky: {
      title: "Snowboards",
      description:
        "From your first turns to carving and freeriding. We’ll help you choose the right length and flex.",
      action: "Shop snowboards",
    },
    skigoggles: {
      title: "Ski goggles",
      description:
        "Lenses for bright sun and cloudy days. Bring your helmet to check the fit.",
      action: "Shop goggles",
    },
    closes_ski: {
      title: "Snow clothing",
      description:
        "Put together your ski or snowboard outfit with jackets, anoraks, pants and bibs.",
      action: "Shop clothing",
    },
    helmet_sky: {
      title: "Ski helmets",
      description:
        "Helmets for adults and kids. Visit our Batumi shop for help with sizing and fit.",
      action: "Shop helmets",
    },
  },
  GE: {
    snowboardsky: {
      title: "სნოუბორდები",
      description:
        "პირველი დაშვებისთვის, კარვინგისა და ფრირაიდისთვის. დაგეხმარებით დაფის სიგრძისა და სიხისტის შერჩევაში.",
      action: "შეარჩიეთ სნოუბორდი",
    },
    skigoggles: {
      title: "სათხილამურო სათვალეები",
      description:
        "ლინზები მზიანი და მოღრუბლული ამინდისთვის. მოსასინჯად თქვენი ჩაფხუტიც წამოიღეთ.",
      action: "შეარჩიეთ სათვალე",
    },
    closes_ski: {
      title: "სათხილამურო ტანსაცმელი",
      description:
        "ქურთუკები, ანორაკები, შარვლები და ნახევარკომბინეზონები თხილამურებითა და სნოუბორდით სრიალისთვის.",
      action: "შეარჩიეთ ტანსაცმელი",
    },
    helmet_sky: {
      title: "სათხილამურო ჩაფხუტები",
      description:
        "მოდელები ბავშვებისა და უფროსებისთვის. ბათუმის მაღაზიაში ზომის შერჩევასა და მორგებაში დაგეხმარებით.",
      action: "შეარჩიეთ ჩაფხუტი",
    },
  },
};
