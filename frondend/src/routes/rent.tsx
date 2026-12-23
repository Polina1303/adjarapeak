import { createFileRoute, Outlet, useChildMatches } from "@tanstack/react-router";
import { listRentalGroups } from "@/lib/catalog.functions";
import { TilePicker } from "@/components/TilePicker";
import { RentalRulesPanel } from "@/components/RentalRulesPanel";
import { RentalWeekendOffer } from "@/components/RentalWeekendOffer";
import { useCatalogTranslations } from "@/lib/catalog-translations";
import { useLanguage, type Lang } from "@/lib/i18n";
import { ADJARA_PEAK_SOCIAL_IMAGE_META } from "@/lib/social-meta";
import { canonicalLink } from "@/lib/seo";

const RENT_INDEX_TEXT: Record<Lang, { title: string; empty: string }> = {
  RU: {
    title: "Прокат",
    empty: "Категории проката пока недоступны.",
  },
  EN: {
    title: "Rental",
    empty: "Rental categories are not available yet.",
  },
  GE: {
    title: "ქირაობა",
    empty: "ქირაობის კატეგორიები ჯერ მიუწვდომელია.",
  },
};

export const Route = createFileRoute("/rent")({
  staleTime: 5 * 60 * 1000,
  loader: async () => await listRentalGroups(),
  head: ({ matches, match }) => matches.at(-1)?.routeId === match.routeId ? ({
    meta: [
      { title: "Прокат спортивного и туристического снаряжения в Батуми — Adjara Peak" },
      { name: "description", content: "Лыжи, сноуборды, велосипеды, палатки и другое снаряжение напрокат в Батуми. Цены за сутки, условия аренды и адрес пункта выдачи Adjara Peak." },
      { property: "og:title", content: "Прокат спортивного и туристического снаряжения в Батуми — Adjara Peak" },
      { property: "og:description", content: "Лыжи, сноуборды, велосипеды, палатки и другое снаряжение напрокат в Батуми. Цены за сутки, условия аренды и адрес пункта выдачи Adjara Peak." },
      ...ADJARA_PEAK_SOCIAL_IMAGE_META,
    ],
    links: [canonicalLink("/rent")],
  }) : {},
  component: RentalsIndex,
});

function RentalsIndex() {
  const childMatches = useChildMatches();
  const groups = Route.useLoaderData();
  const { lang } = useLanguage();
  const catalogTranslations = useCatalogTranslations(lang);
  const text = RENT_INDEX_TEXT[lang];
  if (childMatches.length > 0) return <Outlet />;
  const filtered = groups.filter(
    (g) => g.slug !== "sale" && g.title.toLowerCase() !== "распродажа",
  );
  return (
    <TilePicker
      title={text.title}
      items={filtered.map((g) => ({
        id: g.id,
        slug: g.slug,
        title: catalogTranslations.group("rentals", g.slug, g.title),
        image: g.image,
      }))}
      buildHref={(slug) => ({ to: "/rent/$group", params: { group: slug } })}
      emptyText={text.empty}
      afterItems={<div className="mt-6"><RentalRulesPanel /></div>}
    >
      <div className="mb-6">
        <RentalWeekendOffer variant="overview" />
      </div>
    </TilePicker>
  );
}
