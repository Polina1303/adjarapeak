import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { catalogPath, movedCatalogUrl, rentalHead } from "../src/lib/catalog-seo.ts";
import { SKI_SEASON } from "../src/lib/winter-trips.ts";

test("nested catalog URLs use the selected section, preserving case and encoding", () => {
  const group = { slug: "skiRental", title: "Горнолыжное снаряжение" };
  const activeCategory = { slug: "clothes", title: "Одежда" };
  const activeSubcategory = { slug: "gloves", title: "Перчатки" };
  const head = rentalHead({ group, activeCategory, activeSubcategory });
  assert.deepEqual(head.links, [{ rel: "canonical", href: "https://www.adjarapeak.ge/rent/skiRental/clothes/gloves" }]);
  assert.match(head.meta[0].title, /Перчатки напрокат в Батуми/);
  assert.match(rentalHead({ group }).meta[0].title, /Прокат лыж и сноубордов в Батуми/);
  const tourism = { slug: "tourismCamping" };
  assert.equal(catalogPath("sale", { group: tourism }), "/tourismCamping");
  assert.equal(catalogPath("sale", { group: tourism, activeCategory: { slug: "a?b" } }), "/sale/tourismCamping/a%3Fb");
});

test("sitemap uses canonical routes and redirects keep ad attribution", () => {
  const xml = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  const paths = [...xml.matchAll(/<loc>https:\/\/www.adjarapeak.ge([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.includes("/tourismCamping") && paths.includes("/hikes"));
  assert.ok(paths.every(path => path === "/" || !path.endsWith("/")));
  if (SKI_SEASON) assert.equal(paths.some(path => path.startsWith("/hikes/")), false);
  for (const old of ["tourismCamping/raincoat", "tourismCamping/raincoat/hermo", "tourismCamping/raincoat/raincoat", "clothesAndShoes/thermalUnderwear", "clothesAndShoes/thermalUnderwear/men", "clothesAndShoes/thermalUnderwear/women"]) {
    const path = "/sale/" + old;
    const dest = movedCatalogUrl(path, "");
    assert.ok(paths.includes(dest) && !paths.includes(path));
    assert.equal(movedCatalogUrl(path + "/", "?gclid=test&foo=a%20b"), dest + "?gclid=test&foo=a%20b");
    assert.equal(movedCatalogUrl(dest, ""), undefined);
  }
});
