import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GuideSelection } from "@/components/GuideSelection";
import { ShoppingGuideLinks } from "@/components/ShoppingGuideLinks";
import { WinterGuideLinks } from "@/components/WinterGuideLinks";
import { winterCategories } from "@/lib/winter-categories";
import { blogPath } from "@/lib/blog";
import { guidePhotos } from "@/lib/guide-photos";
import { absoluteSiteUrl } from "@/lib/seo";
import { socialMetadata } from "@/lib/seo-content";
import { getSiteText } from "@/lib/site-translations";
import { htmlLang } from "@/lib/winter-locale";
import { guideText } from "@/lib/winter-pages";
import { getWinterRentalRates } from "@/lib/winter-rentals.functions";
import { SKI_RENTAL_SLUGS } from "@/lib/rental-offers";
import { SALES_TEXT } from "@/lib/sales-text";
import { getGuideProducts } from "@/lib/shopping-guides.functions";
import {
  shoppingLinks,
  shoppingParams,
  shoppingPath,
  shoppingTopics,
  type ShoppingTopic,
} from "@/lib/shopping-pages";
import { shoppingText } from "@/lib/shopping-text";
import { compareSetup } from "@/lib/shopping-tools";
import type { Lang } from "@/lib/i18n";

const isGifts = (topic: ShoppingTopic) => topic === "sports-gifts";

export const Route = createFileRoute("/$locale/guides/$topic")({
  staleTime: 0,
  loader: async ({ params }) => {
    const page = shoppingParams(params.locale, params.topic);
    if (!page) throw notFound();
    const [{ shoppingContent }, products, rates] = await Promise.all([
      import("@/lib/shopping-content"),
      getGuideProducts({ data: page }),
      page.topic === "buy-or-rent-snowboard" ? getWinterRentalRates() : [],
    ]);
    return {
      ...page,
      copy: shoppingContent(page.lang, page.topic),
      products,
      rate: rates.find((r) => r.slug === SKI_RENTAL_SLUGS.snowboard),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ name: "robots", content: "noindex" }] };
    const { lang, topic, copy, products } = loaderData;
    const url = absoluteSiteUrl(shoppingPath(lang, topic));
    const language = htmlLang[lang];
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Adjara Peak",
              item: absoluteSiteUrl("/"),
            },
            {
              "@type": "ListItem",
              position: 2,
              name: getSiteText(lang).footer.nav.blog,
              item: absoluteSiteUrl(blogPath(lang)),
            },
            { "@type": "ListItem", position: 3, name: copy.h1, item: url },
          ],
        },
        {
          "@type": "Article",
          inLanguage: language,
          headline: copy.h1,
          description: copy.description,
          url,
          image: absoluteSiteUrl(guidePhotos[topic]),
          isPartOf: { "@type": "Blog", url: absoluteSiteUrl(blogPath(lang)) },
          author: {
            "@type": "Organization",
            name: "Adjara Peak",
            url: absoluteSiteUrl("/"),
          },
        },
        {
          "@type": "FAQPage",
          inLanguage: language,
          url,
          mainEntity: copy.faq.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        },
        ...(products.length
          ? [
              {
                "@type": "ItemList",
                name: shoppingText[lang].products,
                itemListElement: products.map(({ title, slug }, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: title,
                  url: absoluteSiteUrl("/app/" + slug),
                })),
              },
            ]
          : []),
      ],
    };
    return {
      meta: [
        ...socialMetadata(copy.title, copy.description),
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        {
          property: "og:locale",
          content: { RU: "ru_RU", EN: "en_US", GE: "ka_GE" }[lang],
        },
      ],
      links: shoppingLinks(lang, topic),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(schema).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: ShoppingGuide,
});

function categoryLinks(lang: Lang, topic: ShoppingTopic) {
  const t = shoppingText[lang],
    s = SALES_TEXT[lang];
  if (isGifts(topic))
    return [
      [s.fitnessTitle, "/sale/fitness"],
      [t.martial, "/sale/martial"],
      [s.skiShop, "/sale/alpinesking"],
      [s.gift, "/#gift-card"],
    ];
  const outfit = topic === "ski-clothing-batumi";
  const first = topic === "first-ski-trip";
  const slugs = outfit
    ? ["jackets_ski", "pants_ski", "set_ski"]
    : first
      ? [
          "skigoggles",
          "helmet_sky",
          "gloves_sky",
          "sky_care",
          "skis",
          "ski_boots",
        ]
      : ["snowboardsky", "snowboardsky_boots"];
  const links = winterCategories
    .filter((c) => slugs.includes(c.sub ?? c.sale))
    .map((c) => [
      c[lang],
      "/sale/alpinesking/" + c.sale + (c.sub ? "/" + c.sub : ""),
    ]);
  if (!first && !outfit)
    links.push([t.bindings, "/sale/alpinesking/fasteners_sky"]);
  links.push(
    outfit
      ? [t.rentClothes, "/rent/skiRental/clothes"]
      : first
        ? [s.skiRent, "/rent/skiRental"]
        : [t.rentSet, "/rent/skiRental/snowboard"],
  );
  return links;
}

function ShoppingGuide() {
  const { lang, topic, copy, products, rate } = Route.useLoaderData();
  const t = shoppingText[lang],
    site = getSiteText(lang);
  const landscape = isGifts(topic) || topic === "first-ski-trip";
  const whatsapp =
    "https://wa.me/995571208555?text=" +
    encodeURIComponent(
      t.message + " " + absoluteSiteUrl(shoppingPath(lang, topic)),
    );
  const action =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors";
  const links = categoryLinks(lang, topic);
  const [secondary, href] = links[links.length - 1];
  return (
    <div className="min-h-screen bg-[#f2f6f9]">
      <Header hideOnScroll={false} />
      <main
        data-no-translate
        className="relative z-10 mx-auto max-w-[1216px] px-4 pt-[4.5rem] pb-16 font-sans text-[#102b43] sm:px-6 lg:pt-20"
      >
        <nav className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#125982]">
          <a href="/" className="py-3 hover:underline">
            Adjara Peak
          </a>
          <ChevronRight className="size-4" aria-hidden />
          <a href={blogPath(lang)} className="py-3 hover:underline">
            {site.footer.nav.blog}
          </a>
        </nav>
        <article>
          <header className="relative grid overflow-hidden rounded-3xl bg-white md:grid-cols-[1.5fr_1fr]">
            <div className="relative z-10 p-5 sm:p-8 lg:p-11">
              <a
                href="#advice"
                className="-mt-2 mb-1 inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[#125982] underline-offset-4 hover:underline"
              >
                <span className="h-0.5 w-7 bg-ember" />
                {t.guide}
                <ChevronDown className="size-4" aria-hidden />
              </a>
              <h1 className="max-w-[19em] text-[clamp(1.75rem,3.5vw,3.15rem)] leading-[1.1] font-bold text-balance [overflow-wrap:anywhere]">
                {copy.h1}
              </h1>
              <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-slate-700 sm:text-base">
                {copy.intro}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <a
                  href="#selection"
                  className={
                    action + " bg-ember text-slate-950 hover:bg-orange-300"
                  }
                >
                  {topic === "buy-or-rent-snowboard" &&
                  compareSetup(products, rate?.price, 1)
                    ? t.calculate
                    : t.browse}
                  <ArrowRight className="size-4" aria-hidden />
                </a>
                <a
                  href={href}
                  className={action + " bg-slate-100 hover:bg-slate-200"}
                >
                  {secondary}
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                </a>
              </div>
            </div>
            <div
              className={
                "relative order-first h-44 overflow-hidden md:order-last md:h-auto " +
                (landscape ? "" : "bg-[#e3eef5]")
              }
            >
              <img
                src={guidePhotos[topic]}
                alt=""
                fetchPriority="high"
                className={
                  "absolute inset-0 h-full w-full " +
                  (landscape
                    ? "object-cover object-[center_58%]"
                    : "object-contain mix-blend-multiply")
                }
              />
            </div>
          </header>
          <GuideSelection
            key={topic}
            lang={lang}
            topic={topic}
            products={products}
            rate={rate}
          />
          <nav className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
            <a
              href={isGifts(topic) ? "/sale" : "/sale/alpinesking"}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#125982] underline-offset-4 hover:underline"
            >
              {site.footer.nav.shop}
              <ArrowUpRight className="size-4 shrink-0" aria-hidden />
            </a>
            {links.map(([label, path]) => (
              <a
                key={path}
                href={path}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#125982] hover:underline"
              >
                {label}
                <ArrowUpRight className="size-4 shrink-0" aria-hidden />
              </a>
            ))}
          </nav>
          <div
            id="advice"
            className="mt-7 grid scroll-mt-20 gap-7 border-t border-slate-300 pt-8 lg:grid-cols-[1.7fr_1fr] lg:gap-16"
          >
            <div>
              {copy.sections.map(({ heading, body }) => (
                <section className="mb-7" key={heading}>
                  <h2 className="mb-3 text-2xl leading-tight font-bold">
                    {heading}
                  </h2>
                  <p className="leading-relaxed text-slate-700">{body}</p>
                </section>
              ))}
              <section>
                <h2 className="text-2xl font-bold">{guideText[lang].faq}</h2>
                {copy.faq.map(({ question, answer }) => (
                  <details
                    key={question}
                    className="group border-b border-slate-300"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                      {question}
                      <ChevronDown
                        aria-hidden
                        className="size-5 shrink-0 group-open:rotate-180"
                      />
                    </summary>
                    <p className="pb-4 leading-relaxed text-slate-700">
                      {answer}
                    </p>
                  </details>
                ))}
              </section>
            </div>
            <aside className="self-start rounded-2xl bg-white p-6">
              <MapPin aria-hidden className="mb-4 size-6 text-[#125982]" />
              <h2 className="text-xl font-bold">{t.contact}</h2>
              <p className="mt-3">{site.contact.address}</p>
              <p className="mt-1 text-sm text-slate-600">
                {site.contact.hours}
              </p>
              <a
                href="tel:+995571208555"
                className="my-3 block py-2 text-lg font-bold hover:underline"
              >
                +995 571 20 85 55
              </a>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  action + " bg-ember text-slate-950 hover:bg-orange-300"
                }
              >
                <MessageCircle aria-hidden className="size-4 shrink-0" />
                {t.ask}
              </a>
            </aside>
          </div>
        </article>
        <ShoppingGuideLinks
          topics={shoppingTopics.filter((key) => key !== topic)}
        />
        {!isGifts(topic) && (
          <WinterGuideLinks
            topics={[
              "batumi-ski-shop",
              "goderdzi-ski-rental",
              "goderdzi-transfer",
              "goderdzi-private",
            ]}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
