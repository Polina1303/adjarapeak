import type { ReactNode } from "react";
import {
  CableCar,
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
import { privateTransfer } from "@/lib/winter-trips";

const durations = [1, 2, 3] as const;

function TransferPrices() {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  return (
    <table className="w-full text-right text-sm tabular-nums sm:text-base lg:text-sm xl:text-base">
      <caption className="mb-3 text-left font-display text-xl font-bold leading-tight text-[#102b43]">
        {t.jeep.price}
      </caption>
      <thead className="text-[#285676]">
        <tr>
          <th scope="col" className="py-2 text-left">
            {t.jeep.resort}
          </th>
          {durations.map((days) => (
            <th key={days} scope="col" className="whitespace-nowrap pl-1">
              {t.jeep.days[days]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200 border-y border-slate-200">
        {privateTransfer.fares.map(({ resort, prices }) => (
          <tr key={resort}>
            <th
              scope="row"
              className="py-3 text-left font-medium text-slate-800"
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

export function PrivateTransfer({ booking }: { booking: ReactNode }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang].jeep;
  const benefits = [
    { Icon: MapPinHouse, text: t.pickup },
    { Icon: Clock, text: t.schedule },
    { Icon: UserRound, text: t.driver },
    { Icon: PackageCheck, text: t.equipment },
    { Icon: CableCar, text: t.overnight },
  ];
  return (
    <section
      id="private-transfer"
      aria-labelledby="private-transfer-title"
      className="mt-8 scroll-mt-20"
    >
      <h2
        id="private-transfer-title"
        className="mb-3 text-2xl font-bold leading-tight text-[#102b43] sm:text-3xl"
      >
        {t.title}
      </h2>
      <article className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[55%_45%] xl:grid-cols-[28%_1fr_36%] xl:grid-rows-[auto_1fr]">
        <div className="relative aspect-video lg:aspect-2/1 xl:row-span-2 xl:aspect-auto">
          <img
            src="/winter-trips/jeep-wrangler.jpg"
            width={1280}
            height={960}
            loading="lazy"
            alt={t.photo}
            className="absolute inset-0 size-full object-cover object-[17%_bottom]"
          />
        </div>
        <div className="self-center p-4 sm:p-6 xl:px-8 xl:pt-8 xl:pb-0">
          <h3 className="text-[1.7rem] font-bold leading-tight text-[#102b43]">
            Jeep Wrangler
          </h3>
          <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
            <Users className="size-5 shrink-0 text-orange-600" aria-hidden />
            {t.capacity}
          </p>
          <p className="mt-1 text-[15px] text-slate-700">{t.privacy}</p>
        </div>
        <div
          data-scroll-top-clear
          className="flex min-w-0 flex-col border-y border-slate-200 bg-slate-50 p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-y-0 lg:border-l xl:col-start-3 xl:p-8"
        >
          <TransferPrices />
          <p className="flex items-start gap-2 py-4 text-sm leading-relaxed text-slate-700">
            <MountainSnow
              className="mt-0.5 size-5 shrink-0 text-[#285676]"
              aria-hidden
            />
            {t.tetnuldi}
          </p>
          <div className="mt-auto">{booking}</div>
        </div>
        <ul
          data-scroll-top-clear
          className="space-y-3 p-4 text-[15px] leading-snug text-slate-700 sm:p-6 lg:max-xl:col-span-2 lg:max-xl:columns-2 lg:max-xl:gap-8 lg:max-xl:border-t lg:max-xl:border-slate-200 xl:col-start-2 xl:row-start-2 xl:px-8 xl:pt-4 xl:pb-8"
        >
          {benefits.map(({ Icon, text }) => (
            <li key={text} className="flex break-inside-avoid gap-3">
              <Icon className="size-5 shrink-0 text-orange-600" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
