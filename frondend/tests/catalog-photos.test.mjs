import assert from "node:assert/strict";
import test from "node:test";
import { catalogPhotos, photoFields } from "../src/lib/catalog-photos.ts";
import {
  SHOP_CARD_COLUMNS,
  RENTAL_CARD_COLUMNS,
} from "../src/lib/catalog-columns.ts";
import { homeCardProduct } from "../src/lib/home-selection.ts";

test("catalog photos support single-image, empty, and malformed legacy rows", () => {
  assert.deepEqual(catalogPhotos("a.jpg", undefined), ["a.jpg"]);
  assert.deepEqual(catalogPhotos(null, { value: "x" }), []);
  assert.deepEqual(catalogPhotos("  ", [null, 42, " ", "  /img/b.jpg "]), [
    "/img/b.jpg",
  ]);
});

test("cover, extra images, and chosen color do not create repeated slides", () => {
  const gallery = ["white.webp", "  red.webp", "red.webp ", "parts.webp"];
  assert.deepEqual(catalogPhotos("red.webp", gallery), [
    "red.webp",
    "white.webp",
    "parts.webp",
  ]);
  assert.deepEqual(catalogPhotos("white.webp", gallery), [
    "white.webp",
    "red.webp",
    "parts.webp",
  ]);
});

test("admin order round trips, removal promotes next cover, and clearing removes both fields", () => {
  const photos = ["a.png", "b.png", "c.png"];
  const { image, gallery } = photoFields(photos);
  assert.deepEqual(catalogPhotos(image, gallery), photos);
  assert.deepEqual(photoFields(gallery), {
    image: "b.png",
    gallery: ["c.png"],
  });
  assert.deepEqual(photoFields([]), { image: null, gallery: [] });
});

test("shop, rental and home card payloads retain photos", () => {
  for (const columns of [SHOP_CARD_COLUMNS, RENTAL_CARD_COLUMNS]) {
    for (const field of ["image", "gallery"])
      assert.ok(columns.split(",").includes(field));
  }
  const photos = photoFields(["a.png", "b.png"]);
  assert.deepEqual(homeCardProduct(photos).gallery, photos.gallery);
});
