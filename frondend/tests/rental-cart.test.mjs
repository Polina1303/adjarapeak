import assert from "node:assert/strict";
import test from "node:test";
import { handleRentalCart } from "../src/lib/rental-cart.ts";
import { prioritizeSkiRentalSets } from "../src/lib/rental-offers.ts";

const skiSet = { slug: "lyzhi-botinki-palki-3000354-5", available: true, price_per_day: 45 };
const snowboardSet = { slug: "snoubord-botinki-300035-14", available: true, price_per_day: 45 };
const boots = { slug: "boots", available: true, price_per_day: 30 };
const other = { slug: "unrelated", available: true, price_per_day: 45 };

test("rental details add only once, then open checkout to collect dates and contacts", () => {
  const cart = [];
  const click = (item) => handleRentalCart(item, cart.includes(item), () => cart.push(item));
  assert.equal(click(skiSet), "added");
  assert.equal(click(snowboardSet), "added");
  assert.equal(click(skiSet), "checkout");
  assert.deepEqual(cart, [skiSet, snowboardSet]);
});

test("rental actions never report an addition for unavailable, invalid or unwritable items", () => {
  let writes = 0;
  const add = () => { writes++; throw new Error("storage full"); };
  assert.equal(handleRentalCart({ ...skiSet, available: false }, false, add), "unavailable");
  assert.equal(handleRentalCart({ ...skiSet, slug: "" }, false, add), "error");
  assert.equal(writes, 0);
  assert.equal(handleRentalCart(skiSet, false, add), "error");
  assert.equal(writes, 1);
});

test("only the two advertised adult sets move up, preserving the remaining manual order", () => {
  const rows = [boots, skiSet, other, snowboardSet];
  assert.deepEqual(prioritizeSkiRentalSets(rows, "skiRental"), [skiSet, snowboardSet, boots, other]);
  assert.deepEqual(rows, [boots, skiSet, other, snowboardSet]);
  assert.deepEqual(prioritizeSkiRentalSets([boots, skiSet], "skiRental", "sky"), [skiSet, boots]);
  assert.deepEqual(prioritizeSkiRentalSets([boots, snowboardSet], "skiRental", "snowboard"), [snowboardSet, boots]);
  assert.deepEqual(prioritizeSkiRentalSets(rows, "skiRental", "clothes"), rows);
  assert.deepEqual(prioritizeSkiRentalSets(rows, "skiRental", "sky", "kids"), rows);
  assert.deepEqual(prioritizeSkiRentalSets(rows, "sportsRental"), rows);
});

test("a set is only featured while available at the advertised daily rate", () => {
  const rows = [boots, { ...skiSet, available: false }, { ...snowboardSet, sale_price_per_day: 40 }];
  assert.deepEqual(prioritizeSkiRentalSets(rows, "skiRental"), rows);
  const discounted = { ...skiSet, price_per_day: 50, sale_price_per_day: 45 };
  assert.deepEqual(prioritizeSkiRentalSets([boots, discounted], "skiRental"), [discounted, boots]);
});
