import type { Lang } from "./i18n";
import { shoppingContent } from "./shopping-content.ts";
import { shoppingPath, type ShoppingTopic } from "./shopping-pages.ts";

export const blogText = {
  RU: {
    heading: "Блог Adjara Peak",
    title: "Блог Adjara Peak — снаряжение и зимние поездки из Батуми",
    description:
      "Как подобрать сноуборд, что взять на склон и что подарить спортсмену. Советы по выбору снаряжения, прокату в Батуми и поездкам в горы Грузии.",
    read: "Читать статью",
    more: "Советы по выбору",
  },
  EN: {
    heading: "Adjara Peak Blog",
    title: "Adjara Peak Blog — winter gear and ski trips from Batumi",
    description:
      "Choose your snowboard, pack for a day on the slopes and find a gift for a sports fan. Explore gear rental in Batumi and ski trips in Georgia.",
    read: "Read the article",
    more: "Gear guides",
  },
  GE: {
    heading: "Adjara Peak-ის ბლოგი",
    title: "Adjara Peak-ის ბლოგი — აღჭურვილობა და ზამთრის ტურები ბათუმიდან",
    description:
      "როგორ შევარჩიოთ სნოუბორდი, რა წავიღოთ სასრიალოდ და რა ვაჩუქოთ სპორტის მოყვარულს? რჩევები ბათუმში აღჭურვილობის ქირაობისა და მთაში მოგზაურობისთვის.",
    read: "სტატიის წაკითხვა",
    more: "რჩევები აღჭურვილობის შერჩევისთვის",
  },
};

const topics = [
  "sports-gifts",
  "snowboard-size",
  "first-ski-trip",
  "buy-or-rent-snowboard",
  "ski-clothing-batumi",
  "buy-snowboard-georgia",
] as const satisfies readonly ShoppingTopic[];

export function blogArticles(lang: Lang) {
  return topics.map((topic) => {
    const { h1, description } = shoppingContent(lang, topic);
    return { topic, title: h1, description, href: shoppingPath(lang, topic) };
  });
}
