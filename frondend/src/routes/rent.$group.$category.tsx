import { createFileRoute, Link, notFound, Outlet, useChildMatches } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogPage } from "@/components/CatalogPage";
import { getRentalGroupView } from "@/lib/catalog.functions";
import { useLanguage, type Lang } from "@/lib/i18n";
import { rentalHead } from "@/lib/catalog-seo";

const RENT_CATEGORY_NOT_FOUND_TEXT: Record<Lang, { title: string; back: string }> = {
  RU: { title: "Категория не найдена", back: "Назад в прокат" },
  EN: { title: "Category not found", back: "Back to rentals" },
  GE: { title: "კატეგორია ვერ მოიძებნა", back: "ქირაობაში დაბრუნება" },
};

export const Route = createFileRoute("/rent/$group/$category")({
  staleTime: 5 * 60 * 1000,
  loader: async ({ params }) => {
    const data = await getRentalGroupView({
      data: { groupSlug: params.group, categorySlug: params.category },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData, matches, match }) => {
    if (matches.at(-1)?.routeId !== match.routeId) return {};
    if (!loaderData) return { meta: [{ title: "Прокат — Adjara Peak" }] };
    return rentalHead(loaderData);
  },
  notFoundComponent: RentalCategoryNotFound,
  component: RentalsCategoryPage,
});

function RentalCategoryNotFound() {
  const { lang } = useLanguage();
  const text = RENT_CATEGORY_NOT_FOUND_TEXT[lang];
  return (
    <div className="min-h-screen">
      <Header />
      <div className="pt-32 section-padding text-center">
        <h1 className="font-display text-4xl font-bold mb-4">{text.title}</h1>
        <Link to="/rent" className="underline">{text.back}</Link>
      </div>
      <Footer />
    </div>
  );
}

function RentalsCategoryPage() {
  const childMatches = useChildMatches();
  const data = Route.useLoaderData();
  if (childMatches.length > 0) return <Outlet />;
  return (
    <CatalogPage
      kind="rentals"
      groups={data.groups}
      group={data.group}
      categories={data.categories}
      subsByCat={data.subsByCat}
      activeCategory={data.activeCategory}
      activeSubcategory={null}
      items={data.items}
    />
  );
}
