import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ADJARA_PEAK_LOCAL_BUSINESS_SCHEMA } from "../src/lib/seo.ts";
import { STORE_HOURS_TEXT } from "../src/lib/store-hours.ts";

test("the store opens at 11 every day and closes at 21 only on Saturday", () => {
  const [store] = ADJARA_PEAK_LOCAL_BUSINESS_SCHEMA["@graph"];
  const hours = store.openingHoursSpecification.flatMap(({ dayOfWeek, opens, closes }) =>
    dayOfWeek.map((day) => [day, `${opens}–${closes}`]),
  );
  assert.equal(hours.length, 7);
  assert.deepEqual(Object.fromEntries(hours), {
    Monday: "11:00–20:00",
    Tuesday: "11:00–20:00",
    Wednesday: "11:00–20:00",
    Thursday: "11:00–20:00",
    Friday: "11:00–20:00",
    Saturday: "11:00–21:00",
    Sunday: "11:00–20:00",
  });
});

test("localized contacts and footers match the Saturday exception", () => {
  for (const [locale, lang, saturday] of [
    ["ru", "RU", "Суббота"],
    ["en", "EN", "Saturday"],
    ["ka", "GE", "შაბათს"],
  ]) {
    const read = (file) => JSON.parse(readFileSync(
      new URL(`../public/locales/${locale}/${file}.json`, import.meta.url), "utf8",
    ));
    const hours = STORE_HOURS_TEXT[lang];
    assert.ok(hours.startsWith(`${saturday} 11:00–21:00`));
    assert.ok(hours.endsWith("11:00–20:00"));
    assert.equal(read("common").contact.hours.value, hours);
    assert.equal(read("footer").address.line2, hours);
  }
});
