import test from "node:test";
import assert from "node:assert/strict";
import {
  comparisonRows,
  isComparisonCategory,
  isComparisonItem,
  toggleComparisonId,
} from "../src/lib/catalog-comparison.ts";
import { COMPARISON_TEXT } from "../src/lib/comparison-text.ts";

const labels = {
  ...COMPARISON_TEXT.RU,
  available: "В наличии",
  unavailable: "Нет в наличии",
  perDay: "/сутки",
};
const product = (fields) => ({
  title: "Модель",
  price: 1500,
  sale_price: null,
  in_stock: true,
  features: [],
  sizes: [],
  ...fields,
});
const row = (rows, label) => rows.find((r) => r.label === label);

test("comparison is scoped to winter equipment categories and excludes accessories", () => {
  for (const slug of ["skis", "kids_skis", "snowboardsky", "ski_boots", "snowboardsky_boots", "skigoggles"]) {
    assert.ok(isComparisonCategory("alpinesking", slug));
  }
  for (const slug of ["sky", "snowboard", "mask"]) {
    assert.ok(isComparisonCategory("skiRental", slug));
    assert.ok(!isComparisonCategory("tourismRental", slug));
  }
  assert.ok(!isComparisonCategory("alpinesking", "ski_poles"));
  assert.ok(!isComparisonCategory("skiRental", "helmet"));
  assert.ok(!isComparisonItem("skigoggles", "Антифог"));
  assert.ok(!isComparisonItem("snowboardsky", "Стомп-пэд, накладка на сноуборд"));
  assert.ok(isComparisonItem("skigoggles", "Маска GOG с покрытием антифог"));
  assert.ok(isComparisonItem("sky", "Ботинки лыжные"));
});

test("selection preserves order, stops at four, and always allows removal", () => {
  const all = ["a", "b", "c", "d"];
  assert.deepEqual(toggleComparisonId(all, "e"), all);
  const remaining = toggleComparisonId(all, "b");
  assert.deepEqual(remaining, ["a", "c", "d"]);
  assert.deepEqual(toggleComparisonId(remaining, "b"), ["a", "c", "d", "b"]);
  assert.deepEqual(toggleComparisonId(["b"], "b"), []);
});

test("ski lengths and multiple radii line up without losing the associated length", () => {
  const rows = comparisonRows(
    [
      product({
        features: [
          "Ростовки в наличии: 148, 156 см",
          "Радиус поворота 148 см: 10 м",
          "Радиус поворота для 156 см: 12 м",
        ],
      }),
      product({ sizes: ["150 см"], features: ["Радиус: 11 м", "Геометрия: 123–75–107 мм"] }),
    ],
    labels,
    "skis",
  );
  assert.deepEqual(row(rows, "Ростовка").values, ["148, 156 см", "150 см"]);
  assert.deepEqual(row(rows, "Радиус поворота").values, ["148 см — 10 м\n156 см — 12 м", "11 м"]);
  assert.deepEqual(row(rows, "Геометрия").values, ["", "123–75–107 мм"]);
  assert.equal(row(rows, "Геометрия").different, true);
});

test("compare effective prices, availability and boot flex using explicit values first", () => {
  const rows = comparisonRows(
    [
      product({ title: "SALOMON Flex 90", sizes: ["265 мм"], sale_price: 1000 }),
      product({
        description: "Ботинки с флексом 110",
        price: 1000,
        in_stock: false,
        features: ["Размер: 265 мм"],
      }),
      product({ title: "Roxa Flex 100", price: 1000, features: ["Флекс: 120", "Размеры: 265 мм"] }),
    ],
    labels,
    "ski_boots",
  );
  assert.deepEqual(row(rows, "Цена").values, ["1 000 ₾", "1 000 ₾", "1 000 ₾"]);
  assert.equal(row(rows, "Цена").different, false);
  assert.equal(row(rows, "Размеры").different, false);
  assert.deepEqual(row(rows, "Жёсткость").values, ["90", "110", "120"]);
  assert.equal(row(rows, "Наличие").different, true);
});

test("snowboard variants use the same length and flex rows", () => {
  const rows = comparisonRows(
    [
      product({ sizes: ["150W", "155W"], features: ["Жёсткость (Flex): 5/10"] }),
      product({ description: "Space 154, 163W см", features: [" Жесткость: 5/10"] }),
      product({ features: ["Ростовки: 150, 153 см", "Жёсткость: 5/10"] }),
    ],
    labels,
    "snowboardsky",
  );
  assert.deepEqual(row(rows, "Ростовка").values, ["150W, 155W", "154, 163W см", "150, 153 см"]);
  assert.deepEqual(
    rows.filter((r) => r.different).map((r) => r.label),
    ["Ростовка", "Описание"],
  );
});

test("mask rentals show daily prices and preserve unlabeled details and descriptions", () => {
  const mask = {
    title: "Маска",
    price_per_day: 20,
    available: true,
    description: "Линза S3",
    features: ["Защита UV400", "Двойная линза", "Линза: цвет: синий"],
  };
  const rows = comparisonRows([mask, { ...mask, sale_price_per_day: 15, available: false }], labels, "mask");
  assert.deepEqual(row(rows, "Цена").values, ["20 ₾/сутки", "15 ₾/сутки"]);
  assert.equal(row(rows, "Линза").values[0], "цвет: синий");
  assert.equal(row(rows, "Дополнительно").values[0], "Защита UV400\nДвойная линза");
  assert.equal(row(rows, "Описание").values[0], "Линза S3");
  assert.deepEqual(
    rows.filter((r) => r.different).map((r) => r.label),
    ["Цена", "Наличие"],
  );
});
