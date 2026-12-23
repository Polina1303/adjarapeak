import test from "node:test";
import assert from "node:assert/strict";
import { contactEvents, trackEvent, trackOrderEnquiry } from "../src/lib/analytics.ts";
import { requireAcceptedOrder } from "../src/lib/order-api.ts";
test("contact clicks recognize exact services and distinguish hikes from climbing", () => {
  assert.deepEqual(contactEvents("tel:+995571208555", "/"), ["click_phone"]);
  assert.deepEqual(contactEvents("https://t.me/shpaksn", "/"), [
    "click_telegram",
    "click_telegram_climbing",
  ]);
  assert.deepEqual(contactEvents("https://t.me/shpaksn", "/hikes/trip"), [
    "click_telegram",
  ]);
  assert.deepEqual(contactEvents("https://t.me.evil.test/shpaksn", "/"), []);
  assert.deepEqual(contactEvents("https://wa.me/995571208555", "/"), [
    "click_whatsapp",
  ]);
});
test("analytics is SSR safe and appends to an existing dataLayer", () => {
  trackEvent("click_phone");
  globalThis.window = { dataLayer: [{ event: "gtm.js" }] };
  try {
    trackEvent("click_category_tile", { category_name: "Ski" });
    assert.equal(window.dataLayer.length, 2);
    assert.deepEqual(window.dataLayer[1], {
      category_name: "Ski",
      event: "click_category_tile",
    });
  } finally {
    delete globalThis.window;
  }
});

test("checkout requires HTTP success and an explicit API acknowledgement", () => {
  assert.doesNotThrow(() => requireAcceptedOrder(true, { msg: "ok" }, "failed"));
  for (const [ok, payload] of [
    [false, { msg: "ok" }],
    [true, null],
    [true, {}],
    [true, "ok"],
    [true, { msg: "" }],
  ]) {
    assert.throws(() => requireAcceptedOrder(ok, payload, "failed"), /failed/);
  }
  for (const ok of [true, false]) {
    assert.throws(() => requireAcceptedOrder(ok, { msg: "invalid" }, "failed"), /invalid/);
    assert.throws(() => requireAcceptedOrder(ok, { error: "rejected" }, "failed"), /rejected/);
  }
});

test("empty orders do not emit lead signals", () => {
  globalThis.window = { dataLayer: [] };
  try {
    trackOrderEnquiry([]);
    assert.deepEqual(window.dataLayer, []);
  } finally {
    delete globalThis.window;
  }
});

for (const [kinds, expected] of [
  [["shop", "shop"], "sale"],
  [["rental", "rental"], "rental"],
  [["shop", "rental"], "mixed"],
  [["rental", "shop", "rental"], "mixed"],
]) {
  test(`accepted ${kinds.join("+")} enquiry emits one ${expected} event with no customer or revenue fields`, () => {
    globalThis.window = { dataLayer: [] };
    try {
      trackOrderEnquiry(kinds);
      assert.deepEqual(window.dataLayer, [{
        event: "order_enquiry_success",
        page_path: "/checkout",
        order_type: expected,
      }]);
    } finally {
      delete globalThis.window;
    }
  });
}

test("a blocked analytics script does not interrupt an accepted order", () => {
  globalThis.window = { dataLayer: [] };
  try {
    window.dataLayer.push = () => { throw new Error("blocked"); };
    assert.doesNotThrow(() => trackOrderEnquiry(["shop"]));
  } finally {
    delete globalThis.window;
  }
});
