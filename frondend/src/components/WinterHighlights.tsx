import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { htmlLang } from "@/lib/winter-locale";

const text = {
  RU: {
    schedule: "Расписание выездов",
    resorts: "Из Батуми в Годердзи, Бакуриани, Сванети и Гудаури",
    bikeOpening: "Скоро открытие AdjaraBike!",
    bikeServices: "Веломагазин, прокат и ремонт в Батуми",
  },
  EN: {
    schedule: "Ski trip schedule",
    resorts: "From Batumi to Goderdzi, Bakuriani, Svaneti and Gudauri",
    bikeOpening: "AdjaraBike is opening soon!",
    bikeServices: "Bike shop, rentals and repairs in Batumi",
  },
  GE: {
    schedule: "გასვლების განრიგი",
    resorts: "ბათუმიდან გოდერძიზე, ბაკურიანში, სვანეთსა და გუდაურში",
    bikeOpening: "AdjaraBike მალე გაიხსნება!",
    bikeServices: "ველომაღაზია, გაქირავება და სერვისი ბათუმში",
  },
};

export function WinterHighlights() {
  const { lang } = useLanguage();
  const t = text[lang];
  return (
    <div
      data-no-translate
      className="mx-auto mb-4 grid max-w-[1400px] gap-3 px-4 md:mb-6 md:grid-cols-2 md:gap-5 md:px-6 lg:px-8"
    >
      <Link
        to="/hikes"
        className="group flex items-center gap-3 rounded-xl bg-[#102b43] px-4 py-5 text-white transition-colors hover:bg-[#193e5e] lg:gap-5 lg:px-7 lg:py-6"
      >
        <CalendarDays
          className="size-7 shrink-0 text-ember sm:size-9"
          aria-hidden
        />
        <div className="flex-1">
          <h2 className="text-base font-bold leading-tight lg:text-xl">
            {t.schedule}
          </h2>
          <p className="mt-1 font-sans text-sm text-sky-100">{t.resorts}</p>
        </div>
        <ArrowUpRight
          className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden
        />
      </Link>
      <a
        href={`https://adjarabike.ge/${htmlLang[lang]}`}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-3 rounded-xl bg-[#252629] px-4 py-5 text-white transition-colors hover:bg-[#343538] lg:gap-5 lg:px-7 lg:py-6"
      >
        <img
          src="/brands/adjarabike.webp"
          width={332}
          height={110}
          alt=""
          className="w-[28%] max-w-36"
        />
        <div className="flex-1">
          <h2 className="text-balance text-base font-bold leading-tight lg:text-xl">
            {t.bikeOpening}
          </h2>
          <p className="mt-1 text-balance font-sans text-sm text-zinc-200">
            {t.bikeServices}
          </p>
        </div>
        <ArrowUpRight
          className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden
        />
      </a>
    </div>
  );
}
