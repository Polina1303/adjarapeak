import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { blogPath } from "../src/lib/blog.ts";
import { absoluteSiteUrl } from "../src/lib/seo.ts";
import { buildSitemap } from "../src/lib/sitemap.ts";

test("the sitemap lists each localized blog index exactly once", () => {
  const xml = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  const pages = [...xml.matchAll(/<loc>([^<]+\/blog\/?)<\/loc>/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(
    pages.sort(),
    ["RU", "EN", "GE"].map((lang) => absoluteSiteUrl(blogPath(lang))).sort(),
  );
});

test("sitemap deduplicates real routes, escapes XML and excludes private/search pages", () => {
  const xml = buildSitemap([
    "/",
    "/",
    "/sale/fitness",
    "/app/a&b",
    "/checkout",
    "/admin/login",
    "/sale/search",
    "//external.test",
  ]);
  assert.equal((xml.match(/<url>/g) || []).length, 3);
  assert.ok(xml.includes("/app/a&amp;b"));
  assert.ok(!xml.includes("checkout"));
  assert.ok(!xml.includes("hreflang"));
});
