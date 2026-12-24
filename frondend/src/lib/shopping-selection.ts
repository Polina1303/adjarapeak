import type { Lang } from "./i18n";
import type { ShoppingTopic } from "./shopping-pages";
import { getDisplayPrice } from "./discount.ts";

// Editorial choices are keyed by catalog slug. Stock, prices, images and lengths
// come from the same public products as the shop, never from the article text.
const names = {
  board: ["Snowboard", "სნოუბორდი"],
  binding: ["Snowboard bindings", "სნოუბორდის სამაგრები"],
  boot: ["Snowboard boots", "სნოუბორდის ჩექმები"],
  anorak: ["Anorak", "ანორაკი"],
  pants: ["Ski pants", "სათხილამურო შარვალი"],
  suit: ["Ski suit", "სათხილამურო კოსტიუმი"],
  jacket: ["Ski jacket", "სათხილამურო ქურთუკი"],
  bib: ["Ski bib", "სათხილამურო ნახევარკომბინეზონი"],
  kids: ["Kids’ snowsuit", "საბავშვო კომბინეზონი"],
  goggles: ["Ski goggles", "სათხილამურო სათვალე"],
  helmet: ["Ski helmet", "სათხილამურო ჩაფხუტი"],
  mittens: ["Ski mittens", "სათხილამურო ხელთათმანები"],
  shorts: ["Padded shorts", "დამცავი შორტი"],
  gloves: ["Ski gloves", "სათხილამურო ხელთათმანები"],
  back: ["Back protector", "ზურგის დამცავი"],
  socks: ["Ski socks", "სათხილამურო წინდები"],
  band: ["Resistance band", "ფიტნესის რეზინი"],
  mat: ["Yoga mat", "იოგას ხალიჩა"],
  wraps: ["Boxing wraps", "კრივის ბინტები"],
  kettle: ["Kettlebell", "გირი"],
  boxing: ["Boxing gloves", "კრივის ხელთათმანები"],
  weights: ["Adjustable dumbbell set", "რეგულირებადი ჰანტელების ნაკრები"],
};
type Kind = keyof typeof names;
type Pick = readonly [slug: string, kind: Kind, model: string];
const boards = [
  ["terro-echo-snowboard", "board", "TERRO Echo"],
  ["terro-anteater-snowboard", "board", "TERRO Anteater"],
  ["terro-freebird-snowboard", "board", "TERRO Freebird"],
] as const;
const setup = [
  ...boards,
  ["9876438393931", "board", "STEPSNOW Dream"],
  ["98764383193931220", "binding", "SKIFREE S1 Black"],
  ["1398764383193931300", "binding", "Rossignol Battle"],
  ["45126787333121144", "boot", "SNOWCATCH D50 Black"],
  ["9876438319394334000000", "boot", "SNOWCATCH D70 White"],
] as const;
const clothing = [
  ["skifree-s1-anorak", "anorak", "SKIFREE S1"],
  ["38931831431221", "pants", "COPOZZ"],
  ["98764167221832120000", "suit", "Leifensh"],
  ["skifree-s3-ski-jacket", "jacket", "SKIFREE S3"],
  ["skifree-s8-ski-bib", "bib", "SKIFREE S8"],
  ["skifree-s5-black-ski-jacket", "jacket", "SKIFREE S5 Black"],
  ["wedze-500-toddler-96-112", "kids", "WEDZE 500 · 96–112"],
  ["quechua-ski100-141-150", "kids", "Quechua SKI100 · 141–150"],
] as const;
const essentials = [
  ["gog-griz-h898-5", "goggles", "GOG Griz H898-5"],
  ["terro-patron-p1-helmet", "helmet", "TERRO Patron P1"],
  ["qunature-ski-mittens", "mittens", "QUNATURE SKI"],
  ["9330034414100", "shorts", ""],
  ["gog-drift-h784-5", "goggles", "GOG DRIFT H784-5"],
  ["terro-t4-infinity-white", "helmet", "TERRO T4 Infinity White"],
  ["qunature-ski-gloves", "gloves", "QUNATURE"],
  ["9330034414100124", "back", ""],
] as const;
const giftKinds = new Set<Kind>([
  "goggles",
  "helmet",
  "mittens",
  "gloves",
  "jacket",
]);
const selection: Record<ShoppingTopic, readonly Pick[]> = {
  "buy-snowboard-georgia": setup,
  "buy-or-rent-snowboard": setup,
  "snowboard-size": [
    ...boards,
    ["terro-freeride-power", "board", "TERRO FREERIDE Power"],
    ["terro-babes-snowboard", "board", "TERRO Babes"],
    ["terro-glacier-snowboard", "board", "TERRO Glacier"],
    ["terro-f-carve-x-genin-26-27", "board", "TERRO F-CARVE x GENIN 26/27"],
    [
      "terror-freeride-break-the-snow",
      "board",
      "TERROR FREERIDE Break the Snow",
    ],
  ],
  "ski-clothing-batumi": clothing,
  "first-ski-trip": essentials,
  "sports-gifts": [
    ["brbl-glacier-2", "socks", "BRBL Glacier 2"],
    ["joinfit-silicone-loop-band", "band", "JOINFIT"],
    ["joinfit-pro-tpe-yoga-mat-183-80-07", "mat", "JOINFIT PRO TPE"],
    ["mc-boxing-hand-wraps-3m", "wraps", "MC · 3 m"],
    ["joinfit-pro-boxing-straps-5m", "wraps", "JOINFIT PRO · 5 m"],
    ["metal-kettlebell-10kg", "kettle", "10 kg"],
    ["fight-boxing-gloves-12oz", "boxing", "FIGHT · 12 oz"],
    ["adjustable-dumbbell-set-20kg", "weights", "20 kg"],
    [
      "venum-contender-1-5-xt-boxing-gloves",
      "boxing",
      "Venum Contender 1.5 XT",
    ],
    ...[...essentials, ...clothing].filter(([, kind]) => giftKinds.has(kind)),
  ],
};

export function guideSlugs(topic: ShoppingTopic) {
  return selection[topic].map(([slug]) => slug);
}

type StockRow = {
  slug: string;
  title: string;
  image: string | null;
  price: number;
  sale_price?: number | null;
  in_stock: boolean;
  hidden: boolean;
  sizes: unknown;
};
export type GuideProduct = {
  slug: string;
  title: string;
  image: string;
  kind: Kind;
  group: string;
  price: number;
  lengths: string[];
  hasSizes: boolean;
};

function productGroup(kind: Kind) {
  if (["kettle", "weights", "mat", "band"].includes(kind)) return "fitness";
  if (kind === "wraps" || kind === "boxing") return "martial";
  return "alpinesking";
}

function boardLengths(row: StockRow) {
  if (!Array.isArray(row.sizes)) return [];
  const options = row.sizes.flatMap((value) => {
    const match = /^(\d{3})\s*(W)?\s*(?:см|cm|სმ)?$/i.exec(
      String(value).trim(),
    );
    if (!match) return [];
    const length = match[1] + (match[2] ? "W" : "");
    // The Power table lists 164W while the selector currently says 164.
    return row.slug === "terro-freeride-power" && length === "164"
      ? []
      : [length];
  });
  return [...new Set(options)].sort();
}

export function selectGuideProducts(
  topic: ShoppingTopic,
  lang: Lang,
  rows: StockRow[],
): GuideProduct[] {
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  const products = selection[topic].flatMap(([slug, kind, model]) => {
    const row = bySlug.get(slug);
    if (!row?.in_stock || row.hidden || !row.image?.trim() || !row.title.trim())
      return [];
    const price = getDisplayPrice(row.price, row.sale_price);
    if (price <= 0 || (topic === "sports-gifts" && price > 500)) return [];
    const lengths = kind === "board" ? boardLengths(row) : [];
    if (topic === "snowboard-size" && !lengths.length) return [];
    const title =
      lang === "RU"
        ? [
            row.title,
            kind === "binding" || kind === "boot" || kind === "suit"
              ? model
              : "",
          ]
            .join(" ")
            .trim()
        : [names[kind][lang === "EN" ? 0 : 1], model].join(" ").trim();
    return [
      {
        slug,
        title,
        kind,
        group: productGroup(kind),
        price,
        image: row.image,
        lengths,
        hasSizes:
          Array.isArray(row.sizes) &&
          row.sizes.some((size) => String(size ?? "").trim().length > 0),
      },
    ];
  });
  return topic === "sports-gifts"
    ? products.sort((a, b) => a.price - b.price)
    : products;
}
