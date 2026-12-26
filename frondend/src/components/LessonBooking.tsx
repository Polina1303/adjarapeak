import { useRef, useState, type ComponentProps } from "react";
import {
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  Minus,
  Plus,
  Send,
  UserRoundSearch,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLanguage } from "@/lib/i18n";
import { formatPrice } from "@/lib/price";
import { htmlLang } from "@/lib/winter-locale";
import {
  instructorIds,
  instructorPhotos,
  lessonDraft,
  lessonLanguages,
  teachingProfiles,
  type InstructorId,
  type LessonLanguage,
  type LessonSport,
} from "@/lib/winter-lessons";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import { todayInGeorgia, winterLessons } from "@/lib/winter-trips";

const action =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-ember px-4 py-2 text-center text-base font-bold text-slate-950 hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#125982]";
const input =
  "h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 text-base font-medium text-[#102b43] focus-visible:outline-2 focus-visible:outline-[#125982]";
const label = "flex min-w-0 flex-col gap-1 text-sm font-medium text-slate-600";
const stepper =
  "grid size-11 cursor-pointer place-items-center rounded-lg text-[#125982] enabled:hover:bg-sky-50 disabled:cursor-default disabled:text-slate-300";

function BookingSelect(props: ComponentProps<"select">) {
  return (
    <span className="relative mt-auto">
      <select
        {...props}
        className={`${input} block appearance-none enabled:cursor-pointer enabled:pr-10 disabled:bg-slate-50`}
      />
      {!props.disabled && (
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
        />
      )}
    </span>
  );
}

function Portrait({ id }: { id: InstructorId }) {
  return (
    <img
      src={`/winter-trips/${instructorPhotos[id][0]}.jpg`}
      alt=""
      className="h-14 w-11 shrink-0 rounded-lg object-cover"
    />
  );
}

function BookingPanel({ initial }: { initial?: InstructorId }) {
  const { lang } = useLanguage();
  const { instructor: t, goderdzi } = WINTER_TRIP_TEXT[lang];
  const [id, setId] = useState(initial);
  const [sport, setSport] = useState<LessonSport | "">("");
  const [language, setLanguage] = useState<LessonLanguage | "">(htmlLang[lang]);
  const [date, setDate] = useState("");
  const [hours, setHours] = useState(1);
  const dateField = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const selectInstructor = (next?: InstructorId) => {
    setId(next);
    heading.current?.focus();
  };

  const sports = id ? teachingProfiles[id].sports : [];
  const languages = id ? lessonLanguages(id, lang) : [];
  const selectedSport =
    sports.length === 1
      ? sports[0]
      : sport && sports.includes(sport)
        ? sport
        : "";
  const selectedLanguage = languages.some(({ code }) => code === language)
    ? language
    : "";

  return (
    <>
      <div className="pr-8">
        <DialogTitle
          ref={heading}
          tabIndex={-1}
          className="font-sans text-xl font-bold text-[#102b43] outline-none sm:text-2xl"
        >
          {id ? t.bookingTitle : t.choose}
        </DialogTitle>
        <DialogDescription className="mt-1 text-sm text-slate-600">
          {goderdzi} · {formatPrice(winterLessons.hourlyRate)} {t.perHour} ·{" "}
          {t.daily}
        </DialogDescription>
      </div>
      {!id ? (
        <div className="divide-y divide-slate-200">
          {instructorIds.map((key) => (
            <button
              key={key}
              type="button"
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg py-2.5 text-left hover:bg-sky-50 focus-visible:outline-[#125982] sm:px-2"
              onClick={() => selectInstructor(key)}
            >
              <Portrait id={key} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-[#102b43]">
                  {t[key].name}
                </span>
                <span className="block text-sm leading-snug text-slate-600">
                  {teachingProfiles[key].sports
                    .map((sport) => t.sports[sport])
                    .join(" · ")}
                </span>
                <span className="block text-sm leading-snug text-teal-800">
                  {lessonLanguages(key, lang)
                    .map(({ name }) => name)
                    .join(", ")}
                </span>
              </span>
              <ChevronRight
                className="size-5 shrink-0 text-[#125982]"
                aria-hidden
              />
            </button>
          ))}
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={() => selectInstructor()}
            className="flex w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-slate-100 p-3 text-left hover:bg-sky-100"
          >
            <Portrait id={id} />
            <span className="flex-1">
              <span className="block text-sm text-slate-600">
                {t.instructorLabel}
              </span>
              <strong className="text-[#102b43]">{t[id].name}</strong>
            </span>
            <span className="ml-auto flex items-center text-sm font-bold text-[#125982]">
              {t.change}
              <ChevronRight className="size-4" aria-hidden />
            </span>
          </button>
          <div className="grid min-w-0 gap-3 min-[510px]:grid-cols-2">
            <label className={label}>
              {t.sport}
              <BookingSelect
                value={selectedSport}
                disabled={sports.length === 1}
                onChange={(event) =>
                  setSport(event.target.value as LessonSport | "")
                }
              >
                {sports.length > 1 && <option value="">{t.discuss}</option>}
                {sports.map((key) => (
                  <option key={key} value={key}>
                    {t.sports[key]}
                  </option>
                ))}
              </BookingSelect>
            </label>
            <label className={label}>
              {t.language}
              <BookingSelect
                value={selectedLanguage}
                onChange={(event) =>
                  setLanguage(event.target.value as LessonLanguage | "")
                }
              >
                <option value="">{t.discuss}</option>
                {languages.map(({ code, name }) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </BookingSelect>
            </label>
            <label className={label}>
              {t.date}
              <input
                ref={dateField}
                className={input + " appearance-none"}
                type="date"
                min={todayInGeorgia()}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
            <div className={label} role="group" aria-label={t.hours}>
              {t.hours}
              <div className="flex h-11 items-center justify-between rounded-lg border border-slate-300">
                <button
                  className={stepper}
                  type="button"
                  disabled={hours <= 1}
                  aria-label={t.less}
                  onClick={() => setHours(hours - 1)}
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <output className="text-base font-bold text-[#102b43]">
                  {hours}
                </output>
                <button
                  className={stepper}
                  type="button"
                  aria-label={t.more}
                  onClick={() => setHours(hours + 1)}
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>
          <div
            className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3 font-bold"
            aria-live="polite"
          >
            {t.total}
            <span className="text-2xl tabular-nums">
              {formatPrice(hours * winterLessons.hourlyRate)}
            </span>
          </div>
          <div>
            <a
              href={lessonDraft(
                lang,
                id,
                selectedSport,
                selectedLanguage,
                date,
                hours,
              )}
              onClick={(event) => {
                const field = dateField.current;
                if (!field) return;
                field.min = todayInGeorgia();
                if (!field.reportValidity()) event.preventDefault();
              }}
              target="_blank"
              rel="noopener noreferrer"
              className={action + " w-full"}
            >
              <Send className="size-4 shrink-0" aria-hidden />
              {t.send}
            </a>
            <p className="mt-2 text-sm leading-snug text-slate-600">{t.hint}</p>
          </div>
        </>
      )}
    </>
  );
}

export function LessonBooking({ id }: { id?: InstructorId }) {
  const { lang } = useLanguage();
  const { instructor: t, close } = WINTER_TRIP_TEXT[lang];
  const Icon = id ? CalendarCheck : UserRoundSearch;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={action + (id ? " w-full" : " w-full sm:w-auto")}
        >
          <Icon className="size-5 shrink-0" aria-hidden />
          {id ? t.book : t.choose}
          {id && <span className="sr-only"> — {t[id].name}</span>}
        </button>
      </DialogTrigger>
      <DialogContent
        data-no-translate
        closeLabel={close}
        className="max-h-[92dvh] w-[94vw] max-w-lg grid-cols-[minmax(0,1fr)] overflow-y-auto overscroll-contain rounded-2xl border-0 bg-white p-4 font-sans text-[#102b43] sm:p-6 [&>button:last-child]:top-2 [&>button:last-child]:right-2 [&>button:last-child]:grid [&>button:last-child]:size-10 [&>button:last-child]:place-items-center"
      >
        <BookingPanel initial={id} />
      </DialogContent>
    </Dialog>
  );
}
