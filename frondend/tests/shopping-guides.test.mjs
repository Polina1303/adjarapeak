import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { absoluteSiteUrl } from "../src/lib/seo.ts";
import { shoppingContent } from "../src/lib/shopping-content.ts";
import {
  shoppingLinks,
  shoppingParams,
  shoppingPath,
  shoppingTopics,
} from "../src/lib/shopping-pages.ts";
import {
  guideSlugs,
  selectGuideProducts,
} from "../src/lib/shopping-selection.ts";
import { compareSetup, filterProducts } from "../src/lib/shopping-tools.ts";
import {
  htmlLang,
  winterLang,
  winterLanguageHref,
} from "../src/lib/winter-locale.ts";

const languages = ["RU", "EN", "GE"];

test("six shopping guides have 18 canonical URLs, reciprocal alternates and language switches", () => {
  assert.deepEqual(shoppingTopics, [
    "buy-snowboard-georgia",
    "snowboard-size",
    "ski-clothing-batumi",
    "first-ski-trip",
    "sports-gifts",
    "buy-or-rent-snowboard",
  ]);
  const sitemap = readFileSync(
    new URL("../public/sitemap.xml", import.meta.url),
    "utf8",
  );
  const locations = [
    ...sitemap.matchAll(/<loc>([^<]+\/guides\/[^<]+)<\/loc>/g),
  ];
  const expected = [];
  const suffix = "?utm_source=maps&item=a%2Bb#products";
  for (const topic of shoppingTopics) {
    const path = (lang) => `/${htmlLang[lang]}/guides/${topic}`;
    const alternates = languages.map((lang) => ({
      rel: "alternate",
      hrefLang: htmlLang[lang],
      href: absoluteSiteUrl(path(lang)),
    }));
    for (const lang of languages) {
      const href = absoluteSiteUrl(path(lang));
      expected.push(href);
      assert.equal(shoppingPath(lang, topic), path(lang));
      assert.equal(winterLang(path(lang)), lang);
      assert.deepEqual(shoppingParams(htmlLang[lang], topic), { lang, topic });
      assert.deepEqual(shoppingLinks(lang, topic), [
        { rel: "canonical", href },
        ...alternates,
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: absoluteSiteUrl(path("RU")),
        },
      ]);
      for (const target of languages) {
        assert.equal(
          winterLanguageHref(new URL(href + suffix), target),
          path(target) + suffix,
        );
      }
    }
  }
  assert.deepEqual(locations.map((match) => match[1]).sort(), expected.sort());
  for (const [locale, slug] of [
    ["ge", "sports-gifts"],
    ["EN", "snowboard-size"],
    ["ka", "../sports-gifts"],
    ["ru", "constructor"],
    ["en", "batumi-ski-shop"],
  ]) {
    assert.equal(shoppingParams(locale, slug), undefined);
  }
});

test("every translation has distinct metadata, an introduction, two sections and two FAQs", () => {
  const script = { RU: /[а-яё]/i, EN: /[a-z]/i, GE: /[ა-ჰ]/ };
  const seen = new Set();
  for (const lang of languages) {
    for (const topic of shoppingTopics) {
      const copy = shoppingContent(lang, topic);
      assert.match(copy.title, /Adjara Peak/);
      assert.equal(copy.sections.length, 2);
      assert.equal(copy.faq.length, 2);
      const fields = [
        copy.title,
        copy.description,
        copy.h1,
        copy.intro,
        ...copy.sections.flatMap(({ heading, body }) => [heading, body]),
        ...copy.faq.flatMap(({ question, answer }) => [question, answer]),
      ];
      for (const field of fields) {
        assert.match(field, script[lang], `${lang}/${topic}: ${field}`);
      }
      for (const field of [
        copy.title,
        copy.description,
        copy.intro,
        ...copy.faq.map((f) => f.question),
      ]) {
        assert.ok(
          !seen.has(field),
          `Duplicate text in ${lang}/${topic}: ${field}`,
        );
        seen.add(field);
      }
    }
  }
});

function stock(slug, overrides = {}) {
  return {
    slug,
    title: "Товар",
    image: "/product.webp",
    price: 150,
    in_stock: true,
    hidden: false,
    sizes: ["155 cm"],
    ...overrides,
  };
}

test("each guide selects only its editorial picks, with titles in the chosen language", () => {
  const kinds = {
    "buy-snowboard-georgia": ["board", "binding", "boot"],
    "snowboard-size": ["board"],
    "ski-clothing-batumi": ["jacket", "pants", "suit", "kids"],
    "first-ski-trip": ["goggles", "helmet", "gloves", "shorts", "back"],
    "sports-gifts": ["band", "mat", "wraps", "boxing", "socks"],
    "buy-or-rent-snowboard": ["board", "binding", "boot"],
  };
  for (const topic of shoppingTopics) {
    const slugs = guideSlugs(topic);
    assert.equal(new Set(slugs).size, slugs.length);
    const rows = [...slugs, "unrelated"].map((slug) => stock(slug));
    for (const lang of languages) {
      const products = selectGuideProducts(topic, lang, rows);
      assert.deepEqual(
        products.map((p) => p.slug),
        slugs,
      );
      for (const kind of kinds[topic]) {
        assert.ok(
          products.some((p) => p.kind === kind),
          `${topic}: ${kind}`,
        );
      }
      for (const product of products) {
        assert.match(
          product.title,
          { RU: /Товар/, EN: /^[A-Z]/, GE: /^[ა-ჰ]/ }[lang],
        );
        if (product.kind !== "board") assert.deepEqual(product.lengths, []);
      }
    }
  }
});

test("hidden, unavailable and incomplete product rows never reach the guide", () => {
  const topic = "buy-snowboard-georgia";
  for (const invalid of [
    { hidden: true },
    { in_stock: false },
    { image: null },
    { image: " " },
    { title: " " },
    { price: 0 },
    { price: -10 },
    { price: NaN },
    { price: Infinity },
  ]) {
    const row = stock("terro-echo-snowboard", invalid);
    assert.deepEqual(selectGuideProducts(topic, "EN", [row]), []);
  }
  assert.deepEqual(selectGuideProducts(topic, "RU", []), []);
});

test("gifts use valid discounts, respect inclusive budgets and link to the right sports", () => {
  const gifts = selectGuideProducts("sports-gifts", "EN", [
    stock("qunature-ski-mittens", { price: 600, sale_price: 500 }),
    stock("joinfit-silicone-loop-band", { price: 100, sale_price: 120 }),
    stock("mc-boxing-hand-wraps-3m", { price: 200, sale_price: 0 }),
    stock("metal-kettlebell-10kg", { price: 500.01 }),
  ]);
  assert.deepEqual(
    gifts.map((p) => [p.price, p.group]),
    [
      [100, "fitness"],
      [200, "martial"],
      [500, "alpinesking"],
    ],
  );
  for (const [budget, count] of [
    [99, 0],
    [100, 1],
    [200, 2],
    [500, 3],
  ]) {
    assert.deepEqual(filterProducts(gifts, budget, ""), gifts.slice(0, count));
  }
});

test("guide products with sizes require the same selection step as catalog products", () => {
  const slugs = [
    "skifree-s1-anorak",
    "skifree-s3-ski-jacket",
    "skifree-s8-ski-bib",
    "quechua-ski100-141-150",
  ];
  const rows = slugs.map((slug, i) =>
    stock(slug, { sizes: [["M", "L"], [], [" ", null], [150]][i] }),
  );
  for (const lang of languages) {
    const items = selectGuideProducts("ski-clothing-batumi", lang, rows);
    assert.deepEqual(
      items.map((p) => p.hasSizes),
      [true, false, false, true],
    );
    const [board] = selectGuideProducts("buy-or-rent-snowboard", lang, [
      stock("terro-echo-snowboard", { sizes: ["160W"] }),
    ]);
    assert.equal(board.hasSizes, true);
  }
});

test("board filters normalize lengths, distinguish wide boards and skip ambiguous sizes", () => {
  const boards = selectGuideProducts("snowboard-size", "GE", [
    stock("terro-echo-snowboard", {
      sizes: ["160 w cm", "155 სმ", "155 см", "M", "38"],
    }),
    stock("terro-anteater-snowboard", { price: 300, sizes: [160, "155 cm"] }),
    stock("terro-freebird-snowboard", { sizes: null }),
    stock("terro-freeride-power", { sizes: ["164"] }),
  ]);
  assert.deepEqual(
    boards.map((p) => p.lengths),
    [
      ["155", "160W"],
      ["155", "160"],
    ],
  );
  assert.deepEqual(filterProducts(boards, Infinity, "160W"), [boards[0]]);
  assert.deepEqual(filterProducts(boards, Infinity, "160"), [boards[1]]);
  assert.deepEqual(filterProducts(boards, 150, "155"), [boards[0]]);
  assert.deepEqual(filterProducts(boards, Infinity, "164"), []);
});

test("buy versus rent compares one full setup with the selected rental period", () => {
  const products = selectGuideProducts("buy-or-rent-snowboard", "RU", [
    stock("45126787333121144", { price: 210 }),
    stock("98764383193931220", { price: 120 }),
    stock("terro-echo-snowboard", { price: 500, sale_price: 450 }),
    stock("terro-anteater-snowboard", { price: 550 }),
  ]);
  const quote = compareSetup(products, 45, 3);
  assert.deepEqual(
    quote.parts.map((p) => p.kind),
    ["board", "binding", "boot"],
  );
  assert.equal(quote.purchase, 780);
  assert.equal(quote.rental, 135);
  for (const part of quote.parts) {
    assert.equal(
      compareSetup(
        products.filter((p) => p.kind !== part.kind),
        45,
        3,
      ),
      undefined,
    );
  }
  for (const [rate, days] of [
    [undefined, 2],
    [0, 2],
    [Infinity, 1],
    [45, 0],
    [45, 1.5],
  ]) {
    assert.equal(compareSetup(products, rate, days), undefined);
  }
});
