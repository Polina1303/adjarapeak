import assert from "node:assert/strict";
import test from "node:test";
import { catalogPhotos, clampPhotoPan, photoFields } from "../src/lib/catalog-photos.ts";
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

test("mobile zoom uses the fitted photo to limit panning and recenters at 100%", () => {
  const phone = { clientWidth: 402, clientHeight: 620 };
  const photo = { naturalWidth: 1254, naturalHeight: 1254 };
  const drag = { x: 500, y: -500 };
  assert.deepEqual(clampPhotoPan(phone, photo, 2, drag), { x: 201, y: -92 });
  assert.deepEqual(clampPhotoPan(phone, photo, 1.5, drag), { x: 100.5, y: 0 });
  assert.deepEqual(clampPhotoPan(phone, photo, 1, drag), { x: 0, y: 0 });
});

test("portrait photos pan only along overflowing axes and unloaded photos stay centered", () => {
  const viewport = { clientWidth: 800, clientHeight: 400 };
  const portrait = { naturalWidth: 600, naturalHeight: 1200 };
  const pending = { naturalWidth: 0, naturalHeight: 0 };
  const drag = { x: -300, y: 110 };
  assert.deepEqual(clampPhotoPan(viewport, portrait, 3, drag), { x: 0, y: 110 });
  assert.deepEqual(clampPhotoPan(viewport, pending, 2, drag), { x: 0, y: 0 });
});

test("shop, rental and home card payloads retain photos", () => {
  for (const columns of [SHOP_CARD_COLUMNS, RENTAL_CARD_COLUMNS]) {
    for (const field of ["image", "gallery"])
      assert.ok(columns.split(",").includes(field));
  }
  const photos = photoFields(["a.png", "b.png"]);
  assert.deepEqual(homeCardProduct(photos).gallery, photos.gallery);
});
