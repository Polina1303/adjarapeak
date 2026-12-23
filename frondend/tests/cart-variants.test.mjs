import assert from "node:assert/strict";
import test from "node:test";
import {
  addToCart,
  cartItemCount,
  cartLineKey,
  cartLineTitle,
  isInCart,
  removeFromCart,
  setCartQty,
} from "../src/lib/cart.ts";

function setup(t, initial = []) {
  const storage = new Map([["ap_cart_v2", JSON.stringify(initial)]]);
  globalThis.window = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
    dataLayer: [],
  });
  t.after(() => { delete globalThis.window; });
  return () => JSON.parse(storage.get("ap_cart_v2"));
}

const slug = "ski-jacket";
const blackM = { kind: "shop", title: "Jacket", selectedColor: "Black", selectedSize: "M" };
const blackL = { ...blackM, selectedSize: "L" };
const whiteM = { ...blackM, selectedColor: "White" };

test("checkout can select, update and remove one size/color independently", (t) => {
  const lines = setup(t);
  for (const variant of [blackM, blackL, whiteM, blackM]) addToCart(1, slug, variant);
  assert.deepEqual(lines().map((line) => line.qty), [2, 1, 1]);
  assert.equal(new Set(lines().map(cartLineKey)).size, 3);
  const selected = lines()[1];
  setCartQty(slug, 4, selected);
  assert.deepEqual(lines().map((line) => line.qty), [2, 4, 1]);
  removeFromCart(slug, selected);
  assert.equal(isInCart(slug, blackL), false);
  assert.equal(isInCart(slug, blackM), true);
  assert.equal(isInCart(slug, whiteM), true);
  setCartQty(slug, 0, blackM);
  assert.deepEqual(lines().map((line) => line.selectedColor), ["White"]);
});

test("legacy slug queries match any variant but an object requires an exact match", (t) => {
  const lines = setup(t, [{ slug, qty: 1, selectedColor: "Black" }]);
  assert.equal(isInCart(slug), true);
  assert.equal(isInCart(slug, {}), false);
  assert.equal(isInCart(slug, { selectedColor: "Black" }), true);
  assert.equal(isInCart(slug, blackM), false);
  addToCart(1, slug, blackM);
  addToCart(1, slug);
  assert.equal(isInCart(slug, {}), true);
  assert.equal(isInCart(slug, { selectedSize: "M" }), false);
  assert.equal(lines().length, 3);
  removeFromCart(slug, {});
  assert.equal(lines().length, 2);
  assert.equal(isInCart(slug, {}), false);
});

test("the order title includes size and color even with only the stored title", (t) => {
  const lines = setup(t);
  addToCart(1, slug, { ...blackM, selectedSize: "42.5" });
  const [stored] = lines();
  assert.equal(cartLineTitle(stored.title, stored), "Jacket (Black)");
  for (const label of ["Размер", "ზომა", "Size"]) {
    assert.equal(cartLineTitle(stored.title, stored, label), `Jacket (Black) · ${label} 42.5`);
    assert.equal(cartLineTitle("Catalog", stored, label), `Catalog (Black) · ${label} 42.5`);
  }
  assert.equal(window.dataLayer[0].ecommerce.items[0].item_name, "Jacket");
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /42\.5|selectedSize/);
});

test("rental quantities still share one line per slug", (t) => {
  const lines = setup(t);
  addToCart(1, "ski-set", { kind: "rental", selectedColor: "Black" });
  addToCart(1, "ski-set", { kind: "rental", selectedColor: "White" });
  assert.equal(lines().length, 1);
  assert.equal(lines()[0].qty, 2);
  assert.equal(isInCart("ski-set"), true);
  removeFromCart("ski-set", lines()[0]);
  assert.equal(lines().length, 0);
});


test("the cart and group totals count units across distinct board lengths", (t) => {
  const lines = setup(t);
  addToCart(2, "board", { kind: "shop", selectedSize: "154 см" });
  addToCart(1, "board", { kind: "shop", selectedSize: "159 см" });
  assert.equal(cartItemCount(lines()), 3);
  assert.equal(cartItemCount(lines().filter((line) => line.selectedSize === "154 см")), 2);
  assert.equal(cartItemCount([]), 0);
});
