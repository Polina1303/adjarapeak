import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  BedDouble,
  BusFront,
  CalendarDays,
  CarFront,
  Check,
  ChevronRight,
  Clock,
  GraduationCap,
  MapPin,
  Send,
  Snowflake,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LocalizedSeo } from "@/components/LocalizedSeo";
import { PrivateTransfer } from "@/components/PrivateTransfer";
import { TransferPlanner } from "@/components/TransferPlanner";
import { WinterInstructors } from "@/components/WinterInstructors";
import { WinterGuideLinks } from "@/components/WinterGuideLinks";
import { guideText, winterPath } from "@/lib/winter-pages";
import {
  PreviewCard,
  TripPreviews,
  type Layout,
} from "@/components/TripPreviews";
import { TripGallery } from "@/components/TripGallery";
import { WeekendPickup } from "@/components/WeekendPickup";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/lib/i18n";
import { formatPrice } from "@/lib/price";
import { getResponsiveImageProps } from "@/lib/responsive-image";
import { SALES_TEXT } from "@/lib/sales-text";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import {
  dateRange,
  dayMonth,
  privateTransfers,
  resorts,
  telegramDraft,
  transferDates,
  tripDate,
  tripFares,
  trips,
  weekday,
  type TripId,
  type winterSchedule,
} from "@/lib/winter-trips";

type Schedule = ReturnType<typeof winterSchedule>;
type Fare = keyof typeof WINTER_TRIP_TEXT.RU.fares;
const subheading =
  "font-display text-xl font-bold leading-tight text-slate-950";
const detailButton =
  "inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-left font-bold text-[#125982] hover:underline underline-offset-4";
const storeMap = "https://www.google.com/maps?cid=6512661380146566532";
const bookingOptions = {
  ...trips,
  ...privateTransfers,
};

function Contact({
  id,
  route,
}: {
  id: keyof typeof bookingOptions;
  route?: string;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const { contact } = bookingOptions[id];
  const href = route
    ? telegramDraft(contact, guideText[lang].message, route)
    : `https://t.me/${contact}`;
  const labels = {
    goderdzi: t.contactDenis,
    forestvilla: t.contactDenis,
    gudauri: t.contactStas,
    jeep: t.contactDenis,
    delica: t.contactDenis,
  };
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`${labels[id]} · @${contact}`}
      className="flex min-h-12 flex-wrap items-center justify-center gap-x-2 rounded-xl bg-ember px-2 py-2 text-center font-bold text-slate-950 transition-colors hover:bg-orange-300"
    >
      <span className="inline-flex items-center gap-2">
        <Send className="size-4 shrink-0" aria-hidden />
        {route ? t.seats : labels[id]}
      </span>
      {route ? (
        <span className="sr-only">
          {" "}
          — {route} · @{contact}
        </span>
      ) : (
        <span className="text-sm font-normal">@{contact}</span>
      )}
    </a>
  );
}

function Prices({ id, returnOnly }: { id: TripId; returnOnly?: boolean }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <div>
      <h4 className="mb-1 font-sans text-[15px] font-semibold tracking-normal text-slate-600">
        {id === "forestvilla" ? t.tourPrice : t.perPerson}
      </h4>
      <dl className="divide-y divide-slate-200">
        {tripFares(id, returnOnly).map(([key, amount]) => (
          <div
            key={key}
            itemProp="offers"
            itemScope
            itemType="https://schema.org/Offer"
            className="flex items-center justify-between gap-3 py-1.5 lg:py-2"
          >
            <dt itemProp="name" className="leading-snug text-slate-700">
              {t.fares[key as Fare]}
            </dt>
            <dd className="shrink-0 text-xl font-bold leading-tight text-[#102b43] tabular-nums">
              <meta itemProp="priceCurrency" content="GEL" />
              <data itemProp="price" value={amount}>
                {formatPrice(amount)}
              </data>
            </dd>
          </div>
        ))}
        {id === "forestvilla" && (
          <div className="flex items-baseline justify-between gap-3 pt-2 text-slate-700">
            <dt>{t.rentalExtra}</dt>
            <dd className="shrink-0 text-lg font-semibold">
              +{formatPrice(trips.forestvilla.equipment)}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

function TripCard({
  layout,
  when,
  id,
  kind,
  children,
  action,
  returnOnly,
}: {
  layout: Layout | null;
  when: string;
  id: TripId;
  kind: string;
  children: ReactNode;
  action?: ReactNode;
  returnOnly?: boolean;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const tour = id === "forestvilla";
  const Icon = tour ? BedDouble : id === "gudauri" ? Snowflake : BusFront;
  const route =
    id === "goderdzi" ? t.goderdziRoute : returnOnly ? t.inbound : t.outbound;
  const fares = (
    <div
      data-scroll-top-clear
      className="col-span-full flex flex-col justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-4 sm:px-6 lg:col-auto lg:border-t-0 lg:border-l lg:px-5 lg:py-5 xl:px-7"
    >
      <Prices id={id} returnOnly={returnOnly} />
      <Contact id={id} route={tour ? undefined : route} />
    </div>
  );
  if (import.meta.env.DEV && layout) {
    return (
      <PreviewCard id={id} layout={layout} when={when} kind={kind}>
        <div className="space-y-3 text-base leading-snug text-slate-700">
          {children}
        </div>
        {action}
        {fares}
      </PreviewCard>
    );
  }
  return (
    <article
      id={id}
      itemScope
      itemType="https://schema.org/Service"
      aria-labelledby={`${id}-title`}
      className="relative grid min-w-0 scroll-mt-32 grid-cols-[27%_minmax(0,1fr)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:scroll-mt-24 lg:grid-cols-[26%_minmax(0,1fr)_35%] xl:grid-cols-[28%_minmax(0,1fr)_33%]"
    >
      <div className="relative mt-4 ml-4 h-17 overflow-hidden rounded-xl sm:ml-6 sm:h-21 lg:m-0 lg:h-auto lg:rounded-none">
        <div className="absolute inset-0">
          <TripGallery id={id} />
        </div>
      </div>
      <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:justify-center lg:px-6 lg:pt-5 lg:pb-3 xl:px-8">
        <div className="self-center px-3 pt-4 sm:px-6 lg:self-auto lg:p-0">
          <span
            itemProp="serviceType"
            className="pointer-events-none mb-1.5 flex items-center gap-2 text-sm leading-tight font-semibold text-[#125982] lg:absolute lg:top-3 lg:left-3 lg:mb-0 lg:max-w-[calc(26%-4.5rem)] lg:rounded-lg lg:bg-white/95 lg:px-2.5 lg:py-2 lg:text-[13px] lg:text-[#102b43] lg:shadow-sm xl:max-w-[calc(28%-4.5rem)] xl:px-3 xl:text-sm"
          >
            <Icon
              className="hidden size-4 shrink-0 text-[#125982] sm:block"
              aria-hidden
            />
            {kind}
          </span>
          <h3
            itemProp="name"
            id={`${id}-title`}
            className="font-sans text-[clamp(1.125rem,5.6vw,1.5rem)] leading-tight font-bold text-[#102b43] sm:text-[1.7rem] xl:text-[1.875rem]"
          >
            {tour ? t.tourTitle : route}
          </h3>
        </div>
        <div className="col-span-full mx-4 mt-4 space-y-2.5 border-t border-slate-200 pt-3 leading-snug text-slate-800 sm:mx-6 lg:mx-0 lg:mt-3 lg:border-0 lg:pt-0">
          {children}
        </div>
        <div className="col-span-full mx-4 mb-2 flex flex-wrap items-center gap-x-4 text-sm sm:mx-6 lg:mx-0 lg:mt-1 lg:mb-0 xl:gap-x-6 xl:text-[15px]">
          {action}
          {!tour && (
            <a
              itemProp="url"
              href={winterPath(
                lang,
                id === "goderdzi" ? "goderdzi-transfer" : "gudauri-transfer",
              )}
              className={detailButton}
            >
              {t.routeInfo}
              <span className="sr-only"> {route}</span>
              <ArrowUpRight className="size-4 shrink-0" aria-hidden />
            </a>
          )}
        </div>
      </div>
      {fares}
    </article>
  );
}

function MeetingPoint() {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <a
      href={storeMap}
      target="_blank"
      rel="noopener noreferrer"
      title={t.map}
      className="inline-flex min-h-10 items-center gap-2.5 text-[#125982] underline decoration-sky-800/30 underline-offset-4 hover:decoration-current"
    >
      <MapPin className="size-[18px] shrink-0" aria-hidden />
      {t.meetingPoint}
      <ArrowUpRight className="size-4 shrink-0" aria-hidden />
    </a>
  );
}

function GoderdziDeparture() {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const { meetingTime, departureTime } = trips.goderdzi;
  return (
    <div>
      <p className="flex items-start gap-2.5 max-[360px]:text-[15px]">
        <Clock
          className="mt-0.5 size-[18px] shrink-0 text-[#125982]"
          aria-hidden
        />
        <span>
          <span className="whitespace-nowrap">
            {t.meetAt}{" "}
            <time className="font-semibold tabular-nums" dateTime={meetingTime}>
              {meetingTime}
            </time>
          </span>
          {" · "}
          <span className="whitespace-nowrap">
            {t.departAt}{" "}
            <time
              className="font-semibold tabular-nums"
              dateTime={departureTime}
            >
              {departureTime}
            </time>
          </span>
        </span>
      </p>
      <MeetingPoint />
    </div>
  );
}

function GudauriDeparture({ showOutbound }: Pick<Schedule, "showOutbound">) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <>
      {(["outbound", "inbound"] as const).map((direction) => {
        if (direction === "outbound" && !showOutbound) return null;
        const { date, time } = trips.gudauri[direction];
        return (
          <p key={direction} className="flex items-start gap-2.5">
            <CalendarDays
              className="mt-0.5 size-[18px] shrink-0 text-[#125982]"
              aria-hidden
            />
            <span className="flex flex-wrap items-baseline gap-x-3 max-[360px]:text-sm">
              <time
                className="font-bold tabular-nums text-[#102b43] min-[375px]:min-w-40"
                dateTime={`${date}T${time}:00+04:00`}
              >
                {tripDate(date, lang)}, {time}
              </time>
              <span className="text-slate-600">
                {direction === "outbound" ? t.fromBatumi : t.fromGudauri}
              </span>
            </span>
          </p>
        );
      })}
      <div>
        <p className="pl-7 text-[15px] text-slate-600">{t.flexible}</p>
        {showOutbound && <MeetingPoint />}
      </div>
    </>
  );
}

function TripDetails({
  id,
  children,
}: {
  id: "goderdzi" | "forestvilla";
  children: ReactNode;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const tour = id === "forestvilla";
  const tabs = tour
    ? (["tour", "hotel", "rental"] as const)
    : (["dates", "terms"] as const);
  const title = tour ? t.tourTitle : t.transferTitle;
  return (
    <Dialog>
      <DialogTrigger className={detailButton}>
        {tour ? t.tourDetails : t.details}
        <ChevronRight className="size-5 shrink-0" aria-hidden />
      </DialogTrigger>
      <DialogContent
        data-no-translate
        closeLabel={t.close}
        className="trip-copy font-sans flex h-[min(92dvh,44rem)] w-[95vw] max-w-2xl flex-col gap-0 overflow-hidden rounded-2xl border-0 bg-white p-0 text-slate-950 [&>button:last-child]:right-2 [&>button:last-child]:top-2 [&>button:last-child]:grid [&>button:last-child]:size-11 [&>button:last-child]:place-items-center [&>button:last-child]:rounded-full [&>button:last-child]:bg-slate-100 [&>button:last-child]:opacity-100"
      >
        <div className="py-4 pl-4 pr-14 sm:pl-6">
          <DialogTitle className="font-display text-xl font-bold leading-tight sm:text-2xl">
            {title}
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-slate-700 [@media(max-height:480px)]:sr-only">
            {tour
              ? `${dateRange(trips.forestvilla.start, trips.forestvilla.end, lang)} · ${t.duration}`
              : t.season}
          </DialogDescription>
        </div>
        <Tabs defaultValue={tabs[0]} className="flex min-h-0 flex-1 flex-col">
          <TabsList
            aria-label={title}
            className="mx-3 h-auto shrink-0 bg-slate-100 sm:mx-6"
          >
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="min-h-11 flex-1 cursor-pointer whitespace-normal px-1 font-bold text-[#125982] data-[state=active]:bg-[#102b43] data-[state=active]:text-white sm:text-base"
              >
                {t.tabs[tab]}
              </TabsTrigger>
            ))}
          </TabsList>
          {children}
        </Tabs>
        <div className="border-t border-slate-200 p-3 sm:px-6">
          <Contact id={id} route={tour ? undefined : t.goderdziRoute} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

const panelStyle =
  "mt-1 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 text-base leading-relaxed text-slate-800 sm:px-6 sm:text-[17px]";

function TransferSchedule({ departures }: Pick<Schedule, "departures">) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <TripDetails id="goderdzi">
      <TabsContent value="dates" className={panelStyle}>
        <GoderdziDeparture />
        <ul
          aria-label={t.dates}
          className="divide-y divide-slate-200 border-y border-slate-200"
        >
          {departures.map(({ date, event }) => (
            <li
              key={date}
              className="grid grid-cols-[6rem_1fr] items-center gap-x-2 py-2 text-[15px] leading-snug sm:grid-cols-[11rem_1fr] sm:text-base"
            >
              <time dateTime={date} className="font-bold text-slate-950">
                <span className="sm:hidden">{dayMonth(date)}</span>
                <span className="hidden sm:inline">{tripDate(date, lang)}</span>
                , {weekday(date, lang)}
              </time>
              <span
                className={
                  event === "request"
                    ? "w-fit rounded-md bg-orange-100 px-2 font-semibold text-orange-900"
                    : undefined
                }
              >
                {t.events[event]}
              </span>
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="terms" className={panelStyle}>
        <section className="space-y-2">
          <h3 className={subheading}>{t.terms}</h3>
          <p>{t.cancellation}</p>
          <p>{t.weather}</p>
        </section>
        <section className="space-y-2">
          <h3 className={subheading}>{t.tripInfo}</h3>
          <p>
            {t.regularity} {t.privateTransfer}
          </p>
          <p>{t.car}</p>
          <p>{t.prices}</p>
        </section>
      </TabsContent>
    </TripDetails>
  );
}

function SkiRentalLink() {
  const { lang } = useLanguage();
  return (
    <Link
      to="/rent/$group"
      params={{ group: "skiRental" }}
      className={detailButton}
    >
      {SALES_TEXT[lang].skiRent}
      <ArrowUpRight className="size-5 shrink-0" aria-hidden />
    </Link>
  );
}

function TourDetails() {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <TripDetails id="forestvilla">
      <TabsContent value="tour" className={panelStyle}>
        <GoderdziDeparture />
        <h3 className={subheading}>{t.included}</h3>
        <ul className="mt-3 space-y-2">
          {t.inclusions.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check
                className="mt-1 size-5 shrink-0 text-orange-600"
                aria-hidden
              />
              {item}
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="hotel" className={panelStyle}>
        <h3 className={subheading}>{t.hotel}</h3>
        <p className="rounded-lg bg-sky-50 p-3 font-semibold">
          {t.rooms} {t.roomInfo}
        </p>
        {t.hotelInfo.map((info) => (
          <p key={info}>{info}</p>
        ))}
      </TabsContent>
      <TabsContent value="rental" className={panelStyle}>
        <h3 className={subheading}>{t.equipment}</h3>
        <p>
          {t.kit} —{" "}
          <strong className="whitespace-nowrap">
            {formatPrice(trips.forestvilla.equipment)}
          </strong>
          .
        </p>
        <WeekendPickup />
        <p>{t.equipmentInfo}</p>
        <SkiRentalLink />
      </TabsContent>
    </TripDetails>
  );
}

function TripNavigation({ showTour }: Pick<Schedule, "showTour">) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const [active, setActive] = useState("goderdzi");

  useEffect(() => {
    const cards = ["goderdzi", "forestvilla", "gudauri"].map((id) =>
      document.getElementById(id),
    );
    const update = () => {
      if (window.innerWidth >= 1024) return;
      const current = cards.find(
        (card) =>
          card &&
          card.getBoundingClientRect().bottom > window.innerHeight * 0.3,
      );
      if (current) setActive(current.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [showTour]);

  return (
    <nav
      aria-label={t.schedule}
      className="sticky top-16 z-10 mb-3 flex rounded-xl border border-slate-200 bg-white p-1 text-center shadow-sm lg:hidden"
    >
      {(["goderdzi", "forestvilla", "gudauri"] as const).map((id) =>
        id === "forestvilla" && !showTour ? null : (
          <a
            key={id}
            href={`#${id}`}
            aria-current={id === active ? "location" : undefined}
            className="flex min-h-11 flex-1 flex-col justify-center rounded-lg text-sm font-bold leading-tight text-[#125982] aria-[current=location]:bg-[#102b43] aria-[current=location]:text-white min-[375px]:text-base"
          >
            {id === "gudauri" ? t.gudauri : t.goderdzi}
            {showTour && (
              <span className="mt-0.5 text-[13px] font-normal min-[375px]:text-sm">
                {id === "forestvilla" ? t.tour : t.transfer}
              </span>
            )}
          </a>
        ),
      )}
    </nav>
  );
}

export function WinterTrips({ schedule }: { schedule: Schedule }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const guide = guideText[lang];
  const { departures, showTour, showGudauri, showOutbound } = schedule;
  const { forestvilla, gudauri } = trips;
  const initialResort = useLocation({
    select: ({ searchStr }) => {
      const destination = new URLSearchParams(searchStr).get("resort");
      return resorts.find((id) => id === destination) ?? "goderdzi";
    },
  });
  // Design comparisons are available on the development server only.
  const layout = useLocation({
    select: ({ searchStr }) => {
      if (!import.meta.env.DEV) return null;
      const mode = new URLSearchParams(searchStr).get("layout");
      return mode === "list" || mode === "cards" || mode === "tabs"
        ? mode
        : null;
    },
  });
  const dates = transferDates(departures, lang);
  const dateStyle =
    "text-base min-[375px]:text-[17px] font-bold leading-snug text-slate-950";
  const cards = (
    <>
      {departures.length > 0 && (
        <TripCard
          layout={layout}
          when={dates.regular}
          id="goderdzi"
          kind={t.group}
          action={<TransferSchedule departures={departures} />}
        >
          <div className="flex items-start gap-2.5">
            <CalendarDays
              className="mt-0.5 size-[18px] shrink-0 text-[#125982]"
              aria-hidden
            />
            <div>
              {dates.regular && <p className={dateStyle}>{dates.regular}</p>}
              {dates.onRequest && (
                <p className="mt-1 text-[15px] text-amber-900">
                  {dates.onRequest} — {t.requestDates}
                </p>
              )}
            </div>
          </div>
          <GoderdziDeparture />
        </TripCard>
      )}
      {showTour && (
        <TripCard
          layout={layout}
          when={dateRange(forestvilla.start, forestvilla.end, lang)}
          id="forestvilla"
          kind={t.overnight}
          action={<TourDetails />}
        >
          <p className={dateStyle}>
            {dateRange(forestvilla.start, forestvilla.end, lang)} · {t.duration}
          </p>
          <GoderdziDeparture />
          <p>
            {t.overnightSummary}{" "}
            <strong className="text-teal-800">{t.rooms}</strong>
          </p>
        </TripCard>
      )}
      {showGudauri && (
        <TripCard
          layout={layout}
          when={[
            showOutbound && tripDate(gudauri.outbound.date, lang),
            tripDate(gudauri.inbound.date, lang),
          ]
            .filter(Boolean)
            .join(" · ")}
          id="gudauri"
          kind={t.holiday}
          returnOnly={!showOutbound}
        >
          <GudauriDeparture showOutbound={showOutbound} />
        </TripCard>
      )}
    </>
  );
  return (
    <div className="min-h-screen bg-background">
      <LocalizedSeo title={t.metaTitle} description={t.metaDescription} />
      <Header hideOnScroll={false} />
      <main
        data-no-translate
        data-layout={layout}
        className={
          layout
            ? "relative z-10 min-h-[80vh] bg-white px-4 pt-20 pb-12 font-sans text-[#102b43] data-[layout=tabs]:bg-[#edf4f8] sm:px-6 lg:pt-24"
            : "trip-copy font-sans relative z-10 min-h-[80vh] bg-[#f0f6fa] px-3 pb-12 pt-[4.5rem] text-base text-slate-950 [--trip-gap:0.5rem] sm:[--trip-gap:0.75rem] sm:px-6 lg:pt-[calc(4.5rem+var(--trip-gap))] lg:[@media(max-height:800px)]:[--trip-gap:0.5rem]"
        }
      >
        <div
          className={
            layout
              ? "mx-auto max-w-[1192px] max-lg:max-w-2xl"
              : "mx-auto max-w-xl lg:max-w-[1320px]"
          }
        >
          {import.meta.env.DEV &&
          layout &&
          (departures.length || showTour || showGudauri) ? (
            <TripPreviews layout={layout} schedule={schedule}>
              {cards}
            </TripPreviews>
          ) : (
            <>
              <div
                id="transfer"
                className="mt-2 grid scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[36%_1fr]"
              >
                <div className="relative isolate flex min-h-32 flex-col justify-end bg-[#102b43] px-4 pt-4 pb-1 text-white sm:min-h-44 sm:px-6 sm:pb-3 lg:px-8 lg:pb-5">
                  <img
                    {...getResponsiveImageProps(
                      "hero/banner-ski.jpg",
                      "(min-width: 1024px) 480px, 100vw",
                      1280,
                    )}
                    fetchPriority="high"
                    alt=""
                    className="absolute inset-0 -z-20 size-full object-cover object-[80%_40%] lg:object-[76%_center]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-linear-to-t from-[#061a2e] via-[#061a2e]/60 to-[#061a2e]/35 lg:via-[#061a2e]/45 lg:to-transparent"
                  />
                  <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold drop-shadow-md sm:text-base">
                    <Snowflake className="size-4" aria-hidden />
                    {t.season}
                  </p>
                  <h1 className="text-balance text-[clamp(1.6rem,6vw,2.7rem)] font-bold leading-[1.08] lg:text-[clamp(2rem,3.1vw,2.85rem)]">
                    {t.title}
                  </h1>
                  <a
                    href="#schedule"
                    className="mt-1 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline sm:text-base"
                  >
                    <CalendarDays className="size-4" aria-hidden />
                    {t.schedule}
                    <ArrowDown className="size-4" aria-hidden />
                  </a>
                </div>
                <div className="min-w-0 p-3 sm:p-5 lg:px-7">
                  <TransferPlanner
                    key={initialResort}
                    initialResort={initialResort}
                    showGudauri={showGudauri}
                    showOutbound={showOutbound}
                  />
                </div>
              </div>
              <section
                id="schedule"
                aria-labelledby="schedule-title"
                className="mt-7 scroll-mt-20 lg:scroll-mt-24"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 lg:mb-4">
                  <h2
                    id="schedule-title"
                    className="text-[clamp(1.25rem,6.4vw,1.5rem)] font-bold leading-tight text-[#102b43] sm:text-3xl"
                  >
                    {guide.schedule}
                  </h2>
                  <div className="flex w-full flex-wrap items-center justify-between gap-x-2 font-sans text-sm sm:gap-x-5 sm:text-base lg:w-auto">
                    <a className={detailButton} href="#private-transfer">
                      <CarFront
                        className="hidden size-5 min-[390px]:block"
                        aria-hidden
                      />
                      <span className="sm:hidden">{guide.vehicles}</span>
                      <span className="hidden sm:inline">{t.cars.link}</span>
                      <ArrowDown
                        className="hidden size-4 sm:block"
                        aria-hidden
                      />
                    </a>
                    <a className={detailButton} href="/rent/skiRental">
                      {t.tabs.rental}
                      <ArrowUpRight
                        className="hidden size-4 min-[390px]:block"
                        aria-hidden
                      />
                    </a>
                    <a className={detailButton} href="#instructors">
                      <GraduationCap
                        className="hidden size-5 min-[390px]:block"
                        aria-hidden
                      />
                      {t.instructor.link}
                      <ArrowDown
                        className="hidden size-4 sm:block"
                        aria-hidden
                      />
                    </a>
                  </div>
                </div>
                <div>
                  {departures.length > 0 && showGudauri && (
                    <TripNavigation showTour={showTour} />
                  )}
                  <div className="grid gap-4 lg:gap-5">{cards}</div>
                  {!departures.length && !showTour && !showGudauri && (
                    <div className="space-y-4">
                      <p>{t.nextDates}</p>
                      <div className="flex flex-wrap gap-3">
                        <Contact id="goderdzi" />
                        <Contact id="gudauri" />
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:px-5">
            <WeekendPickup />
            <SkiRentalLink />
          </div>
          <PrivateTransfer booking={(id) => <Contact id={id} />} />
          <WinterInstructors />
          <WinterGuideLinks />
        </div>
      </main>
      <Footer />
    </div>
  );
}
