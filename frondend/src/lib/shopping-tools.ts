import type { GuideProduct } from "./shopping-selection";

export function filterProducts(
  products: GuideProduct[],
  budget: number,
  length: string,
) {
  return products.filter(
    (p) => p.price <= budget && (!length || p.lengths.includes(length)),
  );
}

export function compareSetup(
  products: GuideProduct[],
  dailyRate: number | undefined,
  days: number,
) {
  if (
    !dailyRate ||
    !Number.isFinite(dailyRate) ||
    dailyRate <= 0 ||
    !Number.isInteger(days) ||
    days < 1
  )
    return;
  const items = (["board", "binding", "boot"] as const).map((kind) =>
    products.find((p) => p.kind === kind),
  );
  const parts = items.filter(
    (item): item is GuideProduct => !!item && item.price > 0,
  );
  if (parts.length !== items.length) return;
  return {
    parts,
    purchase: parts.reduce((total, p) => total + p.price, 0),
    rental: days * dailyRate,
  };
}
