import { useState } from "react";
import {
  ArrowUpRight,
  BusFront,
  CarFront,
  ChevronDown,
  Send,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { formatPrice } from "@/lib/price";
import { guideText, resortGuides, winterPath } from "@/lib/winter-pages";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import {
  privateTransfers,
  resorts,
  telegramDraft,
  transferQuotes,
  tripLengths,
  trips,
  type Resort,
} from "@/lib/winter-trips";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="relative flex min-w-0 flex-col gap-1 text-sm font-medium text-slate-600">
      {label}
      {children}
      <ChevronDown
        className="pointer-events-none absolute right-2 bottom-3.5 size-4"
        aria-hidden
      />
    </label>
  );
}

const inputStyle =
  "mt-auto h-11 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white pr-7 pl-2 text-base font-semibold text-[#102b43] hover:border-[#125982] focus-visible:outline-2 focus-visible:outline-[#125982] sm:pl-3";

export function TransferPlanner({
  initialResort = "goderdzi",
  fixedGoderdzi = false,
  showGudauri,
  showOutbound,
}: {
  initialResort?: Resort;
  fixedGoderdzi?: boolean;
  showGudauri?: boolean;
  showOutbound?: boolean;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const copy = guideText[lang];
  const [resort, setResort] = useState<Resort>(initialResort);
  const [adults, setAdults] = useState(1);
  const [days, setDays] = useState<1 | 2 | 3>(tripLengths(initialResort)[0]);
  const quotes = transferQuotes(resort, days, adults);
  return (
    <section
      aria-label={copy.compare}
      className="@container min-w-0 font-sans text-[#102b43] [overflow-wrap:anywhere]"
    >
      <div
        className={
          fixedGoderdzi
            ? "grid grid-cols-2 gap-3"
            : "grid grid-cols-[1.35fr_1fr_1.1fr] gap-2 max-[375px]:grid-cols-2 [html:lang(ka)_&]:max-[480px]:grid-cols-2 sm:gap-4"
        }
      >
        {!fixedGoderdzi && (
          <div className="max-[375px]:col-span-2 [html:lang(ka)_&]:max-[480px]:col-span-2">
            <Field label={t.cars.resort}>
              <select
                className={inputStyle}
                value={resort}
                onChange={(event) => {
                  const next = event.target.value as Resort;
                  setResort(next);
                  setDays(tripLengths(next)[0]);
                }}
              >
                {resorts.map((id) => (
                  <option value={id} key={id}>
                    {t[id]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}
        <Field label={copy.adults}>
          <select
            className={inputStyle}
            value={adults}
            onChange={(event) => setAdults(Number(event.target.value))}
          >
            {Array.from({ length: privateTransfers.delica.adults }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </Field>
        <Field label={copy.duration}>
          <select
            className={inputStyle}
            value={days}
            onChange={(event) =>
              setDays(Number(event.target.value) as 1 | 2 | 3)
            }
          >
            {tripLengths(resort).map((count) => (
              <option value={count} key={count}>
                {t.cars.days[count]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <h2 className="mt-4 mb-1 font-sans text-base font-bold">{copy.total}</h2>
      <ul
        aria-live="polite"
        aria-atomic="true"
        className="divide-y divide-slate-200 border-y border-slate-200"
      >
        {quotes.map(({ id, total }) => {
          const group = id === "group";
          const Icon = group ? BusFront : CarFront;
          const name = group ? copy.groupRide : privateTransfers[id].name;
          const contact = group
            ? trips.goderdzi.contact
            : privateTransfers[id].contact;
          const href = telegramDraft(
            contact,
            group ? copy.message : copy.privateMessage,
            [
              t[resort],
              name,
              t.cars.days[days],
              copy.adults + " — " + adults,
            ].join(" · "),
          );
          return (
            <li
              key={id}
              className="flex min-h-14 items-center gap-2 py-1 sm:gap-4"
            >
              <Icon
                className="hidden size-5 shrink-0 text-[#125982] @md:block"
                aria-hidden
              />
              <a
                href={winterPath(
                  lang,
                  group ? "goderdzi-transfer" : resortGuides[resort],
                )}
                className="min-w-0 flex-1 py-1 text-[15px] leading-tight font-semibold text-[#125982] underline-offset-4 hover:underline sm:text-base"
              >
                {name} <ArrowUpRight className="inline size-3.5" aria-hidden />
                <span className="block text-[13px] font-normal text-slate-600">
                  {group
                    ? formatPrice(total / adults) + " × " + adults
                    : copy.privateRide}
                </span>
              </a>
              <strong className="shrink-0 text-lg whitespace-nowrap tabular-nums sm:text-xl">
                {formatPrice(total)}
              </strong>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={copy.ask + " · Telegram"}
                aria-label={[copy.ask, name, "Telegram"].join(" · ")}
                className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-ember px-2 text-sm font-bold text-slate-950 hover:bg-orange-300 sm:px-4"
              >
                <Send aria-hidden className="hidden size-4 @md:block" />
                <span className="text-[13px] @md:hidden">Telegram</span>
                <span className="hidden @md:inline">{copy.ask}</span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-slate-600">{copy.terms}</p>
      {resort === "gudauri" && showGudauri && (
        <a
          href="#gudauri"
          className="mt-2 inline-flex items-center gap-2 font-semibold text-[#125982] hover:underline"
        >
          {showOutbound ? t.gudauriTitle : t.inbound} · {t.schedule}
          <ChevronDown aria-hidden className="size-4" />
        </a>
      )}
    </section>
  );
}
