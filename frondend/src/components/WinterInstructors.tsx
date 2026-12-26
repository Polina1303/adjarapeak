import {
  BadgeCheck,
  CalendarDays,
  FileCheck,
  GraduationCap,
  Languages,
  Play,
  ShieldCheck,
  Users,
} from "lucide-react";
import { LessonBooking } from "@/components/LessonBooking";
import { TripGallery } from "@/components/TripGallery";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLanguage } from "@/lib/i18n";
import { formatPrice } from "@/lib/price";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import {
  instructorIds,
  lessonLanguages,
  type InstructorId,
} from "@/lib/winter-lessons";
import { winterLessons } from "@/lib/winter-trips";

const detailIcons = {
  lasha: ShieldCheck,
  jimi: ShieldCheck,
  redi: GraduationCap,
  nika: Users,
  sozar: ShieldCheck,
};

function SkiRunVideo() {
  const { lang } = useLanguage();
  const { instructor: t, close } = WINTER_TRIP_TEXT[lang];
  const poster = "/videos/ski-run.webp";
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white pr-4 text-[15px] font-bold text-[#102b43] shadow-sm hover:border-[#125982] sm:w-auto"
        >
          <span className="relative flex h-14 w-24 shrink-0 items-center pl-2">
            <img
              src={poster}
              loading="lazy"
              alt=""
              className="absolute inset-0 size-full object-cover object-[50%_36%]"
            />
            <span className="relative grid size-8 place-items-center rounded-full bg-ember text-slate-950 group-hover:bg-orange-300">
              <Play className="ml-0.5 size-4 fill-current" aria-hidden />
            </span>
          </span>
          {t.video}
          <span className="ml-auto text-sm font-medium tabular-nums text-slate-600">
            0:30
          </span>
        </button>
      </DialogTrigger>
      <DialogContent
        data-no-translate
        closeLabel={close}
        className="block w-[94vw] max-w-[clamp(19rem,52dvh,32rem)] overflow-hidden rounded-xl border-0 bg-black p-0 text-white [&>button:last-child]:grid [&>button:last-child]:size-10 [&>button:last-child]:place-items-center [&>button:last-child]:rounded-full [&>button:last-child]:bg-slate-950/75 [&>button:last-child]:opacity-100"
      >
        <DialogTitle className="sr-only">{t.videoTitle}</DialogTitle>
        <DialogDescription className="sr-only">
          {t.videoDescription}
        </DialogDescription>
        <video
          className="aspect-9/16 max-h-[94dvh] w-full object-contain"
          src="/videos/ski-run.mp4"
          poster={poster}
          aria-label={t.videoTitle}
          controls
          playsInline
          autoPlay
          muted
        />
      </DialogContent>
    </Dialog>
  );
}

function InstructorPanel({ id }: { id: InstructorId }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang].instructor;
  const languages = lessonLanguages(id, lang);
  return (
    <div className="contents lg:flex lg:flex-col lg:justify-center lg:border-l lg:border-slate-200 lg:bg-slate-50 lg:p-6 xl:p-8">
      <div className="col-span-2 border-y border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 lg:border-0 lg:p-0">
        <h4 className="flex items-center gap-2 text-xl font-bold leading-tight text-[#102b43]">
          <Languages className="size-5 shrink-0 text-orange-600" aria-hidden />
          {t.languagesTitle}
        </h4>
        <ul className="mt-2 divide-y divide-slate-200">
          {languages.map(({ code, name, level, unknown }) => (
            <li
              key={code}
              className="flex flex-wrap items-center justify-between gap-x-2 py-1.5 lg:py-2"
            >
              {name}
              <span
                className={
                  unknown ? "text-sm text-slate-600" : "font-bold text-teal-800"
                }
              >
                {level}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="order-last col-span-2 space-y-3 px-4 pb-4 sm:px-6 sm:pb-6 lg:mt-4 lg:p-0">
        <p className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-sm text-slate-600">
          <span className="whitespace-nowrap">
            <strong className="text-2xl leading-tight text-[#102b43]">
              {formatPrice(winterLessons.hourlyRate)}
            </strong>{" "}
            {t.perHour}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4 shrink-0" aria-hidden />
            {t.daily}
          </span>
        </p>
        <LessonBooking id={id} />
      </div>
    </div>
  );
}

function InstructorDetails({ id }: { id: InstructorId }) {
  const { lang } = useLanguage();
  const copy = WINTER_TRIP_TEXT[lang].instructor;
  if (id === "daniil") {
    const credentials = [
      { Icon: Users, text: copy.privateLessons },
      { Icon: GraduationCap, text: copy.daniil.school },
      { Icon: BadgeCheck, text: copy.daniil.licence },
      { Icon: FileCheck, text: copy.daniil.permit },
    ];
    return (
      <ul className="order-last col-span-2 space-y-3 p-4 sm:p-6 lg:mt-4 lg:p-0">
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
    );
  }
  const t = copy[id];
  const Icon = detailIcons[id];
  return (
    <>
      <dl className="@container col-span-2 mx-4 grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 py-3 sm:mx-6 lg:mx-0 lg:my-4 lg:border-b">
        {t.experience.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col-reverse justify-end gap-1 first:pr-2 last:pl-4 sm:last:pl-6"
          >
            <dt className="text-sm leading-snug text-slate-600">{label}</dt>
            <dd className="text-[clamp(1rem,6cqw,1.5rem)] font-bold leading-tight text-[#125982]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="order-last col-span-2 space-y-3 p-4 sm:p-6 lg:p-0">
        <p>{t.lessons}</p>
        <p className="flex gap-3">
          <Icon
            className="mt-0.5 size-5 shrink-0 text-orange-600"
            aria-hidden
          />
          {t.training}
        </p>
      </div>
    </>
  );
}

function InstructorCard({ id }: { id: InstructorId }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang].instructor[id];
  return (
    <article
      data-scroll-top-clear
      aria-labelledby={id + "-name"}
      className="grid grid-cols-[40%_minmax(0,1fr)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[24%_minmax(0,1fr)_33%]"
    >
      <div className="my-4 ml-4 aspect-4/5 self-center overflow-hidden rounded-xl sm:my-6 sm:ml-6">
        <TripGallery id={id} />
      </div>
      <div className="contents text-[15px] leading-relaxed text-slate-700 lg:block lg:self-center lg:p-6 xl:p-8">
        <header className="self-center p-4 sm:p-6 lg:p-0">
          <h3
            id={id + "-name"}
            className="text-xl font-bold leading-tight text-[#102b43] sm:text-[1.7rem]"
          >
            {t.name}
          </h3>
          <p className="mt-2 leading-snug text-slate-800 sm:text-base">
            {t.intro}
          </p>
        </header>
        <InstructorDetails id={id} />
      </div>
      <InstructorPanel id={id} />
    </article>
  );
}

export function WinterInstructors() {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang].instructor;
  return (
    <section
      id="instructors"
      aria-labelledby="instructors-title"
      className="mt-8 scroll-mt-20"
    >
      <div
        data-scroll-top-clear
        className="mb-4 flex flex-wrap items-center justify-between gap-3"
      >
        <h2
          id="instructors-title"
          className="text-2xl font-bold leading-tight text-[#102b43] sm:text-3xl"
        >
          {t.title}
        </h2>
        <div className="flex w-full flex-wrap items-stretch gap-3 lg:w-auto">
          <SkiRunVideo />
          <LessonBooking />
        </div>
      </div>
      <div className="space-y-5">
        {instructorIds.map((id) => (
          <InstructorCard key={id} id={id} />
        ))}
      </div>
    </section>
  );
}
