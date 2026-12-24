import { createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import giftLarge from "@/assets/gift-card-new-year-1500.webp";
import store from "@/assets/store-interior.jpg";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WinterGuideLinks } from "@/components/WinterGuideLinks";
import { blogPath } from "@/lib/blog";
import { guidePhotos } from "@/lib/guide-photos";
import { absoluteSiteUrl } from "@/lib/seo";
import { socialMetadata } from "@/lib/seo-content";
import type { ShoppingTopic } from "@/lib/shopping-pages";
import { htmlLang } from "@/lib/winter-locale";
import { guideText, localizedLinks, winterLanguages } from "@/lib/winter-pages";

export const Route = createFileRoute("/$locale/blog")({
  loader: async ({ params }) => {
    const lang = winterLanguages.find((key) => htmlLang[key] === params.locale);
    if (!lang) throw notFound();
    const { blogArticles, blogText } = await import("@/lib/blog-content");
    return { lang, copy: blogText[lang], articles: blogArticles(lang) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ name: "robots", content: "noindex" }] };
    const { lang, articles } = loaderData;
    const { heading, title, description } = loaderData.copy;
    const url = absoluteSiteUrl(blogPath(lang));
    const schema = {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: heading,
      description,
      url,
      inLanguage: htmlLang[lang],
      blogPost: articles.map((article) => ({
        "@type": "BlogPosting",
        headline: article.title,
        url: absoluteSiteUrl(article.href),
        image: absoluteSiteUrl(coverPhoto(article.topic)),
        inLanguage: htmlLang[lang],
      })),
    };
    return {
      meta: [
        ...socialMetadata(title, description),
        { property: "og:url", content: url },
        {
          property: "og:locale",
          content: { RU: "ru_RU", EN: "en_US", GE: "ka_GE" }[lang],
        },
      ],
      links: localizedLinks(lang, blogPath),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(schema).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: BlogPage,
});

function coverPhoto(topic: ShoppingTopic) {
  return topic === "ski-clothing-batumi" ? store : guidePhotos[topic];
}

const backgrounds: Partial<Record<ShoppingTopic, string>> = {
  "snowboard-size": "bg-[#d9eaf5]",
  "buy-or-rent-snowboard": "bg-[#ede3f3]",
  "buy-snowboard-georgia": "bg-[#fae6d1]",
};

function ArticleCover({ topic }: { topic: ShoppingTopic }) {
  const tint = backgrounds[topic];
  return (
    <div
      className={`relative aspect-[16/9] overflow-hidden rounded-2xl ${tint ?? "bg-slate-100"}`}
    >
      {tint && (
        <svg
          aria-hidden
          viewBox="0 0 480 270"
          className="absolute inset-0 h-full w-full"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".13"
        >
          {Array.from({ length: 13 }, (_, index) => (
            <path
              key={index}
              transform={`translate(0 ${index * 13})`}
              d="M-20 13C40 10 61 39 59 80S70 140 120 136S190 100 202 48S269 10 321 60S441 124 510 50"
            />
          ))}
        </svg>
      )}
      <img
        alt=""
        src={coverPhoto(topic)}
        loading="lazy"
        decoding="async"
        className={
          "relative size-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105 " +
          (tint
            ? "object-contain mix-blend-multiply"
            : "object-cover object-[center_69%]")
        }
      />
    </div>
  );
}

function BlogPage() {
  const { lang, articles, copy: t } = Route.useLoaderData();
  const [lead, ...more] = articles;
  return (
    <div className="min-h-screen bg-white">
      <Header hideOnScroll={false} />
      <main
        className="relative z-10 mx-auto max-w-[1216px] px-4 pt-24 pb-14 font-sans text-[#102b43] sm:px-6 lg:pt-28"
        data-no-translate
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-5">
          <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">
            {t.heading}
          </h1>
          <a
            href="#trips"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#125982] underline-offset-4 hover:underline"
          >
            {guideText[lang].plan}
            <ArrowDown className="size-4" aria-hidden />
          </a>
        </div>
        <article>
          <a
            href={lead.href}
            aria-labelledby="featured-title"
            className="group grid overflow-hidden rounded-3xl bg-[#102b43] text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ember min-[900px]:grid-cols-2"
          >
            <div className="relative aspect-[2/1] overflow-hidden min-[900px]:aspect-auto">
              <img
                src={guidePhotos[lead.topic]}
                srcSet={`${guidePhotos[lead.topic]} 800w, ${giftLarge} 1500w`}
                sizes="(min-width: 1216px) 584px, (min-width: 900px) 50vw, 100vw"
                alt=""
                fetchPriority="high"
                className="absolute inset-0 size-full object-cover object-[51%_55%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
              />
            </div>
            <div className="self-center p-6 sm:p-8 lg:p-11">
              <h2
                id="featured-title"
                className="text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.13] font-bold text-balance [overflow-wrap:anywhere]"
              >
                {lead.title}
              </h2>
              <p className="mt-4 leading-relaxed text-slate-200">
                {lead.description}
              </p>
              <span className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-lg bg-ember px-5 py-2 text-sm font-bold text-slate-950 transition-colors group-hover:bg-orange-300">
                {t.read}
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </div>
          </a>
        </article>
        <section className="mt-10 lg:mt-14">
          <h2 className="mb-5 text-2xl font-bold sm:text-3xl">{t.more}</h2>
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 sm:max-lg:[&>article:last-child:nth-child(odd)]:col-span-2 lg:grid-cols-6">
            {more.map(({ topic, href, title, description }, index) => (
              <article
                key={topic}
                className={index < 3 ? "lg:col-span-2" : "lg:col-span-3"}
              >
                <a
                  href={href}
                  aria-labelledby={topic}
                  className="group block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#125982]"
                >
                  <ArticleCover topic={topic} />
                  <h3
                    id={topic}
                    className="mt-4 flex items-start justify-between gap-2 text-xl leading-tight font-bold text-balance transition-colors group-hover:text-[#125982] sm:text-2xl"
                  >
                    {title}
                    <ArrowUpRight
                      aria-hidden
                      className="mt-0.5 size-5 shrink-0 text-[#125982] group-hover:text-ember"
                    />
                  </h3>
                  <p className="mt-2 leading-relaxed text-slate-600">
                    {description}
                  </p>
                </a>
              </article>
            ))}
          </div>
        </section>
        <div className="mt-12 scroll-mt-24" id="trips">
          <WinterGuideLinks />
        </div>
      </main>
      <Footer />
    </div>
  );
}
