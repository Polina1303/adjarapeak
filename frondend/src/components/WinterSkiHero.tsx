import { useId, useRef, useState, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  CableCar as Lift,
  MountainSnow,
  Move,
  ShoppingBag,
  Snowflake,
  Wrench,
} from "lucide-react";
import { heroImages } from "@/lib/home-hero";
import { useLanguage } from "@/lib/i18n";
import { SALES_TEXT } from "@/lib/sales-text";
import {
  nearestSkiSpot,
  skiSpotIds,
  skiSpots,
  type SkiSpot,
} from "@/lib/ski-scene";
import { htmlLang } from "@/lib/winter-locale";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";
import { LENS_PATH, SkiGogglesFrame } from "./SkiGogglesFrame";
import { CableCar, RentalSkis, SkiWorkshop } from "./SkiSceneArt";
import "./winter-ski-hero.css";

const destinations = {
  trips: { to: "/hikes", icon: Lift, art: CableCar },
  rental: {
    to: "/rent/$group",
    params: { group: "skiRental" },
    icon: Snowflake,
    art: RentalSkis,
  },
  shop: {
    to: "/sale/$group",
    params: { group: "alpinesking" },
    icon: ShoppingBag,
    art: null,
  },
  service: { to: "/service", icon: Wrench, art: SkiWorkshop },
} as const;

const copy = {
  RU: {
    hint: "Двигай маску",
    rental: "Лыжи напрокат",
    set: "Лыжи, ботинки и палки за 45 ₾ в сутки",
    shop: "Маски, шлемы и одежда в магазине в Батуми",
    service: "Сервис лыж и сноубордов",
    repairs: "Заточим канты, нанесём парафин и настроим крепления",
  },
  EN: {
    hint: "Move the goggles",
    rental: "Ski rentals",
    set: "Skis, boots and poles for 45 ₾ a day",
    shop: "Goggles, helmets and clothing at our Batumi shop",
    service: "Ski & snowboard service",
    repairs: "Edge tuning, waxing and binding adjustments",
  },
  GE: {
    hint: "გაამოძრავეთ სათვალე",
    rental: "თხილამურების ქირაობა",
    set: "თხილამურები, ფეხსაცმელი და ჯოხები დღეში 45 ₾",
    shop: "სათვალეები, ჩაფხუტები და ტანსაცმელი ბათუმში",
    service: "თხილამურებისა და სნოუბორდის სერვისი",
    repairs: "კანტების ალესვა, პარაფინის წასმა და სამაგრების მორგება",
  },
};

const position = (id: SkiSpot) => ({
  left: skiSpots[id].x * 100 + "%",
  top: skiSpots[id].y * 100 + "%",
});

export function WinterSkiHero() {
  const { lang } = useLanguage();
  const sales = SALES_TEXT[lang];
  const winter = WINTER_TRIP_TEXT[lang];
  const text = copy[lang];
  const [shop, rental, service, trips] = sales.ecosystemNames;
  const labels = { shop, rental, service, trips };
  const offers = {
    trips: [
      winter.title,
      [winter.goderdzi, winter.bakuriani, winter.svaneti, winter.gudauri].join(
        " · ",
      ),
    ],
    rental: [text.rental, text.set],
    shop: [sales.skiShop, text.shop],
    service: [text.service, text.repairs],
  };
  const [selected, setSelected] = useState<SkiSpot>("shop");
  const scene = useRef<HTMLDivElement>(null);
  const clip = useId();

  function reveal(id: SkiSpot) {
    // Remove the free pointer position so CSS centres the lens on the object.
    scene.current?.style.removeProperty("--pointer-x");
    scene.current?.style.removeProperty("--pointer-y");
    scene.current?.removeAttribute("data-roaming");
    setSelected(id);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    const element = event.currentTarget;
    const { left, top, width, height } = element.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    const spot = nearestSkiSpot(
      x,
      y,
      width,
      height,
      event.pointerType !== "mouse",
    );
    if (spot) {
      reveal(spot);
      return;
    }
    // Moving between markers changes only the two transforms, not the React tree.
    element.dataset.roaming = "";
    element.style.setProperty("--pointer-x", x + "px");
    element.style.setProperty("--pointer-y", y + "px");
  }

  return (
    <div
      className="ski-hero flex h-[480px] flex-col overflow-hidden text-center text-white sm:h-[520px] lg:h-[560px]"
      lang={htmlLang[lang]}
      data-no-translate
    >
      <div
        ref={scene}
        data-ski-scene=""
        className="ski-panorama relative min-h-0 flex-1 touch-pan-y cursor-grab overflow-clip select-none active:cursor-grabbing"
        style={
          {
            "--rest-x": `calc(${position(selected).left} + var(--goggles) * ${skiSpots[selected].offset})`,
            "--rest-y": position(selected).top,
          } as React.CSSProperties
        }
        onPointerDown={move}
        onPointerMove={move}
        onPointerLeave={() => reveal(selected)}
        onPointerCancel={() => reveal(selected)}
      >
        <img
          {...heroImages.ski}
          alt={sales.winterAlt}
          fetchPriority="high"
          draggable={false}
          className="ski-photo blur-[5px]"
        />
        <div className="ski-fog absolute inset-0" />
        <svg className="absolute size-0" aria-hidden="true">
          <defs>
            <clipPath id={clip} clipPathUnits="objectBoundingBox">
              <path
                transform={`translate(.5 .5) scale(${1 / 480} ${1 / 208})`}
                d={LENS_PATH}
              />
            </clipPath>
          </defs>
        </svg>
        <div
          className="ski-tracker pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <div className="ski-frame relative -translate-1/2">
            <div
              className="absolute inset-0"
              style={{ clipPath: `url(#${clip})` }}
            >
              <div className="ski-clear absolute top-1/2 left-1/2">
                <img
                  {...heroImages.ski}
                  alt=""
                  draggable={false}
                  className="ski-photo"
                />
                {skiSpotIds.map((id) => {
                  const Art = destinations[id].art;
                  return (
                    Art && (
                      <div
                        key={id}
                        className="ski-object absolute -translate-1/2"
                        style={position(id)}
                      >
                        <Art />
                      </div>
                    )
                  );
                })}
              </div>
            </div>
            <div className="absolute inset-0">
              <SkiGogglesFrame />
            </div>
          </div>
        </div>
        <div className="ski-caption pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 text-slate-950">
          <h1 className="flex items-center gap-1.5 font-display font-bold">
            <MountainSnow
              aria-hidden
              className="size-5 shrink-0 text-ember sm:size-6"
            />
            {sales.winterTitle}
          </h1>
          <span className="flex items-center gap-1.5 font-sans font-medium">
            <Move aria-hidden className="size-4 shrink-0" />
            {text.hint}
          </span>
        </div>
        {skiSpotIds.map((id) => (
          <button
            type="button"
            key={id}
            className="ski-marker absolute grid size-12 -translate-1/2 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-slate-950"
            style={position(id)}
            onFocus={() => reveal(id)}
            onClick={() => reveal(id)}
            aria-pressed={selected === id}
            aria-label={offers[id][0]}
          >
            <span className="relative size-3.5 rounded-full border-2 border-white bg-ember shadow-md">
              <span className="absolute -inset-2 rounded-full border border-white motion-safe:animate-ping" />
            </span>
          </button>
        ))}
      </div>
      <div className="ski-details px-3 pb-12 sm:px-6 sm:pb-14">
        <div aria-live="polite" aria-atomic="true">
          <h2 className="flex items-center justify-center font-display leading-[1.05] font-bold text-balance">
            {offers[selected][0]}
          </h2>
          <p className="mt-2 flex items-center justify-center font-sans leading-snug text-balance text-sky-100">
            {offers[selected][1]}
          </p>
        </div>
        <div className="mx-auto mt-4 grid max-w-3xl grid-cols-4 gap-1.5 sm:mt-5 sm:gap-3">
          {skiSpotIds.map((id) => {
            const action = destinations[id];
            const Icon = action.icon;
            return (
              <Link
                key={id}
                data-ski-banner=""
                to={action.to}
                params={"params" in action ? action.params : undefined}
                onFocus={() => reveal(id)}
                onMouseEnter={() => reveal(id)}
                className={`ski-action flex min-h-12 flex-col items-center justify-center gap-1.5 rounded-2xl border px-0.5 py-2 font-display font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-row sm:rounded-full ${
                  selected === id
                    ? "border-ember bg-ember text-slate-950"
                    : "border-white/65 text-white hover:border-white hover:bg-white/10"
                }`}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                {labels[id]}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
