import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contactEvents } from "../src/lib/analytics.ts";
import { winterContent } from "../src/lib/winter-content.ts";
import { htmlLang, winterLang } from "../src/lib/winter-locale.ts";
import {
  winterLanguages,
  winterLinks,
  winterParams,
  winterPath,
  winterTopics,
  winterLabels,
} from "../src/lib/winter-pages.ts";
import { absoluteSiteUrl } from "../src/lib/seo.ts";
import {
  privateFare,
  resorts,
  transferQuotes,
  tripLengths,
} from "../src/lib/winter-trips.ts";

test("all 24 localized pages have unique content, reciprocal alternates and one URL in the sitemap", () => {
  const sitemap = readFileSync(
    new URL("../public/sitemap.xml", import.meta.url),
    "utf8",
  );
  const titles = new Set(),
    descriptions = new Set();
  for (const topic of winterTopics) {
    const alternates = winterLanguages.map((lang) => ({
      rel: "alternate",
      hrefLang: htmlLang[lang],
      href: absoluteSiteUrl(winterPath(lang, topic)),
    }));
    for (const lang of winterLanguages) {
      const path = winterPath(lang, topic);
      const canonical = absoluteSiteUrl(path);
      assert.equal(winterLang(path), lang);
      assert.deepEqual(winterParams(htmlLang[lang], topic), { lang, topic });
      assert.deepEqual(winterLinks(lang, topic), [
        { rel: "canonical", href: canonical },
        ...alternates,
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: absoluteSiteUrl(winterPath("RU", topic)),
        },
      ]);
      assert.equal(sitemap.split("<loc>" + canonical + "</loc>").length, 2);
      const copy = winterContent(lang, topic);
      assert.ok(winterLabels[lang][topic] && copy.h1 && copy.intro);
      assert.equal(copy.faq.length, 2);
      assert.ok(copy.sections.every((s) => s.heading && s.body));
      assert.ok(copy.faq.every((f) => f.question && f.answer));
      assert.match(copy.h1, { RU: /[а-яё]/i, EN: /[a-z]/i, GE: /[ა-ჰ]/ }[lang]);
      titles.add(copy.title);
      descriptions.add(copy.description);
    }
  }
  assert.equal(titles.size, 24);
  assert.equal(descriptions.size, 24);
});

test("unsupported languages, malformed and unknown routes never resolve to a guide", () => {
  for (const [locale, topic] of [
    ["ge", "goderdzi-transfer"],
    ["ru", "constructor"],
    ["ka", "../hikes"],
    ["en", "invalid"],
    ["EN", "batumi-ski-shop"],
  ]) {
    assert.equal(winterParams(locale, topic), undefined);
  }
});

test("round-trip comparison charges for seats or one vehicle and respects adult capacity", () => {
  assert.deepEqual(transferQuotes("goderdzi", 1, 6), [
    { id: "group", total: 720 },
    { id: "delica", total: 600 },
  ]);
  assert.deepEqual(transferQuotes("goderdzi", 2, 3), [
    { id: "group", total: 480 },
    { id: "jeep", total: 800 },
    { id: "delica", total: 850 },
  ]);
  assert.deepEqual(
    transferQuotes("goderdzi", 1, 5).map((q) => q.total),
    [600, 600],
  );
  for (const count of [0, 2.5, 7])
    assert.deepEqual(transferQuotes("goderdzi", 1, count), []);
  for (const resort of resorts) {
    for (const days of tripLengths(resort)) {
      assert.ok(privateFare("jeep", resort, days) > 0);
      assert.ok(privateFare("delica", resort, days) > 0);
      const options = transferQuotes(resort, days, 4).map((quote) => quote.id);
      assert.deepEqual(
        options,
        resort === "goderdzi" ? ["group", "delica"] : ["delica"],
      );
    }
  }
  assert.deepEqual(transferQuotes("gudauri", 1, 2), []);
  assert.deepEqual(transferQuotes("goderdzi", 3, 2), []);
});

test("winter Telegram drafts for Stas are never counted as climbing enquiries", () => {
  for (const lang of winterLanguages) {
    assert.deepEqual(
      contactEvents(
        "https://t.me/shpaksn?text=Gudauri",
        winterPath(lang, "gudauri-transfer"),
      ),
      ["click_telegram"],
    );
  }
});
