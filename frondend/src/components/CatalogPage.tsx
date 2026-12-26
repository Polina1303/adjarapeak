import { catalogPath, skiRentalSeo } from "@/lib/catalog-seo";
import { LocalizedSeo } from "@/components/LocalizedSeo";
import { CategorySeoContent } from "@/components/CategorySeoContent";
import { WinterGuideLinks } from "@/components/WinterGuideLinks";
import { ShoppingGuideLinks } from "@/components/ShoppingGuideLinks";
import { catalogShoppingTopics } from "@/lib/shopping-pages";
import { getCategorySeo } from "@/lib/category-seo";
import { alpineCategoryTitle } from "@/lib/alpine-catalog";
import { breadcrumbSchema, jsonLd } from "@/lib/seo-content";
import { absoluteSiteUrl } from "@/lib/seo";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, LayoutGrid, LoaderCircle, ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogSidebar } from "@/components/CatalogSidebar";
import { CatalogToolbar, type SortKey } from "@/components/CatalogToolbar";
import { ComparisonBar, ComparisonFilter } from "@/components/CatalogComparison";
import { useComparison } from "@/hooks/use-comparison";
import { TentRentalFilters } from "@/components/TentRentalFilters";
import { WeekendPickup } from "@/components/WeekendPickup";
import { RentalWeekendOffer, SKI_RENTAL_CATEGORY_SLUGS } from "@/components/RentalWeekendOffer";
import {
  EVENING_RENTAL_CATEGORY_SLUGS,
  RentalEveningOffer,
} from "@/components/RentalEveningOffer";
import { ProductGrid } from "@/components/ProductGrid";
import { PetzlOrderOffer } from "@/components/PetzlOrderOffer";
import { KidsRollerOffer, KIDS_ROLLER_OFFER_TEXT } from "@/components/KidsRollerOffer";
import { isKidsRollerOfferProduct, KIDS_ROLLER_CATALOG_PARAMS, KIDS_ROLLER_OFFER } from "@/lib/kids-roller-offer";
import { RentalGrid } from "@/components/RentalGrid";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCatalogTranslations } from "@/lib/catalog-translations";
import { CATALOG_UI_TEXT } from "@/lib/catalog-ui-text";
import { getDisplayPrice } from "@/lib/discount";
import { compareProductsNewestFirst } from "@/lib/product-order";
import {
  searchRentalItems,
  searchShopProducts,
  type ShopGroup,
  type ShopCategory,
  type ShopSubcategory,
  type ShopProduct,
  type RentalGroup,
  type RentalCategory,
  type RentalItem,
} from "@/lib/catalog.functions";
import { useLanguage } from "@/lib/i18n";
import {
  getTentCapacity,
  getTentLayer,
  type TentCapacityFilter,
  type TentLayerFilter,
} from "@/lib/tent-filters";

const INITIAL_VISIBLE_COUNT = 36;
const SEARCH_DEBOUNCE_MS = 350;
const CATALOG_SEARCH_PARAM = "q";

function getCatalogSearchFromUrl() {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get(CATALOG_SEARCH_PARAM) ?? "";
}

function replaceCatalogSearchInUrl(value: string) {
  if (typeof window === "undefined") return;
  const nextUrl = new URL(window.location.href);
  const trimmed = value.trim();
  if (trimmed) {
    nextUrl.searchParams.set(CATALOG_SEARCH_PARAM, trimmed);
  } else {
    nextUrl.searchParams.delete(CATALOG_SEARCH_PARAM);
  }
  window.history.replaceState(window.history.state, "", nextUrl);
}

const CATALOG_PAGE_TEXT = {
  RU: {
    back: "Назад",
    home: "Главная",
    shop: "Магазин",
    rental: "Прокат",
    categories: "Категории",
    allCategories: "Все категории",
    allItems: "Все товары",
    allInCategory: "Все в категории",
    scrollLeft: "Прокрутить категории влево",
    scrollRight: "Прокрутить категории вправо",
  },
  EN: {
    back: "Back",
    home: "Home",
    shop: "Shop",
    rental: "Rental",
    categories: "Categories",
    allCategories: "All categories",
    allItems: "All products",
    allInCategory: "All in category",
    scrollLeft: "Scroll categories left",
    scrollRight: "Scroll categories right",
  },
  GE: {
    back: "უკან",
    home: "მთავარი",
    shop: "მაღაზია",
    rental: "ქირაობა",
    categories: "კატეგორიები",
    allCategories: "ყველა კატეგორია",
    allItems: "ყველა პროდუქტი",
    allInCategory: "ყველა კატეგორიაში",
    scrollLeft: "კატეგორიების მარცხნივ გადახვევა",
    scrollRight: "კატეგორიების მარჯვნივ გადახვევა",
  },
} as const;

const SHOP_GROUP_TAB_CONFIG = [
  { key: "sale", groupSlug: "sale" },
  { key: "alpinesking", groupSlug: "alpinesking" },
  { key: "winterSports", groupSlug: "winterSports" },
  { key: "cyclingRoller", groupSlug: "cyclingRoller" },
  { key: "boards", groupSlug: "boards" },
  { key: "clothesAndShoes", groupSlug: "clothesAndShoes" },
  { key: "martial", groupSlug: "martial" },
  { key: "tourismCamping", groupSlug: "tourismCamping" },
  { key: "food", groupSlug: "food" },
  { key: "sports", groupSlug: "sports" },
  { key: "fitness", groupSlug: "fitness" },
  { key: "swimmingSup", groupSlug: "swimmingSup" },
  { key: "climbing", groupSlug: "climbing" },
] as const;

type ShopProps = {
  kind: "shop";
  groups: ShopGroup[];
  group: ShopGroup;
  categories: ShopCategory[];
  subsByCat: Record<string, ShopSubcategory[]>;
  activeCategory: ShopCategory | null;
  activeSubcategory: ShopSubcategory | null;
  products: ShopProduct[];
};

type RentalProps = {
  kind: "rentals";
  groups: RentalGroup[];
  group: RentalGroup;
  categories: RentalCategory[];
  subsByCat: Record<string, ShopSubcategory[]>;
  activeCategory: RentalCategory | null;
  activeSubcategory: ShopSubcategory | null;
  items: RentalItem[];
};

export function CatalogPage(props: ShopProps | RentalProps) {
  const { lang } = useLanguage();
  const catalogTranslations = useCatalogTranslations(lang);
  const catalogUi = CATALOG_UI_TEXT[lang];
  const pageText = CATALOG_PAGE_TEXT[lang];
  const offerText = KIDS_ROLLER_OFFER_TEXT[lang];
  const routeSearch = useSearch({ strict: false });
  const isShop = props.kind === "shop";
  const comparison = useComparison(props);
  const selectedIds = comparison.onlySelected ? comparison.ids : null;
  const isSnowboardCategory = isShop && props.group.slug === "alpinesking" &&
    props.activeCategory?.slug === "snowboardsky";
  const isRollerCategory = props.kind === "shop" &&
    props.group.slug === KIDS_ROLLER_CATALOG_PARAMS.group &&
    props.activeCategory?.slug === KIDS_ROLLER_CATALOG_PARAMS.category &&
    (!props.activeSubcategory || props.activeSubcategory.slug === "roller");
  const kidsOfferActive = isRollerCategory && routeSearch.offer === KIDS_ROLLER_OFFER;
  const [search, setSearch] = useState(getCatalogSearchFromUrl);
  const [sort, setSort] = useState<SortKey>("default");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [tentLayer, setTentLayer] = useState<TentLayerFilter | null>(null);
  const [tentCapacity, setTentCapacity] = useState<TentCapacityFilter | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [debouncedGlobalSearch, setDebouncedGlobalSearch] = useState("");
  const [globalSearchProducts, setGlobalSearchProducts] = useState<ShopProduct[]>([]);
  const [globalSearchItems, setGlobalSearchItems] = useState<RentalItem[]>([]);
  const [globalSearchLoading, setGlobalSearchLoading] = useState(false);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const update = () => {
      setCanScrollLeft(el.scrollLeft > 4);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [props.groups.length]);

  const scrollTabs = (dir: -1 | 1) => {
    const el = tabsRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const trimmedSearch = search.trim();
  const shouldSearchWholeCatalog = trimmedSearch.length >= 3;
  const isWholeCatalogSearchActive = shouldSearchWholeCatalog && debouncedGlobalSearch.length >= 3;
  const navigate = useNavigate();
  const showsTentFilters =
    !isShop &&
    props.group.slug === "tourismRental" &&
    props.activeCategory?.slug === "rentTent";

  useEffect(() => {
    if (showsTentFilters) return;
    setTentLayer(null);
    setTentCapacity(null);
  }, [showsTentFilters]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    replaceCatalogSearchInUrl(value);
  };

  useEffect(() => {
    if (!shouldSearchWholeCatalog) {
      setDebouncedGlobalSearch("");
      setGlobalSearchProducts([]);
      setGlobalSearchItems([]);
      setGlobalSearchLoading(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebouncedGlobalSearch(trimmedSearch);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [shouldSearchWholeCatalog, trimmedSearch]);

  useEffect(() => {
    if (debouncedGlobalSearch.length < 3) return;

    let cancelled = false;
    setGlobalSearchLoading(true);

    const searchPromise = isShop
      ? searchShopProducts({ data: { q: debouncedGlobalSearch, limit: 100 } })
      : searchRentalItems({ data: { q: debouncedGlobalSearch, limit: 100 } });

    searchPromise
      .then((results) => {
        if (cancelled) return;
        if (isShop) {
          setGlobalSearchProducts(results as ShopProduct[]);
        } else {
          setGlobalSearchItems(results as RentalItem[]);
        }
      })
      .catch(() => {
        if (cancelled) return;
        if (isShop) {
          setGlobalSearchProducts([]);
        } else {
          setGlobalSearchItems([]);
        }
      })
      .finally(() => {
        if (!cancelled) setGlobalSearchLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isShop, debouncedGlobalSearch]);

  const filteredProducts = useMemo(() => {
    if (!isShop) return [] as ShopProduct[];
    let arr = (isWholeCatalogSearchActive ? globalSearchProducts : props.products).slice();
    if (kidsOfferActive) arr = arr.filter(isKidsRollerOfferProduct);
    if (selectedIds) arr = arr.filter((p) => selectedIds.includes(p.id));
    if (onlyAvailable) arr = arr.filter((p) => p.in_stock);
    if (sort === "price-asc")
      arr.sort((a, b) => getDisplayPrice(a.price, a.sale_price) - getDisplayPrice(b.price, b.sale_price));
    else if (sort === "price-desc")
      arr.sort((a, b) => getDisplayPrice(b.price, b.sale_price) - getDisplayPrice(a.price, a.sale_price));
    else if (sort === "newest")
      arr.sort(compareProductsNewestFirst);
    else if (isSnowboardCategory && !isWholeCatalogSearchActive)
      // Keep the configured order within each availability group.
      arr.sort((a, b) => Number(b.in_stock && b.price > 0) - Number(a.in_stock && a.price > 0));
    return arr;
  }, [isSnowboardCategory, globalSearchProducts, isShop, isWholeCatalogSearchActive, kidsOfferActive, onlyAvailable, props, selectedIds, sort]);

  const filteredItems = useMemo(() => {
    if (isShop) return [] as RentalItem[];
    let arr = (isWholeCatalogSearchActive ? globalSearchItems : (props as RentalProps).items).slice();
    if (selectedIds) arr = arr.filter((item) => selectedIds.includes(item.id));
    if (onlyAvailable) arr = arr.filter((p) => p.available);
    if (showsTentFilters && tentLayer) {
      arr = arr.filter((item) => getTentLayer(item) === tentLayer);
    }
    if (showsTentFilters && tentCapacity) {
      arr = arr.filter((item) => getTentCapacity(item) === tentCapacity);
    }
    if (sort === "price-asc")
      arr.sort(
        (a, b) =>
          getDisplayPrice(a.price_per_day, a.sale_price_per_day) -
          getDisplayPrice(b.price_per_day, b.sale_price_per_day),
      );
    else if (sort === "price-desc")
      arr.sort(
        (a, b) =>
          getDisplayPrice(b.price_per_day, b.sale_price_per_day) -
          getDisplayPrice(a.price_per_day, a.sale_price_per_day),
      );
    else if (sort === "newest")
      arr.sort(compareProductsNewestFirst);
    return arr;
  }, [
    globalSearchItems,
    isShop,
    isWholeCatalogSearchActive,
    props,
    selectedIds,
    sort,
    onlyAvailable,
    showsTentFilters,
    tentLayer,
    tentCapacity,
  ]);

  const count = isShop ? filteredProducts.length : filteredItems.length;
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const visibleItems = filteredItems.slice(0, visibleCount);
  const hasMore = count > visibleCount;
  const isSkiRental = !isShop && props.group.slug === "skiRental";
  const skiSeo = isSkiRental && !props.activeCategory ? skiRentalSeo[lang] : null;
  const groupSeo = isShop && !props.activeCategory ? getCategorySeo(props.group.slug,lang) : null;
  const groupTitle = catalogTranslations.group(props.kind, props.group.slug, props.group.title);
  const translateCategoryTitle = (category: ShopCategory | RentalCategory) =>
    catalogTranslations.category(props.kind, props.group.slug, category.slug, category.title);
  const translateSubcategoryTitle = (
    category: ShopCategory | RentalCategory,
    subcategory: ShopSubcategory,
  ) =>
    catalogTranslations.subcategory(
      props.kind,
      props.group.slug,
      category.slug,
      subcategory.slug,
      subcategory.title,
    );
  const activeCategoryTitle = props.activeCategory
    ? translateCategoryTitle(props.activeCategory)
    : null;
  const categoryHeading = isShop && lang === "RU" && props.activeCategory
    ? alpineCategoryTitle(props.group.slug, props.activeCategory.slug) ?? activeCategoryTitle
    : activeCategoryTitle;
  const activeSubcategoryTitle =
    props.activeCategory && props.activeSubcategory
      ? translateSubcategoryTitle(props.activeCategory, props.activeSubcategory)
      : null;
  const groupTabs = useMemo(() => {
    if (!isShop) {
      return props.groups.map((group) => ({
        key: group.id,
        label: catalogTranslations.group("rentals", group.slug, group.title),
        groupSlug: group.slug,
        group,
      }));
    }

    const bySlug = new Map(props.groups.map((group) => [group.slug, group]));
    return SHOP_GROUP_TAB_CONFIG.map((tab) => {
      const group = bySlug.get(tab.groupSlug);
      if (!group) return null;
      return {
        ...tab,
        label:
          tab.groupSlug === "sale"
            ? catalogTranslations.sale()
            : catalogTranslations.group("shop", group.slug, group.title),
        group,
      };
    }).filter((tab): tab is NonNullable<typeof tab> => Boolean(tab));
  }, [catalogTranslations, isShop, props.groups]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [
    search,
    sort,
    comparison.onlySelected,
    onlyAvailable,
    tentLayer,
    tentCapacity,
    kidsOfferActive,
    props.group.id,
    props.activeCategory?.id,
    props.activeSubcategory?.id,
  ]);

  const isTourismSection = isShop && props.group.slug === "tourismCamping";
  const showsKidsOffer = isRollerCategory ||
    (isShop && props.group.slug === KIDS_ROLLER_CATALOG_PARAMS.group && !props.activeCategory);
  const showsEveningOffer =
    props.kind === "rentals" &&
    props.group.slug === "sportsRental" &&
    (!props.activeCategory || EVENING_RENTAL_CATEGORY_SLUGS.has(props.activeCategory.slug));
  const showsSkiOffer = isSkiRental &&
    (!props.activeCategory || SKI_RENTAL_CATEGORY_SLUGS.has(props.activeCategory.slug));
  const activeCategorySubcategories = props.activeCategory
    ? props.subsByCat[props.activeCategory.id] ?? []
    : [];

  const kind = isShop ? "sale" : "rent";
  const breadcrumbs = [
    { name: pageText.home, url: absoluteSiteUrl("/") },
    { name: isShop ? pageText.shop : pageText.rental, url: absoluteSiteUrl(`/${kind}`) },
    { name: groupTitle, url: absoluteSiteUrl(catalogPath(kind, { group: props.group })) },
  ];
  if (props.activeCategory) {
    breadcrumbs.push({
      name: activeCategoryTitle ?? props.activeCategory.title,
      url: absoluteSiteUrl(catalogPath(kind, { group: props.group, activeCategory: props.activeCategory })),
    });
  }
  if (props.activeSubcategory) {
    breadcrumbs.push({
      name: activeSubcategoryTitle ?? props.activeSubcategory.title,
      url: absoluteSiteUrl(catalogPath(kind, props)),
    });
  }
  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(breadcrumbSchema(breadcrumbs))}} />
      <Header />
      <main className="pt-24 pb-20 section-padding">
        <div className="max-w-7xl mx-auto">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined" && window.history.length > 1) {
                window.history.back();
              } else {
                navigate({ to: isShop ? "/sale" : "/rent" });
              }
            }}
            className="lg:hidden inline-flex items-center gap-2 text-sm font-body text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            {pageText.back}
          </button>
          {/* Breadcrumb */}
          <nav className="hidden lg:flex items-center gap-2 text-sm font-body text-muted-foreground mb-4 flex-wrap">
            <Link to="/" className="hover:text-foreground transition-colors">
              {pageText.home}
            </Link>
            <span>/</span>
            <Link
              to={isShop ? "/sale" : "/rent"}
              className="hover:text-foreground transition-colors"
            >
              {isShop ? pageText.shop : pageText.rental}
            </Link>
            <span>/</span>
            {props.activeCategory ? (
              isShop ? (
                <Link
                  to={props.group.slug === "tourismCamping" ? "/tourismCamping" : "/sale/$group"}
                  params={props.group.slug === "tourismCamping" ? undefined : { group: props.group.slug }}
                  className="hover:text-foreground transition-colors"
                >
                  {groupTitle}
                </Link>
              ) : (
                <Link
                  to="/rent/$group"
                  params={{ group: props.group.slug }}
                  className="hover:text-foreground transition-colors"
                >
                  {groupTitle}
                </Link>
              )
            ) : (
              <span className="text-foreground">{groupTitle}</span>
            )}
            {props.activeCategory && (
              <>
                <span>/</span>
                {props.activeSubcategory ? (
                  isShop ? (
                    <Link
                      to="/sale/$group/$category"
                      params={{ group: props.group.slug, category: props.activeCategory.slug }}
                      className="hover:text-foreground transition-colors"
                    >
                      {activeCategoryTitle}
                    </Link>
                  ) : (
                    <Link
                      to="/rent/$group/$category"
                      params={{ group: props.group.slug, category: props.activeCategory.slug }}
                      className="hover:text-foreground transition-colors"
                    >
                      {activeCategoryTitle}
                    </Link>
                  )
                ) : (
                  <span className="text-foreground">{activeCategoryTitle}</span>
                )}
              </>
            )}
          </nav>

          {/* Group tabs */}
          {groupTabs.length > 1 && (
            <div className="relative mb-8 border-b border-border">
              {canScrollLeft && (
                <>
                  <button
                    type="button"
                    aria-label={pageText.scrollLeft}
                    onClick={() => scrollTabs(-1)}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-20 hidden sm:flex items-center justify-center h-8 w-8 rounded-full bg-background border border-border shadow-sm hover:bg-secondary transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 z-10 hidden sm:block bg-gradient-to-r from-background to-transparent transition-opacity duration-300 opacity-100" />
                </>
              )}
              {canScrollRight && (
                <>
                  <button
                    type="button"
                    aria-label={pageText.scrollRight}
                    onClick={() => scrollTabs(1)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-20 hidden sm:flex items-center justify-center h-8 w-8 rounded-full bg-background border border-border shadow-sm hover:bg-secondary transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 z-10 hidden sm:block bg-gradient-to-l from-background to-transparent transition-opacity duration-300 opacity-100" />
                </>
              )}
              <div
                ref={tabsRef}
                className="flex gap-1 sm:gap-2 overflow-x-auto overscroll-x-contain scrollbar-hide scroll-smooth"
              >
                {groupTabs.map((tab) => {
                  const active = tab.group.id === props.group.id;
                  const inner = (
                    <span
                      className={`relative inline-block px-3 sm:px-4 py-3 text-[10px] sm:text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                        active
                          ? "text-ember"
                          : "text-foreground/60 hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                      {active && (
                        <motion.span
                          layoutId={`tab-underline-${props.kind}`}
                          className="absolute left-2 right-2 -bottom-px h-[3px] bg-ember rounded-full"
                        />
                      )}
                    </span>
                  );

                  return isShop && tab.groupSlug === "tourismCamping" ? (
                    <Link
                      key={tab.key}
                      to="/tourismCamping"
                      className="shrink-0"
                    >
                      {inner}
                    </Link>
                  ) : isShop && tab.groupSlug === "sale" ? (
                    <Link
                      key={tab.key}
                      to="/sale/sale"
                      className="shrink-0"
                    >
                      {inner}
                    </Link>
                  ) : isShop ? (
                    <Link
                      key={tab.key}
                      to="/sale/$group"
                      params={{ group: tab.groupSlug }}
                      className="shrink-0"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <Link
                      key={tab.key}
                      to="/rent/$group"
                      params={{ group: tab.groupSlug }}
                      className="shrink-0"
                    >
                      {inner}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            <aside className="hidden lg:block shrink-0">
              <CatalogSidebar
                kind={props.kind}
                groupSlug={props.group.slug}
                groupTitle={groupTitle}
                categories={props.categories}
                subsByCat={props.subsByCat}
                activeCategorySlug={props.activeCategory?.slug}
                activeSubcategorySlug={props.activeSubcategory?.slug}
                allItemsLabel={pageText.allItems}
                translateCategory={translateCategoryTitle}
                translateSubcategory={translateSubcategoryTitle}
              />
            </aside>
            <div className="flex-1 min-w-0 flex flex-col gap-6">
              <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground uppercase tracking-wide">
                {skiSeo?.h1 ?? groupSeo?.h1 ?? activeSubcategoryTitle ?? categoryHeading ?? groupTitle}
              </h1>
              {skiSeo && (
                <LocalizedSeo title={`${skiSeo.h1} — Adjara Peak`} description={skiSeo.description} />
              )}
              <p className="mt-2 text-xs font-body text-muted-foreground">
                {isWholeCatalogSearchActive && globalSearchLoading ? (
                  <>{catalogUi.searchingQuery(debouncedGlobalSearch)}</>
                ) : isWholeCatalogSearchActive ? (
                  <>{catalogUi.searchResults(count, debouncedGlobalSearch)}</>
                ) : (
                  <>{catalogUi.itemCount(count)}</>
                )}
              </p>
            </div>

            {showsSkiOffer && <RentalWeekendOffer variant="overview" />}
            {isSkiRental && <WeekendPickup />}
            {showsEveningOffer && <RentalEveningOffer />}

            {isShop && props.group.slug === "climbing" && <PetzlOrderOffer />}

            {showsKidsOffer && <KidsRollerOffer compact active={kidsOfferActive} />}

            {isRollerCategory && (
              <nav aria-label={offerText.title} data-no-translate className="flex flex-wrap gap-2">
                {[false, true].map((offer) => (
                  <Link
                    key={String(offer)}
                    to="/sale/$group/$category"
                    params={KIDS_ROLLER_CATALOG_PARAMS}
                    search={{ offer: offer ? KIDS_ROLLER_OFFER : undefined }}
                    aria-current={kidsOfferActive === offer ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center justify-center rounded-full border px-4 py-2 text-center font-body text-xs font-bold leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${kidsOfferActive === offer ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"}`}
                  >
                    {offer ? offerText.offer : offerText.all}
                  </Link>
                ))}
              </nav>
            )}

            {isTourismSection &&
              props.activeCategory &&
              activeCategorySubcategories.length > 0 && (
                <section
                  aria-label={pageText.categories}
                  className="lg:hidden -mx-1 overflow-x-auto px-1 pb-1 scrollbar-hide"
                >
                  <div className="flex w-max gap-2">
                    <Link
                      to="/sale/$group/$category"
                      params={{
                        group: props.group.slug,
                        category: props.activeCategory.slug,
                      }}
                      className={`inline-flex h-11 items-center rounded-full border px-4 font-body text-xs uppercase tracking-wider transition-colors touch-manipulation ${
                        !props.activeSubcategory
                          ? "border-ember bg-ember text-ember-foreground"
                          : "border-border bg-background text-foreground"
                      }`}
                    >
                      {pageText.allInCategory}
                    </Link>
                    {activeCategorySubcategories.map((subcategory) => (
                      <Link
                        key={subcategory.id}
                        to="/sale/$group/$category/$subcategory"
                        params={{
                          group: props.group.slug,
                          category: props.activeCategory!.slug,
                          subcategory: subcategory.slug,
                        }}
                        className={`inline-flex h-11 items-center rounded-full border px-4 font-body text-xs uppercase tracking-wider transition-colors touch-manipulation ${
                          props.activeSubcategory?.id === subcategory.id
                            ? "border-ember bg-ember text-ember-foreground"
                            : "border-border bg-background text-foreground"
                        }`}
                      >
                        {translateSubcategoryTitle(props.activeCategory!, subcategory)}
                      </Link>
                    ))}
                  </div>
                </section>
              )}

            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="lg:hidden inline-flex items-center gap-2 self-start h-11 px-5 rounded-full border border-border text-sm font-body uppercase tracking-wider text-foreground hover:border-ember transition-colors touch-manipulation"
                >
                  <LayoutGrid className="h-4 w-4" />
                  {pageText.allCategories}
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[92vw] max-w-md overflow-y-auto">
                <SheetHeader>
                  <SheetTitle className="font-display uppercase tracking-wide">
                    {pageText.categories}
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-4">
                  <CatalogSidebar
                    kind={props.kind}
                    groupSlug={props.group.slug}
                    groupTitle={groupTitle}
                    categories={props.categories}
                    subsByCat={props.subsByCat}
                    activeCategorySlug={props.activeCategory?.slug}
                    activeSubcategorySlug={props.activeSubcategory?.slug}
                    allItemsLabel={pageText.allItems}
                    onNavigate={() => setFiltersOpen(false)}
                    translateCategory={translateCategoryTitle}
                    translateSubcategory={translateSubcategoryTitle}
                  />
                </div>
              </SheetContent>
            </Sheet>

            <div className="flex-1 min-w-0">
              <CatalogToolbar
                search={search}
                onSearchChange={handleSearchChange}
                searchPlaceholder={isShop ? catalogUi.searchShop : catalogUi.searchRental}
                sort={sort}
                onSortChange={setSort}
                onlyAvailable={onlyAvailable}
                onAvailableChange={setOnlyAvailable}
                availabilityLabel={isShop ? catalogUi.inStock : catalogUi.available}
                count={count}
                loading={globalSearchLoading && isWholeCatalogSearchActive}
              >
                <ComparisonFilter comparison={comparison} />
              </CatalogToolbar>

              {showsTentFilters && (
                <TentRentalFilters
                  layer={tentLayer}
                  capacity={tentCapacity}
                  onLayerChange={setTentLayer}
                  onCapacityChange={setTentCapacity}
                />
              )}

              {isShop ? (
                globalSearchLoading && isWholeCatalogSearchActive ? (
                  <SearchLoadingState text={catalogUi.searchingProducts} />
                ) : (
                  <ProductGrid
                    products={visibleProducts}
                    categoryLabel={activeCategoryTitle ?? groupTitle}
                    analyticsCategory={props.group.slug}
                    comparison={comparison.enabled ? comparison : undefined}
                  />
                )
              ) : globalSearchLoading && isWholeCatalogSearchActive ? (
                <SearchLoadingState text={catalogUi.searchingProducts} />
              ) : (
                <RentalGrid items={visibleItems} comparison={comparison.enabled ? comparison : undefined} />
              )}
              <ComparisonBar comparison={comparison} />
              {hasMore && (
                <div className="mt-8 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((current) => current + INITIAL_VISIBLE_COUNT)}
                    className="h-11 rounded-lg border border-border px-6 font-body text-sm uppercase tracking-wider text-foreground transition-colors hover:border-ember"
                  >
                    {catalogUi.showMore}
                  </button>
                  <p className="text-xs font-body uppercase tracking-wider text-muted-foreground">
                    {catalogUi.shownOf(Math.min(visibleCount, count), count)}
                  </p>
                </div>
              )}
              {groupSeo && <CategorySeoContent group={props.group.slug} />}
              <ShoppingGuideLinks topics={catalogShoppingTopics(props.group.slug, props.activeCategory?.slug)} />
              {!props.activeCategory && (isSkiRental || (isShop && props.group.slug === "alpinesking")) && (
                <WinterGuideLinks topics={isSkiRental
                  ? ["goderdzi-ski-rental", "goderdzi-transfer", "goderdzi-private", "batumi-to-goderdzi"]
                  : ["batumi-ski-shop", "goderdzi-ski-rental"]} />
              )}
            </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function SearchLoadingState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center font-body text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="h-7 w-7 animate-spin text-ember" />
      <p>{text}</p>
    </div>
  );
}
