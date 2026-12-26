import assert from "node:assert/strict";
import test from "node:test";
import { winterCategories } from "../src/lib/winter-categories.ts";
import {
  isWinterHeroCategory,
  winterHeroCategories,
  winterHeroCopy,
} from "../src/lib/winter-hero-categories.ts";

test("winter product slides lead to top-level ski shop categories in order", () => {
  assert.deepEqual(winterHeroCategories, [
    "snowboardsky",
    "skigoggles",
    "closes_ski",
    "helmet_sky",
  ]);
  for (const slug of winterHeroCategories) {
    assert.ok(
      winterCategories.some(({ sale, sub }) => sale === slug && !sub),
      slug,
    );
    assert.ok(isWinterHeroCategory(slug));
  }
  for (const slug of ["ski", "climbing", "shop", "trips", "service"]) {
    assert.equal(isWinterHeroCategory(slug), false);
  }
});

test("every winter product slide has copy and a shopping action in all site languages", () => {
  for (const lang of ["RU", "EN", "GE"]) {
    for (const slug of winterHeroCategories) {
      const { title, description, action } = winterHeroCopy[lang][slug];
      for (const field of [title, description, action]) {
        assert.match(field, /\S/, `${lang} ${slug}`);
      }
    }
  }
});
