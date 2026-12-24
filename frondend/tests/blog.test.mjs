import assert from "node:assert/strict";
import test from "node:test";
import { blogPath } from "../src/lib/blog.ts";
import { blogArticles, blogText } from "../src/lib/blog-content.ts";
import { shoppingContent } from "../src/lib/shopping-content.ts";
import { shoppingParams, shoppingTopics } from "../src/lib/shopping-pages.ts";
import { localizedLinks } from "../src/lib/winter-pages.ts";
import { htmlLang } from "../src/lib/winter-locale.ts";
import { absoluteSiteUrl } from "../src/lib/seo.ts";

for (const [lang, locale] of Object.entries(htmlLang)) {
  test(`${locale} blog features gifts and links to all six guides in the same language`, () => {
    const entries = blogArticles(lang);
    assert.equal(entries[0].topic, "sports-gifts");
    assert.deepEqual(
      entries.map((e) => e.topic).sort(),
      [...shoppingTopics].sort(),
    );
    assert.equal(new Set(entries.map((e) => e.href)).size, 6);
    for (const { href, title, description, topic } of entries) {
      const [, code, section, slug] = href.split("/");
      assert.equal(section, "guides");
      assert.deepEqual(shoppingParams(code, slug), { lang, topic });
      const original = shoppingContent(lang, topic);
      assert.equal(title, original.h1);
      assert.equal(description, original.description);
    }
    assert.match(blogText[lang].heading, /Adjara Peak/);
    const [canonical, ...alternates] = localizedLinks(lang, blogPath);
    assert.deepEqual(canonical, {
      rel: "canonical",
      href: absoluteSiteUrl(`/${locale}/blog`),
    });
    assert.deepEqual(
      Object.fromEntries(alternates.map((item) => [item.hrefLang, item.href])),
      {
        ru: absoluteSiteUrl("/ru/blog"),
        en: absoluteSiteUrl("/en/blog"),
        ka: absoluteSiteUrl("/ka/blog"),
        "x-default": absoluteSiteUrl("/ru/blog"),
      },
    );
  });
}
