import { Sunrise } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const pickupText = {
  RU: {
    label: "Утренняя выдача снаряжения",
    days: "Сб и вс",
    note: "По предварительному согласованию",
  },
  EN: {
    label: "Early equipment pickup",
    days: "Sat and Sun",
    note: "By prior arrangement",
  },
  GE: {
    label: "აღჭურვილობის დილით გატანა",
    days: "შაბათი და კვირა",
    note: "წინასწარი შეთანხმებით",
  },
};

export function WeekendPickup() {
  const { lang } = useLanguage();
  const { label, days, note } = pickupText[lang];
  return (
    <div
      data-no-translate
      data-scroll-top-clear
      className="flex items-center gap-3 text-[15px] leading-snug text-foreground"
    >
      <Sunrise className="size-5 shrink-0 text-ember" aria-hidden />
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span>{label}</span>
        <strong className="tabular-nums">
          {days} ·{" "}
          <span className="whitespace-nowrap">
            <time dateTime="06:50">06:50</time>–<time dateTime="08:00">08:00</time>
          </span>
        </strong>
        <span className="basis-full text-sm text-foreground/70">{note}</span>
      </p>
    </div>
  );
}
