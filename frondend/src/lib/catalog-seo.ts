import { canonicalLink } from "./seo.ts";
import { socialMetadata } from "./seo-content.ts";

type Section = { slug: string; title: string };
type CatalogSelection = {
  group: Section;
  activeCategory?: Section | null;
  activeSubcategory?: Section | null;
};

export const skiRentalSeo = {
  RU: {
    h1: "Прокат лыж и сноубордов в Батуми",
    description: "В Adjara Peak можно взять напрокат горные лыжи, сноуборд, ботинки, шлем и одежду. Смотрите цены за сутки и выбирайте снаряжение перед поездкой в Годердзи.",
  },
  EN: {
    h1: "Ski and snowboard rental in Batumi",
    description: "Rent skis, snowboards, boots, helmets and winter clothing at Adjara Peak. Check daily rates and choose your gear for a trip to Goderdzi.",
  },
  GE: {
    h1: "თხილამურებისა და სნოუბორდის ქირაობა ბათუმში",
    description: "იქირავეთ თხილამურები, სნოუბორდი, ფეხსაცმელი, ჩაფხუტი და ზამთრის ტანსაცმელი Adjara Peak-ში. ნახეთ დღიური ფასები და შეარჩიეთ აღჭურვილობა გოდერძიზე წასვლამდე.",
  },
};

export function catalogPath(kind: "sale" | "rent", selection: CatalogSelection) {
  const { group, activeCategory, activeSubcategory } = selection;
  if (kind === "sale" && group.slug === "tourismCamping" && !activeCategory)
    return "/tourismCamping";
  const segments = [group.slug];
  if (activeCategory) segments.push(activeCategory.slug);
  if (activeSubcategory) segments.push(activeSubcategory.slug);
  return `/${kind}/${segments.map(encodeURIComponent).join("/")}`;
}

export function rentalHead(selection: CatalogSelection) {
  const { group, activeCategory, activeSubcategory } = selection;
  const ski = group.slug === "skiRental" && !activeCategory;
  const name = (activeSubcategory ?? activeCategory ?? group).title.trim();
  const title = ski
    ? `${skiRentalSeo.RU.h1} — Adjara Peak`
    : `${name} напрокат в Батуми — Adjara Peak`;
  const description = ski
    ? skiRentalSeo.RU.description
    : `${name} напрокат в Батуми. Сравните цены за сутки и выберите снаряжение в Adjara Peak на ул. Генерала Аслана Абашидзе, 19.`;
  return {
    meta: socialMetadata(title, description),
    links: [canonicalLink(catalogPath("rent", selection))],
  };
}

// Former sitemap and ad destinations. Match only confirmed moves.
const movedPages = new Map([
  ["/sale/tourismCamping/raincoat", "/sale/tourismCamping/hermo"],
  ["/sale/tourismCamping/raincoat/raincoat", "/sale/tourismCamping/hermo/raincoat"],
  ["/sale/tourismCamping/raincoat/hermo", "/sale/tourismCamping/hermo/hermo"],
  ["/sale/clothesAndShoes/thermalUnderwear", "/sale/alpinesking/thermalUnderwear"],
  ["/sale/clothesAndShoes/thermalUnderwear/men", "/sale/alpinesking/thermalUnderwear/men"],
  ["/sale/clothesAndShoes/thermalUnderwear/women", "/sale/alpinesking/thermalUnderwear/women"],
]);

export function movedCatalogUrl(pathname: string, searchStr: string) {
  const destination = movedPages.get(pathname.replace(/\/$/, ""));
  return destination && destination + searchStr;
}
