import test from "node:test";
import assert from "node:assert/strict";
import { boardSlugs, snowboardFeed } from "../src/lib/snowboard-feed.ts";

const board = {
  title: "Сноуборд TERRO Freebird", slug: boardSlugs[0], description: "A & B < C",
  image: "https://example.com/1.png", price: 899, sale_price: null,
  in_stock: true, hidden: false,
};

test("only the five requested models may be added; no duplicate GENIN or unpriced goods", () => {
  assert.equal(boardSlugs.length, 5);
  for (const row of [{ slug: "terro-f-carve-x-genin-26-27" }, { slug: "terro-glacier-snowboard" },
    { price: 0 }, { in_stock: false }, { hidden: true }, { image: null }, { price: -1 }]) {
    assert.doesNotMatch(snowboardFeed([{ ...board, ...row }]), /<item>/);
  }
});
test("each model appears once at its current customer price with escaped data and online destinations", () => {
  const xml = snowboardFeed([ { ...board, sale_price: 799 }, board ]);
  assert.equal((xml.match(/<item>/g) ?? []).length, 1);
  assert.match(xml, /799.00 GEL/);
  assert.match(xml, /A &amp; B &lt; C/);
  assert.match(xml, /<g:included_destination>Shopping_ads/);
  assert.match(xml, /<g:included_destination>Free_listings/);
  assert.doesNotMatch(xml, /<g:mpn>/);
});
