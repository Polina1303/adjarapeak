import { CalendarDays, SlidersHorizontal } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { STORE_HOURS } from "@/lib/store-hours";

const OFFER_TEXT = {
  RU: {
    title: "Прокат на выходные",
    payment: "Платите только за 2 суток",
    pickup: "Забрать",
    friday: "В пятницу",
    from: "с 17:00",
    returns: "Вернуть",
    sunday: "В воскресенье",
    until: `до ${STORE_HOURS.closes}`,
    monday: "или в понедельник",
    boots: "При возврате в понедельник ботинки должны быть сухими.",
    daily: "Сутки проката — 24 часа с момента выдачи.",
    bindings: "Настройка креплений входит в стоимость",
    setup: "Настроим крепления лыж или сноуборда с учётом ваших параметров и уровня катания.",
  },
  EN: {
    title: "Weekend rental",
    payment: "Pay for just 2 days",
    pickup: "Pick up",
    friday: "Friday",
    from: "from 17:00",
    returns: "Return",
    sunday: "Sunday",
    until: `by ${STORE_HOURS.closes}`,
    monday: "or Monday",
    boots: "Boots must be dry for Monday returns.",
    daily: "A one-day rental lasts 24 hours from pickup.",
    bindings: "Binding setup is included",
    setup: "We adjust your ski or snowboard bindings to suit your measurements and skill level.",
  },
  GE: {
    title: "ქირაობა შაბათ-კვირისთვის",
    payment: "იხდით მხოლოდ 2 დღის საფასურს",
    pickup: "გატანა",
    friday: "პარასკევს",
    from: "17:00-დან",
    returns: "დაბრუნება",
    sunday: "კვირას",
    until: `${STORE_HOURS.closes}-მდე`,
    monday: "ან ორშაბათს",
    boots: "ორშაბათს დაბრუნებისას ფეხსაცმელი მშრალი უნდა იყოს.",
    daily: "ქირაობის ერთი დღე აღჭურვილობის გაცემიდან 24 საათს მოიცავს.",
    bindings: "სამაგრების მორგება ქირაობის ფასში შედის",
    setup: "თხილამურების ან სნოუბორდის სამაგრებს თქვენი მონაცემებისა და სრიალის დონის მიხედვით მოვარგებთ.",
  },
};

export const SKI_RENTAL_CATEGORY_SLUGS = new Set(["sky", "snowboard"]);

type OfferVariant = "overview" | "ski" | "general";

export function RentalWeekendOffer({ variant }: { variant: OfferVariant }) {
  const { lang } = useLanguage();
  const text = OFFER_TEXT[lang];
  const overview = variant === "overview";
  const showSkiTerms = variant !== "general";

  return (
    <aside
      data-no-translate
      className="rental-weekend-offer rounded-2xl border border-border bg-background p-4 text-base leading-snug text-foreground sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <CalendarDays className="size-5 shrink-0 text-ember" aria-hidden />
          {text.title}
        </h2>
        <p className="font-bold text-[#a34800]">{text.payment}</p>
      </div>
      <dl className={`my-4 grid gap-3 tabular-nums ${overview ? "md:grid-cols-[1fr_2fr] md:gap-6" : ""}`}>
        <div>
          <dt className="mb-1 text-sm font-medium text-muted-foreground">{text.pickup}</dt>
          <dd>{text.friday} <strong className="whitespace-nowrap">{text.from}</strong></dd>
        </div>
        <div className={overview ? "md:border-l md:pl-6" : ""}>
          <dt className="mb-1 text-sm font-medium text-muted-foreground">{text.returns}</dt>
          <dd className="flex flex-wrap gap-x-2 gap-y-1">
            <span>{text.sunday} <strong className="whitespace-nowrap">{text.until}</strong></span>
            <span>{text.monday} <strong className="whitespace-nowrap">11:00–13:00</strong></span>
          </dd>
          {showSkiTerms && <dd className="mt-1 text-sm text-foreground/70">{text.boots}</dd>}
        </div>
      </dl>
      {showSkiTerms && (
        <section className="flex items-start gap-3 border-t pt-4">
          <SlidersHorizontal className="mt-0.5 size-5 shrink-0 text-ember" aria-hidden />
          <div>
            <h3 className="font-bold tracking-normal">{text.bindings}</h3>
            <p className="mt-1 text-[15px] text-foreground/80">{text.setup}</p>
          </div>
        </section>
      )}
      {!overview && <p className="mt-4 border-t pt-3 text-sm text-foreground/70">{text.daily}</p>}
    </aside>
  );
}
