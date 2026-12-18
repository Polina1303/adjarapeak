import { getDisplayPrice } from "./discount.ts";
import { absoluteSiteUrl } from "./seo.ts";

// GENIN already has an offer in the Alpine source. Never enroll new models automatically.
export const boardSlugs = [
  "terro-freebird-snowboard",
  "terro-anteater-snowboard",
  "terro-babes-snowboard",
  "terro-echo-snowboard",
  "terro-carbon-f-carve-super-wide",
];

type Board = {
  slug: string;
  title: string;
  description: string | null;
  image: string | null;
  price: number;
  sale_price: number | null;
  in_stock: boolean;
  hidden: boolean;
};

function xml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function snowboardFeed(rows: Board[]) {
  const items = [];
  for (const slug of boardSlugs) {
    const row = rows.find((product) => product.slug === slug);
    if (!row || row.hidden || !row.in_stock || !row.image?.startsWith("https://")) continue;
    const price = getDisplayPrice(row.price, row.sale_price);
    if (price <= 0 || !row.title.startsWith("Сноуборд TERRO ")) continue;
    items.push(`    <item>
      <g:id>${slug}</g:id>
      <g:title>${xml(row.title)}</g:title>
      <g:description>${xml(row.description?.trim() || row.title)}</g:description>
      <g:link>${absoluteSiteUrl("/app/" + slug)}</g:link>
      <g:image_link>${xml(row.image)}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${price.toFixed(2)} GEL</g:price>
      <g:condition>new</g:condition>
      <g:brand>TERRO</g:brand>${slug === "terro-carbon-f-carve-super-wide" ? "\n      <g:mpn>52721</g:mpn>" : ""}
      <g:product_type>Горнолыжный спорт &gt; Сноуборды</g:product_type>
      <g:custom_label_0>alpinesking</g:custom_label_0>
      <g:custom_label_1>terro_snowboards</g:custom_label_1>
      <g:included_destination>Shopping_ads</g:included_destination>
      <g:included_destination>Free_listings</g:included_destination>
      <g:excluded_destination>Free_local_listings</g:excluded_destination>
      <g:excluded_destination>Local_inventory_ads</g:excluded_destination>
    </item>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Adjara Peak — Сноуборды TERRO</title>
    <link>${absoluteSiteUrl("/sale/alpinesking/snowboardsky")}</link>
    <description>Сноуборды TERRO в Батуми. Цены в GEL.</description>
${items.join("\n")}
  </channel>
</rss>`;
}
