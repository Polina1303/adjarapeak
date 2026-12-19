import type { RentalItem, ShopProduct } from "./catalog.functions";
import { getDisplayPrice } from "./discount.ts";
import { formatPrice } from "./price.ts";

export const COMPARISON_LIMIT = 4;
export type ComparisonItem = ShopProduct | RentalItem;

const categories = {
  alpinesking: ["skis", "kids_skis", "snowboardsky", "ski_boots", "snowboardsky_boots", "skigoggles"],
  skiRental: ["sky", "snowboard", "mask"],
};

export function isComparisonCategory(group: string, category: string) {
  return (group === "alpinesking" || group === "skiRental") && categories[group].includes(category);
}

// The goggles and snowboard sections also carry maintenance products and accessories.
export function isComparisonItem(category: string, title: string) {
  if (category === "skigoggles") return !/^\s*(антифог|anti[- ]?fog)/i.test(title);
  if (category === "snowboardsky") return !/^\s*(стомп|stomp|накладка)/i.test(title);
  return true;
}

export function toggleComparisonId(ids: string[], id: string) {
  if (ids.includes(id)) return ids.filter((other) => other !== id);
  return ids.length < COMPARISON_LIMIT ? [...ids, id] : ids;
}

type Labels = {
  price: string;
  availability: string;
  available: string;
  unavailable: string;
  perDay: string;
  sizes: string;
  details: string;
  description: string;
};

const aliases = new Map([
  ["ростовка", "Ростовка"],
  ["ростовки", "Ростовка"],
  ["ростовки в наличии", "Ростовка"],
  ["жесткость", "Жёсткость"],
  ["жесткость (flex)", "Жёсткость"],
  ["флекс", "Жёсткость"],
  ["радиус", "Радиус поворота"],
  ["технология", "Технологии"],
  ["предназначение", "Назначение"],
  ["шейп", "Форма"],
]);

function comparisonFields(item: ComparisonItem, labels: Labels, category: string) {
  const fields = new Map<string, string>();
  const shop = "price" in item;
  const price = shop
    ? getDisplayPrice(item.price, item.sale_price)
    : getDisplayPrice(item.price_per_day, item.sale_price_per_day);
  fields.set(labels.price, price > 0 ? formatPrice(price) + (shop ? "" : labels.perDay) : "");
  fields.set(
    labels.availability,
    (shop ? item.in_stock : item.available) ? labels.available : labels.unavailable,
  );

  const sizeLabel = ["skis", "kids_skis", "snowboardsky"].includes(category) ? "Ростовка" : labels.sizes;
  const extras: string[] = [];
  for (const feature of item.features) {
    const match = feature.trim().match(/^([^:\n]+):\s*(.+)$/s);
    if (!match) {
      if (feature.trim()) extras.push(feature.trim());
      continue;
    }
    const name = match[1].trim();
    const normalized = name.toLowerCase().replaceAll("ё", "е");
    let key = aliases.get(normalized) ?? name;
    let value = match[2].trim();
    if (/^размеры?$/.test(normalized)) key = sizeLabel;
    if (normalized === "описание") key = labels.description;
    // Keep the length with its radius/geometry when a ski has multiple variants.
    const byLength = name.match(/^(Радиус поворота|Геометрия) (?:для )?(\d+ см)$/i);
    if (byLength) {
      key = byLength[1];
      value = `${byLength[2]} — ${value}`;
    }
    const previous = fields.get(key);
    fields.set(key, previous ? `${previous}\n${value}` : value);
  }
  if (shop && !fields.has(sizeLabel)) {
    // Older snowboard cards sometimes list lengths only at the end of a short description.
    const lengths =
      category === "snowboardsky"
        ? item.description?.trim().match(/\b\d{3}W?(?:,\s*\d{3}W?)*\s*см$/i)?.[0]
        : undefined;
    const sizes = item.sizes.join(", ") || lengths;
    if (sizes) fields.set(sizeLabel, sizes);
  }
  if (!fields.has("Жёсткость")) {
    const flex = (item.title + " " + (item.description ?? "")).match(
      /(?:\bflex|флекс(?:ом)?)\s*:?\s*(\d{2,3})\b/i,
    );
    if (flex) fields.set("Жёсткость", flex[1]);
  }
  if (extras.length) fields.set(labels.details, extras.join("\n"));
  const description = [fields.get(labels.description), !shop && item.shortly, item.description]
    .filter(Boolean)
    .join("\n")
    .trim();
  if (description) fields.set(labels.description, description);
  return fields;
}

export function comparisonRows(items: ComparisonItem[], labels: Labels, category: string) {
  const columns = items.map((item) => comparisonFields(item, labels, category));
  const keys = new Set(columns.flatMap((column) => [...column.keys()]));
  const priority = [
    labels.price,
    labels.availability,
    labels.sizes,
    "Ростовка",
    "Жёсткость",
    "Уровень",
    "Назначение",
    "Радиус поворота",
    "Геометрия",
    "Прогиб",
    "Категория линзы",
    "Линза",
    "Оправа",
    "Размер оправы",
  ];
  const order = new Set([...priority, ...keys].filter((key) => keys.has(key)));
  for (const key of [labels.details, labels.description]) {
    if (order.delete(key)) order.add(key);
  }
  return [...order].map((label) => {
    const values = columns.map((column) => column.get(label) || "");
    const different =
      new Set(values.map((value) => value.toLowerCase().replace(/\s+/g, " ").trim())).size > 1;
    return { label, values, different };
  });
}
