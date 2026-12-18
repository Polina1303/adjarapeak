import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";
import { featuredSnowboards } from "@/lib/winter-service";

export function WinterServicePromo() {
  const { lang } = useLanguage();
  const text = getSiteText(lang).service;

  return (
    <section
      id="winter-service"
      aria-labelledby="winter-service-title"
      data-no-translate
      className="section-padding scroll-mt-24 py-8 md:py-10"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-5 rounded-3xl bg-[#ecf4fa] p-5 text-slate-950 md:grid-cols-[2fr_3fr] md:gap-7 md:p-7 lg:p-10">
        <div>
          <h2
            id="winter-service-title"
            className="text-balance text-2xl font-bold leading-tight lg:text-3xl xl:text-4xl"
          >
            {text.winterServicesTitle}
          </h2>
          <p className="mt-3 font-sans text-sm leading-relaxed text-slate-700 lg:text-base">
            {text.heroText}
          </p>
          <p className="mt-4 flex items-center gap-2 font-sans text-sm font-bold text-balance lg:text-base">
            <span className="shrink-0" aria-hidden>
              🏂🗜️
            </span>
            {text.hours}
          </p>
          <Link
            to="/service"
            className="mt-5 inline-flex min-h-12 items-center gap-3 rounded-full bg-ember px-5 text-sm font-bold transition-colors hover:bg-orange-300"
          >
            {text.pricesAndBooking}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <Link
          to="/service"
          hash="gallery"
          aria-label={text.galleryTitle}
          className="grid grid-cols-3 gap-1.5 rounded-xl focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2 sm:gap-3"
        >
          {featuredSnowboards.map(({ src, board }) => (
            <img
              key={src}
              src={src}
              alt={text.galleryAlt[board]}
              loading="lazy"
              decoding="async"
              width={960}
              height={1280}
              className="w-full rounded-lg sm:rounded-xl"
            />
          ))}
        </Link>
      </div>
    </section>
  );
}
