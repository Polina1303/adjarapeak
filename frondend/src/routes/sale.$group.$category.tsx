import { socialMetadata } from "@/lib/seo-content";
import { catalogPath } from "@/lib/catalog-seo";
import { alpineCategoryTitle } from "@/lib/alpine-catalog";
import { createFileRoute, Link, notFound, Outlet, useChildMatches } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogPage } from "@/components/CatalogPage";
import { getShopGroupView } from "@/lib/catalog.functions";
import { resolveImage } from "@/lib/catalog-image";
import { canonicalLink } from "@/lib/seo";
import { validateKidsRollerOfferSearch } from "@/lib/kids-roller-offer";

export const Route = createFileRoute("/sale/$group/$category")({
  validateSearch: validateKidsRollerOfferSearch,
  staleTime: 5 * 60 * 1000,
  loader: async ({ params }) => {
    const data = await getShopGroupView({
      data: { groupSlug: params.group, categorySlug: params.category },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData, matches, match }) => {
    if (matches.at(-1)?.routeId !== match.routeId) return {};
    if (!loaderData) return { meta: [{ title: "Магазин — Adjara Peak" }] };
    const cat = alpineCategoryTitle(loaderData.group.slug, loaderData.activeCategory?.slug ?? "")
      ?? loaderData.activeCategory?.title ?? "";
    const snowboards = loaderData.group.slug === "alpinesking" &&
      loaderData.activeCategory?.slug === "snowboardsky";
    const title = snowboards ? "Купить сноуборд в Батуми — Adjara Peak" : `${cat} — купить в Батуми | Adjara Peak`;
    const description = snowboards
      ? "Сноуборды TERRO в Батуми для карвинга, фристайла и катания по трассам. Сравните цены, ростовки и наличие в магазине Adjara Peak."
      : `${cat} в магазине Adjara Peak в Батуми. Сравните цены и наличие, выберите товар для самовывоза или доставки.`;
    const canonicalPath = catalogPath("sale", loaderData);
    return {
      meta: [
        ...socialMetadata(title, description),
        { property: "og:image", content: resolveImage(loaderData.activeCategory?.image ?? loaderData.group.image) },
      ],
      links: [canonicalLink(canonicalPath)],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen">
      <Header />
      <div className="pt-32 section-padding text-center">
        <h1 className="font-display text-4xl font-bold mb-4">Категория не найдена</h1>
        <Link to="/sale" className="underline">Назад в магазин</Link>
      </div>
      <Footer />
    </div>
  ),
  component: ShopCategoryPage,
});

function ShopCategoryPage() {
  const childMatches = useChildMatches();
  const data = Route.useLoaderData();
  if (childMatches.length > 0) return <Outlet />;
  return (
    <CatalogPage
      kind="shop"
      groups={data.groups}
      group={data.group}
      categories={data.categories}
      subsByCat={data.subsByCat}
      activeCategory={data.activeCategory}
      activeSubcategory={null}
      products={data.products}
    />
  );
}
