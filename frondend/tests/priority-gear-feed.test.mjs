import assert from "node:assert/strict";
import test from "node:test";
import { priorityGearFeed, priorityGearSlugs } from "../src/lib/priority-gear-feed.ts";
import { boardSlugs } from "../src/lib/snowboard-feed.ts";

const jacket = {
  title: "Куртка SKIFREE S4", slug: "skifree-s4-ski-jacket", description: "A & B <C>\u0001",
  image: "https://example.com/ski.jpg?a=1&b=2", price: 399, sale_price: null,
  hidden: false, in_stock: true,
};
const noWebp = () => undefined;

test("only reviewed offers with explicit visibility, stock, image and price enter the feed", () => {
  assert.equal(new Set(priorityGearSlugs).size, priorityGearSlugs.length);
  for (const slug of [...boardSlugs, "terro-f-carve-x-genin-26-27", "terro-glacier-snowboard",
    "skifree-s1-anorak", "skifree-s5-black-ski-jacket", "luckyboo-astronaut-snowsuit", "luckyboo-l2-mittens-xs",
    "skifree-s3-ski-jacket", "skifree-future-model", "joinfit", "venum-boxing-gloves-replica-16-oz"]) {
    assert.ok(!priorityGearSlugs.includes(slug));
    assert.doesNotMatch(priorityGearFeed([{ ...jacket, slug }], noWebp), /<item>/);
  }
  for (const change of [
    { hidden: true }, { hidden: null }, { hidden: undefined },
    { in_stock: false }, { in_stock: null }, { in_stock: undefined },
    { title: "Куртка другого бренда" }, { price: 0 }, { price: -1 },
    { price: 0, sale_price: 100 }, { price: Infinity }, { price: NaN },
    { image: null }, { image: "http://example.com/ski.jpg" }, { image: "https://" },
  ]) {
    assert.doesNotMatch(priorityGearFeed([{ ...jacket, ...change }], noWebp), /<item>/);
  }
});

test("prices match the store, XML escapes text and URLs and destinations are online only", () => {
  const feed = priorityGearFeed([{ ...jacket, sale_price: 345.2 }, jacket], noWebp);
  assert.equal(feed.match(/<item>/g).length, 1);
  assert.match(feed, /<g:price>345.20 GEL<\/g:price>/);
  assert.match(feed, /A &amp; B &lt;C&gt;<\/g:description>/);
  assert.ok(feed.includes("ski.jpg?a=1&amp;b=2"));
  assert.ok(feed.includes("https://www.adjarapeak.ge/app/skifree-s4-ski-jacket"));
  assert.match(feed, /<g:custom_label_1>winter_jackets/);
  for (const destination of ["Shopping_ads", "Free_listings"]) {
    assert.ok(feed.includes(`<g:included_destination>${destination}</g:included_destination>`));
  }
  for (const destination of ["Local_inventory_ads", "Free_local_listings"]) {
    assert.ok(feed.includes(`<g:excluded_destination>${destination}</g:excluded_destination>`));
  }
});

test("AVIF is replaced with the site's optimized WebP only when built", () => {
  const shorts = { ...jacket, title: "Защитные шорты QUNATURE", slug: "qunature-ski-impact-protection-shorts",
    image: "https://example.com/shorts.avif" };
  assert.doesNotMatch(priorityGearFeed([shorts], noWebp), /<item>/);
  const feed = priorityGearFeed([shorts], (key) => {
    assert.equal(key, shorts.image);
    return "/media/optimized/shorts-960.webp";
  });
  assert.ok(feed.includes("https://www.adjarapeak.ge/media/optimized/shorts-960.webp"));
  assert.doesNotMatch(feed, /\.avif/);
});

test("size, colour and weight variants keep stable ids without guessing dimensions", () => {
  const feed = priorityGearFeed([
    { ...jacket, slug: "luckyboo-l2-mittens-m", title: "Варежки LUCKYBOO M" },
    { ...jacket, slug: "luckyboo-l2-mittens-s", title: "Варежки LUCKYBOO S" },
    { ...jacket, slug: "terro-t4-infinity-white", title: "Шлем TERRO T4 WHITE" },
    { ...jacket, slug: "york-adjustable-dumbbell-set-case-20kg", title: "Гантели York 20 кг" },
  ], noWebp);
  assert.equal(feed.match(/<g:item_group_id>luckyboo-l2-mittens</g).length, 2);
  assert.match(feed, /<g:size>M</);
  assert.match(feed, /<g:size>S</);
  assert.match(feed, /<g:color>белый</);
  assert.match(feed, /<g:name>weight<\/g:name><g:value>20 кг</);
  assert.match(feed, /<g:custom_label_0>fitness</);
  assert.doesNotMatch(feed, /<g:gtin>|<g:mpn>|<g:identifier_exists>/);
});
