import { CalendarDays, SlidersHorizontal } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const OFFER_TEXT = {
  RU: {
    title: "Платите только за дни катания",
    generalTitle: "Прокат на выходные",
    pickup: "Выдача на выходные — в пятницу с 17:00.",
    returns: "Возврат — в воскресенье до 21:00 или в понедельник с 11:00 до 13:00",
    boots: ", если ботинки сухие",
    payment: "Оплата только за 2 суток.",
    daily: "Сутки проката — 24 часа с момента выдачи.",
    bindings: "Индивидуальная настройка креплений",
    setup: "Настроим крепления на лыжах или сноуборде с учётом ваших параметров и уровня катания.",
    included: "Входит в стоимость проката.",
  },
  EN: {
    title: "Pay only for your days on the slopes",
    generalTitle: "Weekend rental",
    pickup: "Pick up your weekend gear on Friday from 17:00.",
    returns: "Return it by 21:00 on Sunday or between 11:00 and 13:00 on Monday",
    boots: " if your boots are dry",
    payment: "Pay for just 2 days.",
    daily: "A one-day rental lasts 24 hours from pickup.",
    bindings: "Personalized binding setup",
    setup: "We adjust your ski or snowboard bindings to suit your measurements and skill level.",
    included: "Binding setup is included in the rental price.",
  },
  GE: {
    title: "გადაიხადეთ მხოლოდ სრიალის დღეების საფასური",
    generalTitle: "ქირაობა შაბათ-კვირისთვის",
    pickup: "შაბათ-კვირისთვის აღჭურვილობა შეგიძლიათ აიღოთ პარასკევს 17:00-დან.",
    returns: "დააბრუნეთ კვირას 21:00-მდე ან ორშაბათს 11:00-დან 13:00-მდე",
    boots: ", თუ ფეხსაცმელი მშრალია",
    payment: "იხდით მხოლოდ 2 დღის საფასურს.",
    daily: "ქირაობის ერთი დღე აღჭურვილობის გაცემიდან 24 საათს მოიცავს.",
    bindings: "სამაგრების ინდივიდუალური მორგება",
    setup: "თხილამურების ან სნოუბორდის სამაგრებს თქვენი მონაცემებისა და სრიალის დონის მიხედვით მოვარგებთ.",
    included: "სამაგრების მორგება ქირაობის ფასში შედის.",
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
      className={`rental-weekend-offer grid gap-4 rounded-2xl border p-4 font-body text-sm leading-5 text-foreground/85 md:p-5 md:leading-relaxed ${
        overview ? "md:grid-cols-2 md:gap-6" : ""
      }`}
    >
      <section>
        <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-foreground">
          <CalendarDays className="size-5 shrink-0 text-ember" aria-hidden />
          {showSkiTerms ? text.title : text.generalTitle}
        </h2>
        <div className="mt-2 space-y-1 tabular-nums">
          <p>{text.pickup}</p>
          <p>{text.returns}{showSkiTerms && text.boots}.</p>
          <p className="font-bold text-foreground">{text.payment}</p>
        </div>
      </section>
      {showSkiTerms && (
        <section className={`border-ember/25 border-t pt-4 ${overview ? "md:border-t-0 md:border-l md:pt-0 md:pl-6" : ""}`}>
          <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-foreground">
            <SlidersHorizontal className="size-5 shrink-0 text-ember" aria-hidden />
            {text.bindings}
          </h2>
          <p className="mt-2">{text.setup}</p>
          <p className="mt-1 font-bold text-foreground">{text.included}</p>
        </section>
      )}
      {!overview && <p className="border-t border-ember/25 pt-3">{text.daily}</p>}
    </aside>
  );
}
