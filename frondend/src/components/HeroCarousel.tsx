import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useLanguage } from "@/lib/i18n";
import { heroImages, heroOrder } from "@/lib/home-hero";
import { SALES_TEXT } from "@/lib/sales-text";
import { getSiteText } from "@/lib/site-translations";
import { SKI_SEASON } from "@/lib/winter-trips";
import {
  isWinterHeroCategory,
  winterHeroCopy,
} from "@/lib/winter-hero-categories";
import { WinterCategoryHero } from "./WinterCategoryHero";
import { WinterSkiHero } from "./WinterSkiHero";

const imagePosition = {
  ski: "object-[62%_center] max-sm:h-[78%] max-sm:-translate-y-[18%] sm:object-[54%_center]",
  trips: "",
  shop: "",
  climbing: "",
  service: "object-[65%_43%]",
};

const primaryAction =
  "col-span-2 bg-ember font-bold text-slate-950 hover:bg-orange-300";
const secondaryAction =
  "border border-white/70 bg-slate-950/25 font-bold text-white hover:bg-white hover:text-slate-950";

export function HeroCarousel() {
  const { lang } = useLanguage();
  const text = getSiteText(lang).home.hero;
  const sales = SALES_TEXT[lang];
  const [, , climbing, service, trips] = text.slides;
  const slides = {
    ski: {
      title: sales.winterTitle,
      subtitle: sales.winterSubtitle,
      actions: [
        {
          to: "/sale/$group",
          params: { group: "alpinesking" },
          label: sales.winterShop,
        },
        {
          to: "/rent/$group",
          params: { group: "skiRental" },
          label: sales.rental,
        },
        { to: "/service", label: sales.service },
      ],
    },
    shop: {
      title: sales.title,
      subtitle: sales.subtitle,
      actions: [
        { to: "/sale", label: sales.shop },
        { to: "/rent", label: sales.rental },
      ],
    },
    climbing: {
      ...climbing,
      actions: [{ to: "/rockClimbing", label: climbing.cta }],
    },
    service: { ...service, actions: [{ to: "/service", label: service.cta }] },
    trips: { ...trips, actions: [{ to: "/hikes", label: trips.cta }] },
  } as const;
  const [api, setApi] = useState<CarouselApi>();
  const indicators = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  useEffect(() => {
    if (!api) return;
    const select = () => setActive(api.selectedScrollSnap());
    select();
    api.on("select", select);
    return () => {
      api.off("select", select);
    };
  }, [api]);
  useEffect(() => {
    if (
      !api ||
      hovered ||
      focused ||
      touching ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setTimeout(
      () => api.scrollNext(),
      SKI_SEASON && active === 0 ? 16000 : 8000,
    );
    return () => window.clearTimeout(timer);
  }, [api, active, hovered, focused, touching]);
  const select = useCallback((i: number) => api?.scrollTo(i), [api]);
  function slideLabel(index: number) {
    const id = heroOrder[index];
    const title = isWinterHeroCategory(id)
      ? winterHeroCopy[lang][id].title
      : slides[id].title;
    return `${text.goToSlide(index + 1)} — ${title.replace(/\n/g, " ")}`;
  }
  return (
    <section className="w-full bg-background py-4 md:py-6">
      <div className="mx-auto max-w-[1400px] px-4 md:px-6 lg:px-8">
        <Carousel
          opts={{
            loop: true,
            // The moving lens owns horizontal gestures only on the panorama.
            watchDrag: (_, event) =>
              !(
                event.target instanceof Element &&
                event.target.closest("[data-ski-scene]")
              ),
          }}
          setApi={setApi}
          className="overflow-hidden rounded-xl bg-foreground"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onTouchStart={() => setTouching(true)}
          onTouchEnd={() => setTouching(false)}
          onTouchCancel={() => setTouching(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setFocused(false);
          }}
          onKeyDown={(event) => {
            if (
              !api ||
              (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
            )
              return;
            // Carousel handles the arrow in capture. Keep focus off the outgoing, inert slide.
            const dots = indicators.current?.querySelectorAll("button");
            dots?.[api.selectedScrollSnap()]?.focus({ preventScroll: true });
          }}
        >
          <CarouselContent className="ml-0">
            {heroOrder.map((id, i) => {
              const distance = Math.abs(i - active);
              const nearby =
                i === 0 || distance <= 1 || distance === heroOrder.length - 1;
              if (isWinterHeroCategory(id)) {
                return (
                  <CarouselItem key={id} className="pl-0" inert={i !== active}>
                    <WinterCategoryHero category={id} nearby={nearby} />
                  </CarouselItem>
                );
              }
              if (SKI_SEASON && id === "ski") {
                return (
                  <CarouselItem key={id} className="pl-0" inert={i !== active}>
                    <WinterSkiHero />
                  </CarouselItem>
                );
              }
              const slide = slides[id];
              const ski = id === "ski";
              const Heading = i === 0 ? "h1" : "h2";
              return (
                <CarouselItem key={id} className="pl-0" inert={i !== active}>
                  <div className="relative flex h-[480px] flex-col justify-end overflow-hidden bg-slate-950 p-5 pb-14 sm:h-[520px] md:p-10 md:pb-14 lg:h-[560px]">
                    {nearby && (
                      <img
                        {...heroImages[id]}
                        alt={
                          ski
                            ? sales.winterAlt
                            : slide.title.replace(/\n/g, " ")
                        }
                        loading={i === 0 ? "eager" : "lazy"}
                        fetchPriority={i === 0 ? "high" : "low"}
                        decoding="async"
                        className={`absolute inset-0 size-full object-cover ${imagePosition[id]}`}
                      />
                    )}
                    {ski ? (
                      <>
                        <div className="absolute inset-0 bg-linear-to-t from-[#071d32] from-37% via-[#071d32]/70 via-64% to-transparent to-76% sm:from-0% sm:via-[#071d32]/40 sm:via-45% lg:via-[#071d32]/20" />
                        <div className="absolute inset-0 hidden bg-linear-to-r from-[#071d32]/50 to-transparent to-70% sm:block" />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    )}
                    <div className="relative z-10" data-no-translate>
                      <Heading
                        className={
                          ski
                            ? "max-w-[9em] font-display text-[clamp(1.875rem,9.8vw,3rem)] leading-none font-bold text-white drop-shadow-md sm:text-[clamp(3rem,6vw,5rem)]"
                            : "mb-4 max-w-5xl whitespace-pre-line text-balance font-display text-3xl font-bold uppercase leading-tight text-primary-foreground drop-shadow-lg sm:text-5xl lg:text-6xl"
                        }
                      >
                        {slide.title}
                      </Heading>
                      <p
                        className={
                          ski
                            ? "mt-3 mb-5 max-w-md font-sans text-[15px] leading-snug text-balance text-white sm:mt-4 sm:mb-7 sm:text-lg lg:text-xl"
                            : "mb-6 max-w-2xl font-body text-sm leading-relaxed text-primary-foreground/90 md:text-base"
                        }
                      >
                        {slide.subtitle}
                      </p>
                      <div
                        className={
                          ski
                            ? "grid grid-cols-2 gap-2 sm:flex sm:gap-3"
                            : "flex flex-wrap gap-2 max-sm:[&>a]:grow"
                        }
                      >
                        {slide.actions.map((action, index) => (
                          <Link
                            key={action.to}
                            to={action.to}
                            params={
                              "params" in action ? action.params : undefined
                            }
                            data-ski-banner={ski || undefined}
                            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-3 text-center font-display transition-colors ${
                              ski
                                ? `text-sm md:text-base ${index === 0 ? primaryAction : secondaryAction}`
                                : "bg-ember text-xs text-primary-foreground hover:bg-ember/90 sm:text-sm"
                            }`}
                          >
                            {action.label}
                            {ski && index === 0 && (
                              <ArrowRight
                                className="size-4 shrink-0"
                                aria-hidden
                              />
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <div className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 items-center text-white sm:bottom-2">
            <button
              type="button"
              aria-label={text.previousSlide}
              onClick={() => api?.scrollPrev()}
              className="grid size-11 place-items-center rounded-full hover:bg-white/15"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <div className="flex" ref={indicators}>
              {heroOrder.map((id, i) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => select(i)}
                  aria-label={slideLabel(i)}
                  aria-pressed={active === i}
                  className="flex h-11 w-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white sm:w-10"
                >
                  <span
                    className={`h-2 rounded-full ${active === i ? "w-6 bg-ember" : "w-2 bg-white/60"}`}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label={text.nextSlide}
              onClick={() => api?.scrollNext()}
              className="grid size-11 place-items-center rounded-full hover:bg-white/15"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        </Carousel>
      </div>
    </section>
  );
}
