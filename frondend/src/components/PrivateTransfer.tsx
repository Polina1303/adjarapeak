import type { ReactNode } from "react";
import {
  ArrowDown,
  CableCar,
  ChevronDown,
  Clock,
  MapPinHouse,
  MountainSnow,
  PackageCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { formatPrice } from "@/lib/price";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import { privateTransfers, type VehicleId } from "@/lib/winter-trips";

const durations = [1, 2, 3] as const;

function TransferPrices({ id }: { id: VehicleId }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const vehicle = privateTransfers[id];
  return (
    <table className="w-full text-right text-sm tabular-nums min-[370px]:text-base">
      <caption className="mb-1 text-left text-lg font-bold text-[#102b43]">
        {t.cars.price}
        <span className="sr-only"> · {vehicle.name}</span>
      </caption>
      <thead className="text-slate-600">
        <tr>
          <th scope="col" className="py-2 text-left font-medium">
            {t.cars.resort}
          </th>
          {durations.map((days) => (
            <th
              key={days}
              scope="col"
              className="whitespace-nowrap pl-1 font-medium"
            >
              {t.cars.days[days]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200 border-y border-slate-200">
        {vehicle.fares.map(({ resort, prices }) => (
          <tr key={resort}>
            <th
              scope="row"
              className="py-2 text-left font-medium text-slate-800 sm:py-2.5"
            >
              {t[resort]}
            </th>
            {durations.map((days) => {
              const price = prices[days];
              return (
                <td key={days} className="whitespace-nowrap pl-1 font-bold">
                  {price === null ? (
                    <span className="font-normal text-slate-500">—</span>
                  ) : (
                    formatPrice(price)
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Vehicle({ id, booking }: { id: VehicleId; booking: ReactNode }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const copy = t[id];
  const jeep = id === "jeep";
  const NoteIcon = jeep ? MountainSnow : CableCar;
  const benefits = [
    { Icon: UserRound, text: copy.driver },
    { Icon: Clock, text: t.cars.schedule },
    { Icon: PackageCheck, text: copy.equipment },
    ...(jeep ? [{ Icon: CableCar, text: t.jeep.overnight }] : []),
  ];

  return (
    <article
      id={id}
      aria-labelledby={id + "-title"}
      data-scroll-top-clear
      className="min-w-0 scroll-mt-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:row-span-7 lg:grid lg:grid-rows-subgrid"
    >
      <img
        src={
          jeep
            ? "/winter-trips/jeep-wrangler.jpg"
            : "/winter-trips/goderdzi.jpg"
        }
        loading="lazy"
        alt={jeep ? t.jeep.photo : t.captions.goderdzi}
        className={`h-32 w-full object-cover sm:h-48 ${jeep ? "object-bottom" : "object-[50%_68%]"}`}
      />
      <div className="p-4 sm:p-6 lg:row-span-6 lg:grid lg:grid-rows-subgrid">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h3
            id={id + "-title"}
            className="font-sans text-2xl font-bold leading-tight text-[#102b43] sm:text-[1.7rem]"
          >
            {privateTransfers[id].name}
          </h3>
          <p className="flex items-center gap-2 font-semibold text-[#125982]">
            <Users className="size-5 shrink-0" aria-hidden />
            {copy.capacity}
          </p>
        </div>
        <p className="mt-2 mb-3 flex gap-2 text-slate-700 sm:mt-3 sm:mb-4">
          <MapPinHouse
            className="mt-0.5 size-5 shrink-0 text-orange-600"
            aria-hidden
          />
          <span>
            {copy.pickup} {t.cars.privacy}
          </span>
        </p>
        <TransferPrices id={id} />
        <p className="mt-3 flex items-start gap-2 text-[15px] leading-snug text-slate-700 sm:mt-4">
          <NoteIcon
            className="mt-0.5 size-5 shrink-0 text-[#285676]"
            aria-hidden
          />
          {jeep ? t.jeep.tetnuldi : t.delica.overnight}
        </p>
        <details className="group mt-1 mb-2 sm:mb-3">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-[#125982] hover:underline [&::-webkit-details-marker]:hidden">
            {t.cars.details}
            <span className="sr-only">{privateTransfers[id].name}</span>
            <ChevronDown className="size-5 group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="space-y-3 pb-2 text-slate-700">
            {benefits.map(({ Icon, text }) => (
              <li key={text} className="flex gap-3">
                <Icon
                  className="mt-0.5 size-5 shrink-0 text-orange-600"
                  aria-hidden
                />
                {text}
              </li>
            ))}
          </ul>
        </details>
        <div>{booking}</div>
      </div>
    </article>
  );
}

export function PrivateTransfer({
  booking,
}: {
  booking: (id: VehicleId) => ReactNode;
}) {
  const { lang } = useLanguage();
  return (
    <section
      id="private-transfer"
      aria-labelledby="private-transfer-title"
      className="mt-8 scroll-mt-20 font-sans"
    >
      <h2
        id="private-transfer-title"
        className="font-sans text-2xl font-bold leading-tight text-[#102b43] sm:text-3xl lg:mb-4"
      >
        {WINTER_TRIP_TEXT[lang].cars.title}
      </h2>
      <nav
        aria-labelledby="private-transfer-title"
        className="mb-2 flex flex-wrap gap-x-4 lg:hidden"
      >
        {(["jeep", "delica"] as const).map((id) => (
          <a
            key={id}
            href={"#" + id}
            className="flex min-h-11 items-center gap-1 text-sm font-semibold text-[#125982] hover:underline sm:text-base"
          >
            {privateTransfers[id].name}
            <ArrowDown className="size-4" aria-hidden />
          </a>
        ))}
      </nav>
      <div className="grid gap-5 lg:grid-cols-2 lg:gap-y-0">
        <Vehicle id="jeep" booking={booking("jeep")} />
        <Vehicle id="delica" booking={booking("delica")} />
      </div>
    </section>
  );
}
