import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  GraduationCap,
  MapPin,
  Snowflake,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TransferPlanner } from "@/components/TransferPlanner";
import { GroupFares, PrivateFares } from "@/components/WinterFares";
import { WinterGearOptions } from "@/components/WinterGearOptions";
import { WinterGuideLinks } from "@/components/WinterGuideLinks";
import { ShoppingGuideLinks } from "@/components/ShoppingGuideLinks";
import { rentalShoppingTopics } from "@/lib/shopping-pages";
import { absoluteSiteUrl, ADJARA_PEAK_LOCAL_BUSINESS_SCHEMA } from "@/lib/seo";
import { socialMetadata } from "@/lib/seo-content";
import { getSiteText } from "@/lib/site-translations";
import { getResponsiveImageProps } from "@/lib/responsive-image";
import { htmlLang } from "@/lib/winter-locale";
import {
  guideText,
  resortGuides,
  winterLinks,
  winterParams,
  winterPath,
  winterTopics,
  type WinterTopic,
} from "@/lib/winter-pages";
import { getWinterRentalRates } from "@/lib/winter-rentals.functions";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import { resorts, SKI_SEASON, winterSchedule } from "@/lib/winter-trips";

export const Route = createFileRoute("/$locale/winter/$topic")({
  staleTime: 0,
  loader: async ({ params }) => {
    const page = winterParams(params.locale, params.topic);
    if (!page) throw notFound();
    const [{ winterContent }, rates] = await Promise.all([
      import("@/lib/winter-content"),
      page.topic === "goderdzi-ski-rental" ? getWinterRentalRates() : [],
    ]);
    return {
      ...page,
      copy: winterContent(page.lang, page.topic),
      rates,
      schedule: winterSchedule(),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ name: "robots", content: "noindex" }] };
    const { lang, topic, copy } = loaderData;
    const url = absoluteSiteUrl(winterPath(lang, topic));
    const { name, path } = parentPage(topic, lang);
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
              name,
              item: absoluteSiteUrl(path),
            },
            { "@type": "ListItem", position: 3, name: copy.h1, item: url },
          ],
        },
        {
          "@type": "FAQPage",
          inLanguage: htmlLang[lang],
          url,
          name: copy.h1,
          mainEntity: copy.faq.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        },
      ],
    };
    return {
      meta: [
        ...socialMetadata(copy.title, copy.description),
        { property: "og:url", content: url },
        {
          property: "og:locale",
          content: { RU: "ru_RU", EN: "en_US", GE: "ka_GE" }[lang],
        },
      ],
      links: winterLinks(lang, topic),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(schema).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: WinterPage,
});

function parentPage(topic: WinterTopic, lang: keyof typeof htmlLang) {
  const nav = getSiteText(lang).footer.nav;
  if (topic === "batumi-ski-shop")
    return { name: nav.shop, path: "/sale/alpinesking" };
  if (topic === "goderdzi-ski-rental")
    return { name: nav.rental, path: "/rent/skiRental" };
  return { name: nav.hikes, path: "/hikes" };
}

const link =
  "inline-flex min-h-11 items-center gap-2 font-semibold text-[#125982] underline-offset-4 hover:underline";

function WinterPage() {
  const { lang, topic, copy, rates, schedule } = Route.useLoaderData();
  const t = WINTER_TRIP_TEXT[lang];
  const ui = guideText[lang];
  const { contact } = getSiteText(lang);
  const parent = parentPage(topic, lang);
  const gear = topic === "batumi-ski-shop" || topic === "goderdzi-ski-rental";
  const guide = topic === "batumi-to-goderdzi";
  const group = topic === "goderdzi-transfer";
  const gudauri = topic === "gudauri-transfer";
  const privateResort = resorts.find((id) => resortGuides[id] === topic);
  const jeep = privateResort && !gudauri;
  const comparison = privateResort
    ? "/hikes?resort=" + privateResort + "#transfer"
    : "/hikes#transfer";
  const store = ADJARA_PEAK_LOCAL_BUSINESS_SCHEMA["@graph"][0];
  return (
    <div className="min-h-screen bg-[#f0f6fa]">
      <Header hideOnScroll={false} />
      <main
        data-no-translate
        className="relative z-10 mx-auto max-w-[1216px] px-4 pt-[4.5rem] pb-14 font-sans text-[#102b43] sm:px-6 lg:pt-20"
      >
        <nav className="mb-3 flex items-center gap-2 text-sm">
          <a href="/" className={link}>
            Adjara Peak
          </a>
          <ChevronLeft className="size-4 rotate-180" aria-hidden />
          <a href={parent.path} className={link}>
            {parent.name}
          </a>
        </nav>
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(375px,39%)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
          <header className="min-w-0">
            <h1 className="text-[clamp(1.65rem,4.2vw,2.95rem)] leading-[1.12] font-bold text-balance [overflow-wrap:anywhere]">
              {copy.h1}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">
              {copy.intro}
            </p>
            <div className="mt-5 h-36 overflow-hidden rounded-2xl bg-slate-200 sm:h-60 lg:h-[265px]">
              {gear ? (
                <img
                  fetchPriority="high"
                  src="/winter-trips/slopes-group.jpg"
                  alt={t.groupAlt}
                  className="size-full object-cover object-[50%_70%]"
                />
              ) : group || jeep ? (
                <img
                  fetchPriority="high"
                  src={
                    jeep
                      ? "/winter-trips/jeep-wrangler.jpg"
                      : "/winter-trips/goderdzi.jpg"
                  }
                  alt={jeep ? t.jeep.photo : t.captions.goderdzi}
                  className={
                    jeep
                      ? "size-full object-cover object-bottom"
                      : "size-full object-cover object-[50%_65%]"
                  }
                />
              ) : (
                <img
                  fetchPriority="high"
                  {...getResponsiveImageProps(
                    "hero/banner-ski.jpg",
                    "(min-width: 1024px) 680px, 100vw",
                    1280,
                  )}
                  alt=""
                  className="size-full object-cover object-[70%_center]"
                />
              )}
            </div>
          </header>
          <aside
            data-scroll-top-clear
            className="min-w-0 space-y-6 self-start rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            {gear && (
              <>
                <WinterGearOptions
                  shop={topic === "batumi-ski-shop"}
                  rates={rates}
                />
                <a
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ember px-3 py-2 text-center font-bold text-slate-950 hover:bg-orange-300"
                  href={parent.path}
                >
                  {topic === "batumi-ski-shop" ? ui.shop : ui.rent}
                  <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                </a>
              </>
            )}
            {guide && <TransferPlanner fixedGoderdzi />}
            {group && <GroupFares resort="goderdzi" schedule={schedule} />}
            {gudauri && schedule.showGudauri && (
              <GroupFares resort="gudauri" schedule={schedule} />
            )}
            {privateResort && <PrivateFares resort={privateResort} />}
            {!gear && SKI_SEASON && (
              <div className="border-t border-slate-200 pt-2">
                <a
                  className={link}
                  href={guide ? "/hikes#schedule" : comparison}
                >
                  {guide ? t.schedule : ui.compare}
                  <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                </a>
              </div>
            )}
          </aside>
          <article className="min-w-0 space-y-7 text-base leading-relaxed sm:text-[17px]">
            {(gear || group || guide || (gudauri && schedule.showOutbound)) && (
              <section className="border-l-4 border-ember pl-4">
                <h2 className="font-sans text-lg font-bold">
                  {gear ? contact.addressTitle : t.meetingPoint}
                </h2>
                <p>{contact.address}</p>
                {gear && <p>{contact.hours}</p>}
                <a
                  className={link}
                  href={store.hasMap}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="size-4" aria-hidden />
                  {ui.seeMap}
                </a>
              </section>
            )}
            {copy.sections.map(({ heading, body }) => (
              <section key={heading}>
                <h2 className="mb-2 text-xl leading-tight font-bold sm:text-2xl">
                  {heading}
                </h2>
                <p className="text-slate-700">{body}</p>
              </section>
            ))}
            <div className="flex flex-wrap gap-x-6 border-y border-slate-300 py-2 text-base">
              <a
                className={link}
                href={
                  topic === "goderdzi-ski-rental"
                    ? "/sale/alpinesking"
                    : "/rent/skiRental"
                }
              >
                <Snowflake className="size-5 shrink-0" aria-hidden />
                {topic === "goderdzi-ski-rental" ? ui.shop : ui.gear}
              </a>
              {SKI_SEASON && (topic.includes("goderdzi") || gear) && (
                <a className={link} href="/hikes#instructors">
                  <GraduationCap className="size-5 shrink-0" aria-hidden />
                  {ui.lesson}
                </a>
              )}
            </div>
            <section>
              <h2 className="mb-2 text-2xl font-bold">{ui.faq}</h2>
              {copy.faq.map(({ question, answer }) => (
                <details
                  key={question}
                  className="group border-b border-slate-300"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 leading-snug font-semibold [&::-webkit-details-marker]:hidden">
                    {question}
                    <ChevronDown
                      className="size-5 shrink-0 group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <p className="pb-4 text-slate-700">{answer}</p>
                </details>
              ))}
            </section>
          </article>
        </div>
        {gear && (
          <ShoppingGuideLinks
            topics={
              topic === "goderdzi-ski-rental" ? rentalShoppingTopics : undefined
            }
          />
        )}
        <WinterGuideLinks
          topics={winterTopics.filter((key) => key !== topic)}
        />
      </main>
      <Footer />
    </div>
  );
}
