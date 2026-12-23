import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  BadgeCheck,
  BedDouble,
  BusFront,
  CalendarDays,
  CarFront,
  Check,
  ChevronRight,
  Clock,
  FileCheck,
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
import { WinterGuideLinks } from "@/components/WinterGuideLinks";
import { guideText } from "@/lib/winter-pages";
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
  snowboardLessons,
  transferDates,
  tripDate,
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
  lessons: snowboardLessons,
  ...privateTransfers,
};

function Contact({ id }: { id: keyof typeof bookingOptions }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const { contact } = bookingOptions[id];
  const labels = {
    goderdzi: t.contactDenis,
    forestvilla: t.contactDenis,
    gudauri: t.contactStas,
    jeep: t.contactDenis,
    delica: t.contactDenis,
    lessons: t.instructor.booking,
  };
  return (
    <a
      href={`https://t.me/${contact}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-12 flex-wrap items-center justify-center gap-x-2 rounded-xl bg-ember px-2 py-2 font-bold text-slate-950 transition-colors hover:bg-orange-300"
    >
      <span className="inline-flex items-center gap-2">
        <Send className="size-4" aria-hidden />
        {labels[id]}
      </span>
      <span className="text-sm font-normal">@{contact}</span>
    </a>
  );
}

function Prices({ id, returnOnly }: { id: TripId; returnOnly?: boolean }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <div
      data-scroll-top-clear
      className="border-t border-slate-200 bg-slate-50/80 px-4 pt-(--trip-gap) xl:px-5"
    >
      <h3 className="mb-1.5 font-display text-lg font-bold text-[#102b43]">
        {id === "forestvilla" ? t.tourPrice : t.perPerson}
      </h3>
      <dl className="space-y-[calc(var(--trip-gap)/2)]">
        {Object.entries(trips[id].fares).map(([key, amount]) =>
          returnOnly && key === "roundTrip" ? null : (
            <div
              key={key}
              className="flex items-baseline justify-between gap-3"
            >
              <dt className="text-slate-700">{t.fares[key as Fare]}</dt>
              <dd className="shrink-0 text-xl leading-tight font-bold tabular-nums">
                {formatPrice(amount)}
              </dd>
            </div>
          ),
        )}
        {id === "forestvilla" && (
          <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-slate-300 pt-1 text-slate-700">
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
  action: ReactNode;
  returnOnly?: boolean;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const tour = id === "forestvilla";
  if (import.meta.env.DEV && layout) {
    return (
      <PreviewCard id={id} layout={layout} when={when} kind={kind}>
        <div className="space-y-2 text-base text-slate-700">{children}</div>
        {action}
        <div className="my-4 rounded-xl bg-slate-50 pb-4 [--trip-gap:0.875rem] [&_h3]:font-sans">
          <Prices id={id} returnOnly={returnOnly} />
        </div>
        <Contact id={id} />
      </PreviewCard>
    );
  }
  const Icon = tour ? BedDouble : BusFront;
  const price = tour ? trips.forestvilla.fares.two : trips[id].fares.oneWay;
  return (
    <article
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid min-w-0 scroll-mt-32 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:row-span-5 lg:scroll-mt-20 lg:grid-rows-subgrid"
    >
      <div className="relative isolate h-[clamp(7.5rem,34vw,13rem)] bg-slate-800 lg:h-[clamp(7.5rem,min(14vw,20vh,calc(100vh-37rem)),12rem)]">
        {id === "gudauri" ? (
          <img
            src="/winter-trips/slopes-group.jpg"
            alt={t.groupAlt}
            className="size-full object-cover object-[50%_68%]"
          />
        ) : (
          <TripGallery id={id} />
        )}
        <h2
          id={`${id}-title`}
          className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-[#051629]/95 via-[#051629]/55 to-transparent px-4 pt-9 pb-3 font-display text-[1.85rem] font-bold leading-none text-white xl:px-5"
        >
          {id === "gudauri" ? t.gudauri : t.goderdzi}
          <span className="sr-only"> · {kind}</span>
        </h2>
      </div>
      <div className="px-4 pt-(--trip-gap) xl:px-5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-base min-[360px]:text-lg leading-tight font-bold text-[#102b43]">
            <Icon className="size-5 shrink-0 text-orange-600" aria-hidden />
            {kind}
          </p>
          <p className="shrink-0 text-right">
            <strong className="block text-2xl leading-none text-[#102b43]">
              {formatPrice(price)}
            </strong>
            <span className="block text-[13px] leading-snug text-slate-600 min-[375px]:text-sm">
              {tour ? t.fares.two : t.fares.oneWay}
            </span>
          </p>
        </div>
        <div className="mt-(--trip-gap) space-y-[calc(var(--trip-gap)/2)] text-base leading-snug text-slate-700">
          {children}
        </div>
      </div>
      <div className="px-4 xl:px-5">{action}</div>
      <Prices id={id} returnOnly={returnOnly} />
      <div
        data-scroll-top-clear
        className="bg-slate-50/80 px-4 pt-(--trip-gap) pb-3 xl:px-5"
      >
        <Contact id={id} />
      </div>
    </article>
  );
}

function GoderdziDeparture() {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const { meetingTime, departureTime } = trips.goderdzi;
  return (
    <div>
      <p className="flex items-start gap-2 text-slate-800 max-[360px]:text-[15px]">
        <Clock className="mt-0.5 size-4 shrink-0 text-[#285676]" aria-hidden />
        <span>
          <span className="whitespace-nowrap">
            {t.meetAt}{" "}
            <time className="font-bold" dateTime={meetingTime}>
              {meetingTime}
            </time>
          </span>
          {" · "}
          <span className="whitespace-nowrap">
            {t.departAt}{" "}
            <time className="font-bold" dateTime={departureTime}>
              {departureTime}
            </time>
          </span>
        </span>
      </p>
      <a
        href={storeMap}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-9 w-fit items-center gap-2 text-[#125982] underline decoration-sky-800/35 underline-offset-4 hover:decoration-current"
      >
        <MapPin className="size-4 shrink-0" aria-hidden />
        {t.meetingPoint}
        <ArrowUpRight className="size-4 shrink-0" aria-hidden />
      </a>
    </div>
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
          <Contact id={id} />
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

function GoderdziInstructor({ lessons }: Pick<Schedule, "lessons">) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang].instructor;
  const credentials = [
    { Icon: GraduationCap, text: t.school },
    { Icon: BadgeCheck, text: t.licence },
    { Icon: FileCheck, text: t.permit },
  ];
  return (
    <section
      id="instructors"
      aria-labelledby="instructors-title"
      className="mt-8 scroll-mt-20"
    >
      <h2
        id="instructors-title"
        className="mb-3 text-2xl font-bold leading-tight text-[#102b43] sm:text-3xl"
      >
        {t.title}
      </h2>
      <article className="grid grid-cols-[34%_1fr] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[24%_1fr_34%] lg:grid-rows-[auto_1fr]">
        <div className="relative min-h-40 sm:min-h-56 lg:row-span-2">
          <img
            src="/winter-trips/daniil-kolesnikov.jpg"
            width={720}
            height={1280}
            loading="lazy"
            alt={t.name}
            className="absolute inset-0 size-full object-cover object-[50%_20%]"
          />
        </div>
        <div className="self-center p-4 sm:p-6 lg:pb-0 xl:p-8 xl:pb-0">
          <h3 className="text-xl font-bold leading-tight text-[#102b43] sm:text-[1.7rem]">
            {t.name}
          </h3>
          <p className="mt-2 text-[15px] leading-snug text-slate-800 sm:text-base">
            {t.intro}
          </p>
        </div>
        <ul
          data-scroll-top-clear
          className="col-span-2 space-y-3 border-slate-200 p-4 text-[15px] leading-relaxed text-slate-700 max-lg:order-last max-lg:border-t sm:p-6 lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:pt-4 xl:px-8 xl:pb-8"
        >
          {credentials.map(({ Icon, text }) => (
            <li key={text} className="flex gap-3">
              <Icon
                className="mt-0.5 size-5 shrink-0 text-orange-600"
                aria-hidden
              />
              {text}
            </li>
          ))}
        </ul>
        <div
          data-scroll-top-clear
          className="col-span-2 flex flex-col border-t border-slate-200 bg-slate-50 p-4 sm:p-6 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:border-t-0 lg:border-l xl:p-8"
        >
          <h4 className="text-xl font-bold leading-tight text-[#102b43]">
            {t.lessons}
          </h4>
          <p className="mt-1 text-slate-700">{t.audience}</p>
          {lessons.length ? (
            <>
              <h5 className="mt-5 flex items-center gap-2 font-bold text-[#285676]">
                <CalendarDays className="size-5" aria-hidden />
                {t.dates}
              </h5>
              <dl className="mt-2 divide-y divide-slate-200 border-y border-slate-200">
                {lessons.map(({ date, available }) => (
                  <div
                    key={date}
                    className="flex flex-wrap items-baseline justify-between gap-x-2 py-2"
                  >
                    <dt>
                      <time dateTime={date}>
                        {tripDate(date, lang)}, {weekday(date, lang)}
                      </time>
                    </dt>
                    {available ? (
                      <dd className="font-bold tabular-nums text-teal-800">
                        {available.start}–{available.end}
                      </dd>
                    ) : (
                      <dd className="text-slate-600">{t.booked}</dd>
                    )}
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="my-5 text-slate-700">{t.nextDates}</p>
          )}
          <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 py-3 font-bold">
            {t.perHour}
            <span className="text-2xl">
              {formatPrice(snowboardLessons.hourlyRate)}
            </span>
          </p>
          <Contact id="lessons" />
        </div>
      </article>
    </section>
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
            className="flex min-h-12 flex-1 flex-col justify-center rounded-lg text-sm font-bold leading-tight text-[#125982] aria-[current=location]:bg-[#102b43] aria-[current=location]:text-white min-[375px]:text-base"
          >
            {id === "gudauri" ? t.gudauri : t.goderdzi}
            <span className="mt-0.5 text-[13px] font-normal min-[375px]:text-sm">
              {id === "forestvilla" ? t.tour : t.transfer}
            </span>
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
          <p className={dateStyle}>
            {dates.regular.split(" ").map((part, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span className="whitespace-nowrap">{part}</span>
              </Fragment>
            ))}
          </p>
          {dates.onRequest && (
            <p className="text-[15px] leading-snug text-orange-900">
              {dates.onRequest} — {t.requestDates}
            </p>
          )}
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
          action={
            showOutbound && (
              <a
                href={storeMap}
                target="_blank"
                rel="noopener noreferrer"
                className={detailButton}
              >
                <MapPin className="size-4 shrink-0" aria-hidden />
                {t.map}
                <ArrowUpRight className="size-4 shrink-0" aria-hidden />
              </a>
            )
          }
        >
          {(["outbound", "inbound"] as const).map((direction) => {
            if (direction === "outbound" && !showOutbound) return null;
            const { date, time } = gudauri[direction];
            return (
              <div key={direction}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <time
                    className={dateStyle}
                    dateTime={`${date}T${time}:00+04:00`}
                  >
                    {tripDate(date, lang)}, {time}
                  </time>
                  <span className="font-semibold text-slate-950">
                    {t[direction]}
                  </span>
                </div>
                <p>{direction === "outbound" ? t.meeting : t.flexible}</p>
              </div>
            );
          })}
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
                  />
                </div>
              </div>
              <div
                id="schedule"
                className="mt-6 mb-2 flex scroll-mt-20 flex-wrap items-center justify-between gap-x-4"
              >
                <h2 className="text-2xl font-bold leading-tight text-[#102b43] sm:text-3xl">
                  {guide.schedule}
                </h2>
                <div className="flex w-full flex-wrap items-center justify-between gap-x-2 font-sans text-sm sm:gap-x-5 sm:text-base lg:w-auto">
                  <a className={detailButton} href="#private-transfer">
                    <CarFront
                      className="hidden size-5 min-[390px]:block"
                      aria-hidden
                    />
                    {guide.vehicles}
                    <ArrowDown className="hidden size-4 sm:block" aria-hidden />
                  </a>
                  <a className={detailButton} href="/rent/skiRental">
                    {t.tabs.rental}
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                  <a className={detailButton} href="#instructors">
                    <GraduationCap
                      className="hidden size-5 min-[390px]:block"
                      aria-hidden
                    />
                    {t.instructor.link}
                    <ArrowDown className="hidden size-4 sm:block" aria-hidden />
                  </a>
                </div>
              </div>
              <div>
                {departures.length > 0 && showGudauri && (
                  <TripNavigation showTour={showTour} />
                )}
                <div
                  className={`grid gap-y-5 lg:gap-x-5 lg:gap-y-0 ${showTour ? "lg:grid-cols-3" : "lg:grid-cols-2 lg:mx-auto lg:max-w-4xl"}`}
                >
                  {cards}
                </div>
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
            </>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:px-5">
            <WeekendPickup />
            <SkiRentalLink />
          </div>
          <PrivateTransfer booking={(id) => <Contact id={id} />} />
          <GoderdziInstructor lessons={schedule.lessons} />
          <WinterGuideLinks />
        </div>
      </main>
      <Footer />
    </div>
  );
}
