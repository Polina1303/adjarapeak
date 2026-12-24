import assert from "node:assert/strict";
import test from "node:test";
import {
  htmlLang,
  winterLang,
  winterLanguageHref,
} from "../src/lib/winter-locale.ts";

test("winter guides use the same language in the app and the HTML document", () => {
  for (const [locale, language] of [
    ["ru", "RU"],
    ["en", "EN"],
    ["ka", "GE"],
  ]) {
    const lang = winterLang(`/${locale}/winter/gear-2026`);
    assert.equal(lang, language);
    assert.equal(htmlLang[lang], locale);
  }
});

test("winter language switching preserves the guide, campaign parameters and fragment", () => {
  const entry = new URL(
    "https://www.adjarapeak.ge/ru/winter/ski-rental/?utm_source=maps&offer=a%2Bb#rental",
  );
  assert.equal(
    winterLanguageHref(entry, "GE"),
    "/ka/winter/ski-rental/?utm_source=maps&offer=a%2Bb#rental",
  );
  const ge = new URL("https://www.adjarapeak.ge/ka/winter/snowboard");
  assert.equal(winterLanguageHref(ge, "EN"), "/en/winter/snowboard");
  assert.equal(winterLanguageHref(ge, "RU"), "/ru/winter/snowboard");
});

test("blog language switching keeps campaign parameters and fragment", () => {
  const suffix = "?utm_source=maps&item=a%2Bb#sports-gifts";
  for (const [lang, locale] of Object.entries(htmlLang)) {
    const path = `/${locale}/blog`;
    assert.equal(winterLang(path), lang);
    assert.equal(winterLang(path + "/"), lang);
    const entry = new URL(path + suffix, "https://www.adjarapeak.ge");
    for (const [target, code] of Object.entries(htmlLang)) {
      assert.equal(winterLanguageHref(entry, target), `/${code}/blog${suffix}`);
    }
  }
});

test("catalog and unrelated paths keep the normal language preference flow", () => {
  for (const pathname of [
    "/",
    "/rent/skiRental",
    "/sale/alpinesking",
    "/sale/winterSports",
    "/en/sale",
    "/blog",
    "/ge/blog",
    "/en/blog/extra",
    "/ru/blogger",
    "/en/winter/",
    "/ge/winter/gear",
    "/ka/winter/gear/extra",
    "/winter/gear",
    "/app/winter/gear",
    "//en/winter/gear",
  ]) {
    assert.equal(winterLang(pathname), undefined);
    assert.equal(
      winterLanguageHref({ pathname, search: "", hash: "" }, "GE"),
      undefined,
    );
  }
});
