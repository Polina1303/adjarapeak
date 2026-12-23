import { winterCategories } from "@/lib/winter-categories";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { formatPrice } from "@/lib/price";
import { SKI_RENTAL_SLUGS } from "@/lib/rental-offers";
import type { getWinterRentalRates } from "@/lib/winter-rentals.functions";

const text = {
  RU: {
    shop: "Выберите снаряжение",
    rent: "Что взять напрокат",
    skis: "Лыжи, ботинки и палки",
    snowboard: "Сноуборд и ботинки",
    day: "в сутки",
  },
  EN: {
    shop: "Shop by category",
    rent: "Choose your rental gear",
    skis: "Skis, boots and poles",
    snowboard: "Snowboard and boots",
    day: "per day",
  },
  GE: {
    shop: "შეარჩიეთ აღჭურვილობა",
    rent: "რა შეგიძლიათ იქირაოთ",
    skis: "თხილამურები, ფეხსაცმელი და ჯოხები",
    snowboard: "სნოუბორდი და ფეხსაცმელი",
    day: "დღეში",
  },
};

const linkStyle =
  "group flex min-h-11 items-center gap-3 py-2.5 text-[15px] font-semibold leading-snug text-[#125982] hover:underline focus-visible:outline-offset-2";
const arrow = (
  <ArrowRight
    aria-hidden
    className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
  />
);

type Props = {
  shop: boolean;
  rates: Awaited<ReturnType<typeof getWinterRentalRates>>;
};

export function WinterGearOptions({ shop, rates }: Props) {
  const { lang } = useLanguage();
  const t = text[lang];
  return (
    <section data-no-translate>
      <h2 className="font-display text-xl font-bold text-foreground">
        {shop ? t.shop : t.rent}
      </h2>
      <ul className="mt-2 divide-y divide-slate-200">
        {!shop &&
          (["skis", "snowboard"] as const).map((kind) => {
            const rate = rates.find(
              ({ slug }) => slug === SKI_RENTAL_SLUGS[kind],
            );
            if (!rate) return null;
            return (
              <li key={rate.slug}>
                <Link
                  to="/app/$slug"
                  params={{ slug: rate.slug }}
                  className={linkStyle}
                >
                  <span className="min-w-0 flex-1">{t[kind]}</span>
                  <span className="whitespace-nowrap text-sm tabular-nums">
                    {formatPrice(rate.price)} {t.day}
                  </span>
                  {arrow}
                </Link>
              </li>
            );
          })}
        {winterCategories.map(({ sale, rent, sub, ...labels }) => {
          const category = shop ? sale : rent;
          if (!category) return null;
          const destination = !shop
            ? {
                to: "/rent/$group/$category" as const,
                params: { group: "skiRental", category },
              }
            : sub
              ? {
                  to: "/sale/$group/$category/$subcategory" as const,
                  params: { group: "alpinesking", category, subcategory: sub },
                }
              : {
                  to: "/sale/$group/$category" as const,
                  params: { group: "alpinesking", category },
                };
          return (
            <li key={sub ?? category}>
              <Link {...destination} className={linkStyle}>
                <span className="min-w-0 flex-1">{labels[lang]}</span>
                {arrow}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
