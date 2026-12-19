import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  CarFront,
  ChevronRight,
  GraduationCap,
  Snowflake,
} from "lucide-react";
import { TripGallery } from "@/components/TripGallery";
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
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import { trips, type TripId, type winterSchedule } from "@/lib/winter-trips";

export type Layout = "list" | "cards" | "tabs";

function Skier({ wide = false }: { wide?: boolean }) {
  return (
    <img
      {...getResponsiveImageProps(
        "hero/banner-ski.jpg",
        wide ? "100vw" : "(min-width: 1024px) 560px, 100vw",
        wide ? 1280 : 640,
      )}
      className="size-full object-cover object-[66%_42%]"
      alt=""
    />
  );
}

function SectionLinks() {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const linkStyle =
    "flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#184e6c] hover:underline sm:gap-2 sm:text-base";
  return (
    <nav className="flex flex-wrap items-center gap-x-3 max-sm:justify-between sm:gap-x-6">
      <a href="#private-transfer" className={linkStyle}>
        <CarFront className="hidden size-5 min-[370px]:block" aria-hidden />
        {t.cars.link}
        <ArrowDown className="hidden size-4 sm:block" aria-hidden />
      </a>
      <a href="#instructors" className={linkStyle}>
        <GraduationCap
          className="hidden size-5 min-[370px]:block"
          aria-hidden
        />
        {t.instructor.link}
        <ArrowDown className="hidden size-4 sm:block" aria-hidden />
      </a>
    </nav>
  );
}

export function TripPreviews({
  layout,
  schedule,
  children,
}: {
  layout: Layout;
  schedule: ReturnType<typeof winterSchedule>;
  children: ReactNode;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const available = (["goderdzi", "forestvilla", "gudauri"] as const).filter(
    (id) =>
      id === "goderdzi"
        ? schedule.departures.length
        : id === "forestvilla"
          ? schedule.showTour
          : schedule.showGudauri,
  );
  const season = (
    <span className="inline-flex items-center gap-2 text-sm font-semibold sm:text-base">
      <Snowflake className="size-5" aria-hidden />
      {t.season}
    </span>
  );

  if (layout === "list") {
    return (
      <>
        <div className="relative isolate flex min-h-40 flex-col items-start justify-center overflow-hidden rounded-2xl bg-slate-900 p-5 text-white sm:min-h-52 sm:px-10 lg:min-h-60">
          <div className="absolute inset-0 -z-10">
            <Skier wide />
          </div>
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#051d33]/85 via-[#102e48]/40 to-transparent sm:via-[#102e48]/20" />
          {season}
          <h1
            className={`mt-2 font-sans font-bold tracking-[-0.035em] text-balance ${lang === "GE" ? "max-w-[78%] text-[clamp(1.35rem,4vw,2.8rem)] leading-tight sm:max-w-[60%]" : "max-w-[56%] text-[clamp(1.75rem,4.5vw,3.75rem)] leading-[1.06] sm:max-w-[50%]"}`}
          >
            {t.title}
          </h1>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 border-b border-slate-200 md:mt-5 md:pb-2">
          <h2 className="hidden font-sans text-[1.7rem] font-bold lg:block">
            {t.schedule}
          </h2>
          <div className="max-lg:w-full">
            <SectionLinks />
          </div>
        </div>
        <div className="divide-y divide-slate-200">{children}</div>
      </>
    );
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 sm:mt-3 sm:mb-6">
        <div>
          <div className="text-[#236186]">{season}</div>
          <h1 className="mt-1 font-sans text-[clamp(1.65rem,4vw,3rem)] leading-[1.1] font-bold tracking-[-0.035em]">
            {t.title}
          </h1>
        </div>
        <div className="max-sm:w-full">
          <SectionLinks />
        </div>
      </div>
      {layout === "cards" ? (
        <div
          className={
            available.length === 3
              ? "grid gap-5 lg:grid-cols-3"
              : "grid gap-5 lg:grid-cols-2"
          }
        >
          {children}
        </div>
      ) : (
        <Tabs defaultValue={available[0]}>
          <TabsList
            aria-label={t.schedule}
            className="flex h-auto w-full gap-1 rounded-none border-b border-slate-300 bg-transparent p-0 lg:gap-10"
          >
            {available.map((id) => (
              <TabsTrigger
                key={id}
                value={id}
                className="flex min-w-0 flex-1 cursor-pointer flex-col gap-x-2 rounded-none border-b-[3px] border-transparent px-0 pt-1 pb-3 leading-snug whitespace-normal text-slate-600 data-[state=active]:border-ember data-[state=active]:bg-transparent data-[state=active]:text-[#102b43] data-[state=active]:shadow-none lg:flex-none lg:flex-row lg:items-baseline lg:text-lg"
              >
                <strong className="min-[375px]:text-base lg:text-xl">
                  {id === "gudauri" ? t.gudauri : t.goderdzi}
                </strong>
                <span className="max-[375px]:text-xs">
                  {id === "forestvilla" ? t.tour : t.transfer}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          {children}
        </Tabs>
      )}
    </>
  );
}

function PreviewImage({ id }: { id: TripId }) {
  if (id === "gudauri")
    return (
      <img
        alt=""
        {...getResponsiveImageProps(
          "snow.webp",
          "(min-width: 1024px) 432px, 100vw",
        )}
        className="size-full object-cover object-[50%_40%] transition-transform motion-safe:group-hover:scale-[1.04]"
      />
    );
  return (
    <img
      src={
        id === "forestvilla"
          ? "/winter-trips/forestvilla.jpg"
          : "/winter-trips/slopes-group.jpg"
      }
      alt=""
      className="size-full object-cover object-[50%_75%] transition-transform motion-safe:group-hover:scale-[1.04]"
    />
  );
}

export function PreviewCard({
  id,
  layout,
  when,
  kind,
  children,
}: {
  id: TripId;
  layout: Layout;
  when: string;
  kind: string;
  children: ReactNode;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const resort = id === "gudauri" ? t.gudauri : t.goderdzi;
  const tour = id === "forestvilla";
  const price = tour ? trips.forestvilla.fares.two : trips[id].fares.oneWay;
  const unit = tour ? t.fares.two : t.fares.oneWay;
  const title = tour
    ? t.tourTitle
    : id === "goderdzi"
      ? t.transferTitle
      : t.gudauriTitle;
  const photo = id === "gudauri" ? <Skier /> : <TripGallery id={id} />;

  if (layout === "tabs") {
    return (
      <TabsContent
        value={id}
        className="mt-4 grid overflow-hidden rounded-2xl bg-white shadow-sm lg:mt-6 lg:grid-cols-[46%_1fr]"
      >
        <div className="relative h-36 sm:h-56 lg:h-auto">
          <div className="absolute inset-0">{photo}</div>
        </div>
        <div className="min-w-0 p-4 sm:p-7 lg:px-10">
          <h2 className="mb-4 font-sans text-2xl leading-tight font-bold sm:text-3xl">
            {title}
          </h2>
          {children}
        </div>
      </TabsContent>
    );
  }

  const dates = (
    <span className="flex items-start gap-2 leading-snug text-slate-700">
      <CalendarDays
        className="mt-0.5 size-[18px] shrink-0 text-[#37698a]"
        aria-hidden
      />
      {when}
    </span>
  );
  const amount = (
    <span className="shrink-0">
      <strong className="block text-2xl leading-tight tracking-tight tabular-nums">
        {formatPrice(price)}
      </strong>
      <span className="block text-sm text-slate-600">{unit}</span>
    </span>
  );
  return (
    <Dialog>
      {layout === "list" ? (
        <DialogTrigger className="group grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 py-4 text-left transition-colors hover:bg-slate-50 sm:grid-cols-[7rem_1fr_auto_3rem] sm:gap-x-5 lg:grid-cols-[9rem_1fr_1.35fr_9rem_3rem] lg:gap-x-8">
          <span className="hidden h-24 overflow-hidden rounded-xl sm:row-span-2 sm:block lg:row-span-1">
            <PreviewImage id={id} />
          </span>
          <span>
            <strong className="block text-xl leading-tight tracking-tight sm:text-2xl">
              {resort}
            </strong>
            <span className="mt-1 block text-[15px] leading-snug text-slate-600 sm:text-base">
              {kind}
            </span>
          </span>
          <span className="col-span-2 mt-1 flex items-center justify-between gap-2 text-[15px] sm:col-span-1 sm:col-start-2 lg:col-start-3 lg:mt-0 lg:text-base">
            {dates}
            <ChevronRight
              className="size-5 shrink-0 text-orange-600 sm:hidden"
              aria-hidden
            />
          </span>
          <span className="col-start-2 row-start-1 text-right sm:col-start-3 sm:row-span-2 sm:row-start-1 lg:col-start-4 lg:row-span-1">
            {amount}
          </span>
          <span className="hidden size-11 items-center justify-center rounded-full bg-[#fff1e2] text-[#bd5000] transition-colors group-hover:bg-ember group-hover:text-slate-950 sm:col-start-4 sm:row-span-2 sm:row-start-1 sm:flex lg:col-start-5 lg:row-span-1">
            <ArrowRight className="size-5" aria-hidden />
          </span>
        </DialogTrigger>
      ) : (
        <DialogTrigger className="group flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-shadow hover:shadow-lg">
          <span className="block h-44 w-full overflow-hidden sm:h-60 lg:h-[clamp(13rem,19vw,17rem)]">
            <PreviewImage id={id} />
          </span>
          <span className="flex w-full flex-1 flex-col p-5 sm:p-6">
            <strong className="text-[1.85rem] leading-tight tracking-tight">
              {resort}
            </strong>
            <span className="mt-1 block text-lg font-medium text-slate-700">
              {kind}
            </span>
            <span className="mt-4 mb-6">{dates}</span>
            <span className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              {amount}
              <span className="flex min-h-11 items-center gap-2 rounded-xl bg-[#102b43] px-4 text-base font-semibold text-white transition-colors group-hover:bg-[#205376]">
                {{ RU: "Подробнее", EN: "Details", GE: "დეტალები" }[lang]}
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </span>
          </span>
        </DialogTrigger>
      )}
      <DialogContent
        data-no-translate
        closeLabel={t.close}
        className="block max-h-[90dvh] w-[94vw] max-w-xl overflow-y-auto rounded-2xl border-0 p-4 font-sans text-[#102b43] sm:p-6 [&>button:last-child]:size-9"
      >
        <DialogTitle className="pr-10 font-sans text-2xl leading-tight">
          {title}
        </DialogTitle>
        <DialogDescription className="sr-only">{t.schedule}</DialogDescription>
        <div className="my-4 h-40 overflow-hidden rounded-xl sm:h-52">
          {photo}
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
