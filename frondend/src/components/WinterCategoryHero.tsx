import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import anteater from "@/assets/winter-hero/anteater.webp";
import echo from "@/assets/winter-hero/echo.webp";
import freebird from "@/assets/winter-hero/freebird.webp";
import goggles from "@/assets/winter-hero/dragon-x1s.webp";
import clothing from "@/assets/winter-hero/skifree-s1.webp";
import helmet from "@/assets/winter-hero/infinity-silver.webp";
import { heroImages } from "@/lib/home-hero";
import { useLanguage } from "@/lib/i18n";
import { htmlLang } from "@/lib/winter-locale";
import {
  winterHeroCopy,
  type WinterHeroCategory,
} from "@/lib/winter-hero-categories";
import "./winter-category-hero.css";

const productImages = {
  skigoggles: goggles,
  closes_ski: clothing,
  helmet_sky: helmet,
};
const boards = [freebird, anteater, echo];

export function WinterCategoryHero({
  category,
  nearby,
}: {
  category: WinterHeroCategory;
  nearby: boolean;
}) {
  const { lang } = useLanguage();
  const text = winterHeroCopy[lang][category];
  const loading = nearby ? "eager" : "lazy";
  return (
    <Link
      to="/sale/$group/$category"
      params={{ group: "alpinesking", category }}
      data-ski-banner=""
      data-no-translate
      data-category={category}
      lang={htmlLang[lang]}
      className="winter-category group relative isolate flex h-[480px] flex-col overflow-hidden text-white outline-offset-[-4px] focus-visible:outline-2 sm:h-[520px] lg:h-[560px]"
    >
      <div className="winter-stage" aria-hidden="true">
        <img
          {...heroImages.ski}
          className="winter-ridge"
          alt=""
          draggable={false}
        />
        <div className="winter-product">
          {category === "snowboardsky" ? (
            <div className="winter-boards">
              {boards.map((src) => (
                <div key={src}>
                  <img
                    src={src}
                    alt=""
                    loading={loading}
                    fetchPriority="low"
                    decoding="async"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          ) : (
            <img
              className="winter-feature"
              src={productImages[category]}
              alt=""
              loading={loading}
              fetchPriority="low"
              decoding="async"
              draggable={false}
            />
          )}
        </div>
      </div>
      <div className="winter-pitch">
        <h2 className="font-display font-bold text-balance">{text.title}</h2>
        <p className="font-sans text-balance text-sky-50">{text.description}</p>
        <span className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-ember px-6 py-3 text-center font-display text-sm font-bold text-slate-950 transition-colors group-hover:bg-orange-300 md:text-base">
          {text.action}
          <ArrowRight
            className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
            aria-hidden
          />
        </span>
      </div>
    </Link>
  );
}
