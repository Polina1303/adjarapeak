import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const text = {
  RU: {
    schedule: "Расписание выездов",
    resorts: "Из Батуми в Годердзи, Бакуриани, Сванети и Гудаури",
    terro: "Ждём поставку TERRO",
    boards: "Сноуборды в каталоге",
  },
  EN: {
    schedule: "Ski trip schedule",
    resorts: "From Batumi to Goderdzi, Bakuriani, Svaneti and Gudauri",
    terro: "TERRO shipment expected",
    boards: "Browse snowboards",
  },
  GE: {
    schedule: "გასვლების განრიგი",
    resorts: "ბათუმიდან გოდერძიზე, ბაკურიანში, სვანეთსა და გუდაურში",
    terro: "ველოდებით TERRO-ს ახალ პარტიას",
    boards: "სნოუბორდები კატალოგში",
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
      <Link
        to="/sale/search"
        search={{ q: "TERRO" }}
        className="group flex items-center gap-3 rounded-xl bg-[#ecf4fa] px-4 py-5 text-slate-950 transition-colors hover:bg-[#dfedf8] lg:gap-5 lg:px-7 lg:py-6"
      >
        <img
          src="/brands/terro.webp"
          width={768}
          height={256}
          alt="TERRO"
          className="w-[30%] max-w-44 mix-blend-multiply"
        />
        <div className="flex-1">
          <h2 className="text-base font-bold leading-tight lg:text-xl">
            {t.terro}
          </h2>
          <p className="mt-1 font-sans text-sm text-slate-600">{t.boards}</p>
        </div>
        <ArrowUpRight
          className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden
        />
      </Link>
    </div>
  );
}
