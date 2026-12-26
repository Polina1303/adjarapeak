// Storefront order and descriptive names for the Russian category pages.
const alpineCategories = new Map<string, string>([
  ["skigoggles", "Горнолыжные маски"],
  ["helmet_sky", "Горнолыжные шлемы"],
  ["sky_care", "Защита для лыж и сноуборда"],

  ["closes_ski", "Горнолыжная одежда"],
  ["thermalUnderwear", "Термобельё"],
  ["gloves_sky", "Горнолыжные перчатки и варежки"],
  ["buff", "Баффы и балаклавы"],
  ["socks_sky", "Горнолыжные носки"],

  ["skis", "Горные лыжи"],
  ["kids_skis", "Детские горные лыжи"],
  ["ski_poles", "Лыжные палки"],
  ["ski_boots", "Горнолыжные ботинки"],

  ["snowboardsky", "Сноуборды"],
  ["snowboardsky_boots", "Ботинки для сноуборда"],
  ["fasteners_sky", "Крепления для сноуборда"],
  ["bag_sky", "Рюкзаки и чехлы для лыж и сноубордов"],

  ["avalanche-gear", "Лавинное снаряжение"],
  ["snowshoes", "Снегоступы и ледоступы"],
  ["sunscreen", "Солнцезащитный крем"],
  ["winter_chains", "Зимние цепи"],
]);

export function alpineCategoryTitle(groupSlug: string, categorySlug: string) {
  return groupSlug === "alpinesking" ? alpineCategories.get(categorySlug) : undefined;
}

const ranks = new Map([...alpineCategories.keys()].map((slug, index) => [slug, index]));
const rank = (slug: string) => ranks.get(slug) ?? ranks.size;

export function orderAlpineCategories<T extends { group_id: string; slug: string; sort_order: number }>(
  categories: T[],
  alpineGroupId: string | undefined,
): T[] {
  if (!alpineGroupId) return categories;
  const alpine = categories.filter((category) => category.group_id === alpineGroupId);
  // The original catalog starts at -1. A subsequent admin reorder saves positions from 1.
  if (alpine.every((category) => category.sort_order > 0)) return categories;

  // The sidebar uses array order and the product grid uses sort_order.
  const ordered = alpine
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .map((category, index) => ({ ...category, sort_order: index + 1 }));
  let next = 0;
  return categories.map((category) =>
    category.group_id === alpineGroupId ? ordered[next++] : category,
  );
}
