import { CalendarDays, Send } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { formatPrice } from "@/lib/price";
import { guideText } from "@/lib/winter-pages";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import {
  privateFare,
  privateTransfers,
  telegramDraft,
  transferDates,
  tripDate,
  tripLengths,
  trips,
  vehicles,
  type Resort,
  type winterSchedule,
} from "@/lib/winter-trips";

type Schedule = ReturnType<typeof winterSchedule>;

function Booking({
  resort,
  shared,
  returnOnly,
}: {
  resort: Resort;
  shared?: boolean;
  returnOnly?: boolean;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const copy = guideText[lang];
  const contact =
    shared && resort === "gudauri"
      ? trips.gudauri.contact
      : shared
        ? trips.goderdzi.contact
        : privateTransfers.jeep.contact;
  return (
    <a
      className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ember px-3 py-2 text-center text-base font-bold text-slate-950 hover:bg-orange-300"
      href={telegramDraft(
        contact,
        shared ? copy.message : copy.privateMessage,
        returnOnly ? t.inbound : t[resort],
      )}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Send className="size-4 shrink-0" aria-hidden />
      {shared && resort === "gudauri" ? t.contactStas : t.contactDenis} ·
      Telegram
    </a>
  );
}

export function PrivateFares({ resort }: { resort: Resort }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <section>
      <h2 className="text-xl font-bold">{t.cars.price}</h2>
      {vehicles.map((id) => (
        <div key={id} className="mt-4 border-t border-slate-200 pt-4">
          <h3 className="font-sans text-lg font-bold">
            {privateTransfers[id].name}
          </h3>
          <p className="mb-2 text-sm font-medium text-[#125982]">
            {t[id].capacity}
          </p>
          <dl>
            {tripLengths(resort).map((days) => {
              const price = privateFare(id, resort, days);
              return (
                price !== null && (
                  <div
                    className="flex items-baseline justify-between py-1"
                    key={days}
                  >
                    <dt>{t.cars.days[days]}</dt>
                    <dd className="text-xl font-bold tabular-nums">
                      {formatPrice(price)}
                    </dd>
                  </div>
                )
              );
            })}
          </dl>
          <p className="mt-2 text-sm text-slate-600">{t[id].pickup}</p>
        </div>
      ))}
      <Booking resort={resort} />
    </section>
  );
}

export function GroupFares({
  resort,
  schedule,
}: {
  resort: "goderdzi" | "gudauri";
  schedule: Schedule;
}) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const { regular, onRequest } = transferDates(schedule.departures, lang);
  const isGudauri = resort === "gudauri";
  const show = isGudauri
    ? schedule.showGudauri
    : schedule.departures.length > 0;
  const { meetingTime, departureTime } = trips.goderdzi;
  const { fares } = trips[resort];
  return (
    <section>
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <CalendarDays className="size-5 shrink-0 text-orange-600" aria-hidden />
        {t.group}
      </h2>
      <div className="mt-3 space-y-2">
        {!show ? (
          <p>{guideText[lang].otherDates}</p>
        ) : isGudauri ? (
          <>
            {(["outbound", "inbound"] as const).map((direction) => {
              if (direction === "outbound" && !schedule.showOutbound)
                return null;
              const { date, time } = trips.gudauri[direction];
              return (
                <p key={direction}>
                  {t[direction]}
                  <br />
                  <time className="font-bold" dateTime={date}>
                    {tripDate(date, lang)} · {time}
                  </time>
                </p>
              );
            })}
            <p className="text-sm text-slate-600">{t.flexible}</p>
          </>
        ) : (
          <>
            {regular && <p className="text-lg font-semibold">{regular}</p>}
            {onRequest && (
              <p className="text-orange-900">
                {onRequest} — {t.requestDates}
              </p>
            )}
            <p>
              {t.meetAt} <strong>{meetingTime}</strong> · {t.departAt}{" "}
              <strong>{departureTime}</strong>
            </p>
            <p className="text-sm text-slate-600">
              {t.meetingPoint}. {t.regularity}
            </p>
          </>
        )}
      </div>
      {(!isGudauri || show) && (
        <div className="mt-4 border-t border-slate-200 pt-3">
          <h3 className="font-sans font-bold">{t.perPerson}</h3>
          <dl className="mt-2 space-y-2">
            {Object.entries(fares).map(([name, value]) => {
              if (name === "roundTrip" && !schedule.showOutbound) return null;
              return (
                <div
                  className="flex items-baseline justify-between gap-3"
                  key={name}
                >
                  <dt>{t.fares[name as keyof typeof t.fares]}</dt>
                  <dd className="shrink-0 text-lg font-bold tabular-nums">
                    {formatPrice(value)}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      )}
      <Booking
        resort={resort}
        shared
        returnOnly={isGudauri && !schedule.showOutbound}
      />
    </section>
  );
}
