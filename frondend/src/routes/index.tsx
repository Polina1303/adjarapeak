import { SALES_TEXT } from "@/lib/sales-text";
import { useLanguage } from "@/lib/i18n";
import { socialMetadata } from "@/lib/seo-content";
import { firstHeroImage } from "@/lib/home-hero";
import { LocalizedSeo } from "@/components/LocalizedSeo";
import { HomeProductSelection } from "@/components/HomeProductSelection";
import { sortHomeGroups } from "@/lib/home-selection";
// import { EcosystemStrip } from "@/components/EcosystemStrip";
import { Await, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Header } from "@/components/Header";
import { HeroCarousel } from "@/components/HeroCarousel";
import { WinterHighlights } from "@/components/WinterHighlights";
import { SKI_SEASON } from "@/lib/winter-trips";
import { GiftCardSection } from "@/components/GiftCardSection";
import { HomeOffers } from "@/components/HomeOffers";
import { FeaturedBrands } from "@/components/FeaturedBrands";
import { Footer } from "@/components/Footer";
import {
  getHomeSalesSelections,
  listShopGroups,
  listRentalGroups,
} from "@/lib/catalog.functions";
import { ADJARA_PEAK_LOCAL_BUSINESS_SCHEMA, canonicalLink } from "@/lib/seo";

const ActivityCategories = lazy(() =>
  import("@/components/ActivityCategories").then((m) => ({
    default: m.ActivityCategories,
  })),
);
const RentalSection = lazy(() =>
  import("@/components/RentalSection").then((m) => ({
    default: m.RentalSection,
  })),
);
const NewArrivals = lazy(() =>
  import("@/components/NewArrivals").then((m) => ({ default: m.NewArrivals })),
);
const WinterServicePromo = lazy(() =>
  import("@/components/WinterServicePromo").then((m) => ({
    default: m.WinterServicePromo,
  })),
);
// const BikeServicePromo = lazy(() =>
//   import("@/components/BikeServicePromo").then((m) => ({
//     default: m.BikeServicePromo,
//   })),
// );
const ClimbingPromo = lazy(() =>
  import("@/components/ClimbingPromo").then((m) => ({
    default: m.ClimbingPromo,
  })),
);
const StoreSection = lazy(() =>
  import("@/components/StoreSection").then((m) => ({
    default: m.StoreSection,
  })),
);

export const Route = createFileRoute("/")({
  staleTime: 5 * 60 * 1000,
  // The first screen is static. Stream catalog data below it instead of blocking hero rendering.
  loader: () => ({
    content: Promise.all([
      listShopGroups(),
      listRentalGroups(),
      getHomeSalesSelections().catch(() => ({ ski: [], fitness: [] })),
    ]).then(([groups, rentalGroups, selections]) => ({
      groups: sortHomeGroups(groups),
      rentalGroups: [...rentalGroups].sort(
        (a, b) =>
          Number(b.slug === "skiRental") - Number(a.slug === "skiRental"),
      ),
      selections,
    })),
  }),
  head: () => ({
    meta: [
      ...socialMetadata(SALES_TEXT.RU.metaTitle, SALES_TEXT.RU.metaDescription),
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(ADJARA_PEAK_LOCAL_BUSINESS_SCHEMA),
      },
    ],
    links: [
      canonicalLink("/"),
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/RoadRadio-Bold.woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/RoadRadio-Light.woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "image",
        href: firstHeroImage.src,
        imageSrcSet: firstHeroImage.srcSet,
        imageSizes: firstHeroImage.sizes,
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { lang } = useLanguage();
  const seo = SALES_TEXT[lang];
  const { content } = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background">
      <LocalizedSeo title={seo.metaTitle} description={seo.metaDescription} />
      <Header />
      <div className="pt-16 lg:pt-18">
        <HeroCarousel />
        {SKI_SEASON && <WinterHighlights />}
        <GiftCardSection />
        {/* <EcosystemStrip /> */}
        <Suspense fallback={<div className="min-h-screen" aria-hidden />}>
          <Await promise={content}>
            {({ groups, rentalGroups, selections }) => (
              <>
                <HomeProductSelection products={selections.ski} kind="ski" />
                <ActivityCategories groups={groups} />
                <HomeProductSelection
                  products={selections.fitness}
                  kind="fitness"
                />
                <RentalSection groups={rentalGroups} />
                <HomeOffers />
                <NewArrivals />
                {SKI_SEASON && <WinterServicePromo />}
                {/* <BikeServicePromo /> */}
                <ClimbingPromo />
                <StoreSection />
                <FeaturedBrands />
              </>
            )}
          </Await>
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
