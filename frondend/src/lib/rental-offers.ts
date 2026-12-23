import { getDisplayPrice } from "./discount.ts";

// Only these two basic adult sets are advertised together at 45 ₾ per day.
export const SKI_RENTAL_SLUGS = {
  skis: "lyzhi-botinki-palki-3000354-5",
  snowboard: "snoubord-botinki-300035-14",
} as const;
const SKI_RENTAL_SETS = new Set<string>(Object.values(SKI_RENTAL_SLUGS));

type RentalOffer = {
  slug: string;
  available: boolean;
  price_per_day: number;
  sale_price_per_day?: number | null;
};

function isFeaturedSet(item: RentalOffer) {
  return item.available && SKI_RENTAL_SETS.has(item.slug) &&
    getDisplayPrice(item.price_per_day, item.sale_price_per_day) === 45;
}

export function prioritizeSkiRentalSets<T extends RentalOffer>(
  items: T[],
  groupSlug: string,
  categorySlug?: string,
  subcategorySlug?: string,
) {
  if (groupSlug !== "skiRental" || subcategorySlug ||
      (categorySlug && categorySlug !== "sky" && categorySlug !== "snowboard")) {
    return items;
  }
  // Keep the catalog's manual order within the featured and remaining items.
  return [...items].sort((a, b) => Number(isFeaturedSet(b)) - Number(isFeaturedSet(a)));
}
