import assert from "node:assert/strict";
import test from "node:test";
import { alpineCategoryTitle, orderAlpineCategories } from "../src/lib/alpine-catalog.ts";
import { sortProductsByCatalogOrder } from "../src/lib/product-order.ts";

const category = (slug, sort_order, group_id = "ski") => ({
  id: slug, slug, sort_order, group_id,
});

test("the ski menu and default product grid start with goggles and keep related gear together", () => {
  const categories = [
    category("avalanche-gear", -1), category("skis", 0), category("snowboardsky", 1),
    category("snowboardsky_boots", 2), category("ski_boots", 3), category("fasteners_sky", 4),
    category("closes_ski", 5), category("helmet_sky", 8), category("skigoggles", 9),
    category("sky_care", 10), category("ski_poles", 20), category("kids_skis", 21),
  ];
  const ordered = orderAlpineCategories(categories, "ski");
  const expected = [
    "skigoggles", "helmet_sky", "sky_care", "closes_ski",
    "skis", "kids_skis", "ski_poles", "ski_boots",
    "snowboardsky", "snowboardsky_boots", "fasteners_sky", "avalanche-gear",
  ];
  assert.deepEqual(ordered.map((c) => c.slug), expected);
  const products = categories.map((c) => ({ category_id: c.id, sort_order: 2 }));
  products.push({ category_id: "skigoggles", sort_order: 1 });
  const grid = sortProductsByCatalogOrder(products, ordered);
  assert.deepEqual(grid.map((p) => p.category_id), ["skigoggles", ...expected]);
  assert.equal(grid[0].sort_order, 1);
  assert.equal(categories[0].sort_order, -1);
});

test("other groups, new categories and later admin reordering are preserved", () => {
  const other = category("skigoggles", 0, "other");
  const mixed = [
    category("new-a", -1), other, category("new-b", 0), category("skigoggles", 9),
  ];
  const ordered = orderAlpineCategories(mixed, "ski");
  assert.deepEqual(ordered.map((c) => c.slug), ["skigoggles", "skigoggles", "new-a", "new-b"]);
  assert.equal(ordered[1], other);
  const saved = [category("helmet_sky", 1), category("skigoggles", 2)];
  assert.deepEqual(orderAlpineCategories(saved, "ski"), saved);
});

test("descriptive Russian titles are scoped to the alpine shop", () => {
  assert.equal(alpineCategoryTitle("alpinesking", "skigoggles"), "Горнолыжные маски");
  assert.equal(alpineCategoryTitle("alpinesking", "fasteners_sky"), "Крепления для сноуборда");
  assert.equal(alpineCategoryTitle("other", "skigoggles"), undefined);
  assert.equal(alpineCategoryTitle("alpinesking", "new"), undefined);
});
