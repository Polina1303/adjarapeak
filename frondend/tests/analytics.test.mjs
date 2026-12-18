import test from "node:test";
import assert from "node:assert/strict";
import { contactEvents, trackEvent } from "../src/lib/analytics.ts";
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

test("only an accepted order emits a lead signal, with no customer or revenue fields", async () => {
  const { trackOrderResponse } = await import("../src/lib/analytics.ts");
  globalThis.window = { dataLayer: [] };
  try {
    trackOrderResponse(false, { msg: "ok" });
    trackOrderResponse(true, null);
    trackOrderResponse(true, { msg: "error" });
    assert.deepEqual(window.dataLayer, []);
    trackOrderResponse(true, { msg: "ok", phone: "private", value: 123 });
    assert.deepEqual(window.dataLayer, [{ event: "order_enquiry_success", page_path: "/checkout" }]);
    window.dataLayer.push = () => { throw new Error("blocked"); };
    assert.doesNotThrow(() => trackOrderResponse(true, { msg: "ok" }));
  } finally {
    delete globalThis.window;
  }
});
