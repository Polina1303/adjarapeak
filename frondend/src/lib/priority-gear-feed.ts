import { getDisplayPrice } from "./discount.ts";
import { absoluteSiteUrl } from "./seo.ts";

// Offer IDs are the public slugs. Only enroll individually reviewed products.
// SKIFREE S3 is paused. Snowboards and JOINFIT are managed in other sources.
const categories = {
  jackets: "Горнолыжные куртки",
  pants: "Горнолыжные штаны",
  suits: "Горнолыжные комбинезоны",
  boots: "Ботинки для сноуборда",
  helmets: "Горнолыжные шлемы",
  goggles: "Горнолыжные маски",
  gloves: "Горнолыжные перчатки и варежки",
  protection: "Защитные шорты",
  dumbbells: "Сборные гантели",
};

const groups = {
  "terro-t4-infinity": { title: "Горнолыжный шлем TERRO T4 Infinity", option: "color" },
  "luckyboo-l2-mittens": { title: "Детские горнолыжные варежки LUCKYBOO L2", option: "size" },
  "york-adjustable-dumbbell-set-case": { title: "Комплект сборных гантелей York в кейсе", option: "weight" },
};

type Offer = [
  slug: string, brand: string, category: keyof typeof categories,
  variant?: [group: keyof typeof groups, value: string],
];

const offers: Offer[] = [
  ["skifree-s1-anorak", "SKIFREE", "jackets"],
  ["skifree-s2-ski-pants", "SKIFREE", "pants"],
  ["skifree-s4-ski-jacket", "SKIFREE", "jackets"],
  ["skifree-s5-black-ski-jacket", "SKIFREE", "jackets"],
  ["skifree-s8-ski-bib", "SKIFREE", "suits"],
  ["terro-x3-snowboard-boots", "TERROR", "boots"],
  ["terro-patron-p1-helmet", "TERRO", "helmets"],
  ["terro-t4-infinity-silver", "TERRO", "helmets", ["terro-t4-infinity", "серебряный"]],
  ["terro-t4-infinity-white", "TERRO", "helmets", ["terro-t4-infinity", "белый"]],
  ["qunature-ski-gloves", "QUNATURE", "gloves"],
  ["qunature-ski-mittens", "QUNATURE", "gloves"],
  ["qunature-ski-impact-protection-shorts", "QUNATURE", "protection"],
  ["dragon-optical-x1s-whiteout-24-25", "Dragon Optical", "goggles"],
  ["quechua-ski100-141-150", "Quechua", "suits"],
  ["wedze-500-toddler-96-112", "WEDZE", "suits"],
  ["luckyboo-astronaut-snowsuit", "LUCKYBOO", "suits"],
  ["luckyboo-l2-helmet", "LUCKYBOO", "helmets"],
  ["luckyboo-l2-mittens-xs", "LUCKYBOO", "gloves", ["luckyboo-l2-mittens", "XS"]],
  ["luckyboo-l2-mittens-s", "LUCKYBOO", "gloves", ["luckyboo-l2-mittens", "S"]],
  ["luckyboo-l2-mittens-m", "LUCKYBOO", "gloves", ["luckyboo-l2-mittens", "M"]],
  ["luckyboo-l2-mittens-l", "LUCKYBOO", "gloves", ["luckyboo-l2-mittens", "L"]],
  ["york-adjustable-dumbbell-set-case-15kg", "York", "dumbbells", ["york-adjustable-dumbbell-set-case", "15 кг"]],
  ["york-adjustable-dumbbell-set-case-20kg", "York", "dumbbells", ["york-adjustable-dumbbell-set-case", "20 кг"]],
];

export const priorityGearSlugs = offers.map(([slug]) => slug);

type Product = {
  slug: string;
  title: string;
  description: string | null;
  image: string | null;
  price: number;
  sale_price: number | null;
  in_stock: boolean;
  hidden: boolean;
};

function xml(value: string) {
  return value.replace(/[^\t\n\r\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]/gu, "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function variantFields(variant: Offer[3]) {
  if (!variant) return "";
  const [id, value] = variant;
  const { title, option } = groups[id];
  const standard = option === "weight" ? "" : `\n      <g:${option}>${value}</g:${option}>`;
  return `
      <g:item_group_id>${id}</g:item_group_id>
      <g:item_group_title>${title}</g:item_group_title>
      <g:variant_option><g:name>${option}</g:name><g:value>${value}</g:value></g:variant_option>${standard}`;
}

// Merchant Center does not accept AVIF. For such originals use only a WebP
// actually present in the site's image manifest, or omit the offer.
function imageUrl(source: string, webp: (source: string) => string | undefined) {
  if (!URL.canParse(source)) return;
  const url = new URL(source);
  if (url.protocol !== "https:" || url.username || url.password) return;
  if (/\.(jpe?g|webp|png|gif|bmp|tiff?)$/i.test(url.pathname)) return url.href;
  const path = webp(source);
  if (path?.startsWith("/media/optimized/") && path.endsWith(".webp")) return absoluteSiteUrl(path);
}

export function priorityGearFeed(rows: Product[], webp: (source: string) => string | undefined) {
  const items = [];
  for (const [slug, brand, category, variant] of offers) {
    const row = rows.find((product) => product.slug === slug);
    if (!row || row.hidden !== false || row.in_stock !== true || !row.image) continue;
    const title = row.title.trim();
    if (!(` ${title.toLowerCase().replace(/\s+/g, " ")} `).includes(` ${brand.toLowerCase()} `)) continue;
    const price = getDisplayPrice(row.price, row.sale_price);
    const image = imageUrl(row.image, webp);
    if (!image || !Number.isFinite(price) || price <= 0) continue;
    const fitness = category === "dumbbells";
    const group = fitness ? "Фитнес" : "Горнолыжный спорт";
    items.push(`    <item>
      <g:id>${slug}</g:id>
      <g:title>${xml(title)}</g:title>
      <g:description>${xml(row.description?.trim() || title)}</g:description>
      <g:link>${absoluteSiteUrl("/app/" + slug)}</g:link>
      <g:image_link>${xml(image)}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${price.toFixed(2)} GEL</g:price>
      <g:condition>new</g:condition>
      <g:brand>${brand}</g:brand>${variantFields(variant)}
      <g:product_type>${group} &gt; ${categories[category]}</g:product_type>
      <g:custom_label_0>${fitness ? "fitness" : "alpinesking"}</g:custom_label_0>
      <g:custom_label_1>${fitness ? "fitness" : "winter"}_${category}</g:custom_label_1>
      <g:included_destination>Shopping_ads</g:included_destination>
      <g:included_destination>Free_listings</g:included_destination>
      <g:excluded_destination>Free_local_listings</g:excluded_destination>
      <g:excluded_destination>Local_inventory_ads</g:excluded_destination>
    </item>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Adjara Peak — Зимняя экипировка и фитнес</title>
    <link>${absoluteSiteUrl("/sale")}</link>
    <description>Зимняя экипировка и товары для фитнеса в Батуми. Цены в GEL.</description>
${items.join("\n")}
  </channel>
</rss>`;
}
