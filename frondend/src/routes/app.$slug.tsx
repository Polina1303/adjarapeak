import { PhotoFrame } from "@/components/PhotoFrame";
import { PhotoThumbnails } from "@/components/PhotoThumbnails";
import { catalogPhotos, clampPhotoPan } from "@/lib/catalog-photos";
import { LocalizedSeo } from "@/components/LocalizedSeo";
import { productMetadata, socialMetadata } from "@/lib/seo-content";
import { ProductAvailability } from "@/components/ProductAvailability";
import { ItemComparison } from "@/components/CatalogComparison";
import { DeliveryTermsDisclosure } from "@/components/DeliveryTermsDisclosure";
import { SALES_TEXT } from "@/lib/sales-text";
import { formatPrice } from "@/lib/price";
import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Check,
  ArrowLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  getShopProductBySlug,
  getRentalItemBySlug,
} from "@/lib/catalog.functions";
import { resolveCatalogImage, catalogImageProps } from "@/lib/catalog-image";
import { addToCart, useIsInCart } from "@/lib/cart";
import { ProductCarousel } from "@/components/ProductCarousel";
import { RentalCarousel } from "@/components/RentalCarousel";
import {
  CatalogColorPicker,
  catalogColorLabel,
} from "@/components/CatalogColorPicker";
import {
  getDiscountPercent,
  getDisplayPrice,
  getSalePrice,
} from "@/lib/discount";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { absoluteSiteUrl, canonicalLink } from "@/lib/seo";
import { useLanguage, type Lang } from "@/lib/i18n";
import { RentalWeekendOffer, SKI_RENTAL_CATEGORY_SLUGS } from "@/components/RentalWeekendOffer";
import {
  EVENING_RENTAL_CATEGORY_SLUGS,
  RentalEveningOffer,
} from "@/components/RentalEveningOffer";
import { LoadingImage } from "@/components/LoadingIndicator";
import { KidsRollerGiftNote } from "@/components/KidsRollerOffer";
import { isKidsRollerOfferProduct } from "@/lib/kids-roller-offer";
import { useCatalogTranslations } from "@/lib/catalog-translations";
import { RentalRulesDisclosure } from "@/components/RentalRulesPanel";

type LoaderData =
  | { kind: "product"; data: Awaited<ReturnType<typeof getShopProductBySlug>> }
  | { kind: "rental"; data: Awaited<ReturnType<typeof getRentalItemBySlug>> };

const BIKE_RENTAL_EXTRAS_TEXT: Record<
  Lang,
  { title: string; items: string; included: string }
> = {
  RU: {
    title: "При аренде велосипеда дополнительно выдаём:",
    items: "флягу для воды, замок и шлем.",
    included: "Всё включено в стоимость аренды.",
  },
  EN: {
    title: "Every bicycle rental also includes:",
    items: "a water bottle, lock, and helmet.",
    included: "Everything is included in the rental price.",
  },
  GE: {
    title: "ველოსიპედის ქირაობისას დამატებით გთავაზობთ:",
    items: "წყლის ბოთლს, საკეტსა და ჩაფხუტს.",
    included: "ყველაფერი შედის ქირაობის ღირებულებაში.",
  },
};

export const Route = createFileRoute("/app/$slug")({
  loader: async ({ params }): Promise<LoaderData> => {
    const product = await getShopProductBySlug({ data: { slug: params.slug } });
    if (product) return { kind: "product", data: product };
    const rental = await getRentalItemBySlug({ data: { slug: params.slug } });
    if (rental) return { kind: "rental", data: rental };
    throw notFound();
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Не найдено — Adjara Peak" }] };
    if (loaderData.kind === "product") {
      const product = loaderData.data!.product;
      const {title,description:desc}=productMetadata(product.title,product.description,loaderData.data!.category?.title??loaderData.data!.group?.title??"");
      const imageUrls = [product.image, ...product.gallery].map((photo) => {
        const src = resolveCatalogImage(photo, "original");
        return src.startsWith("http") ? src : absoluteSiteUrl(src);
      });
      const canonicalPath = `/app/${encodeURIComponent(product.slug)}`;
      const imageUrl = imageUrls[0];
      const price =
        getSalePrice(product.price, product.sale_price) ?? product.price;
      return {
        meta: [
          { title },
          { name: "description", content: desc },
          { property: "og:title", content: title },
          { property: "og:description", content: desc },
          { name: "twitter:title", content: title },
          { name: "twitter:description", content: desc },
          { property: "og:image", content: imageUrl },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "twitter:image", content: imageUrl },
          {
            "script:ld+json": {
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.title,
              description: desc,
              image: imageUrls,
              sku: product.slug,
              ...(/\bTERRO\b/i.test(product.title) ? { brand: { "@type": "Brand", name: "TERRO" } } : {}),
              url: absoluteSiteUrl(canonicalPath),
              offers: price > 0 ? {
                "@type": "Offer",
                url: absoluteSiteUrl(canonicalPath),
                priceCurrency: "GEL",
                price,
                availability: product.in_stock
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",

                seller: {
                  "@type": "SportingGoodsStore",
                  "@id": "https://www.adjarapeak.ge/#store",
                  name: "Adjara Peak",
                },
              } : undefined,
            },
          },
        ],
        links: [canonicalLink(canonicalPath)],
      };
    }
    const item = loaderData.data!.item;
    const title = `${item.title.trim()} напрокат в Батуми — Adjara Peak`;
    const desc = (item.shortly?.trim() || item.description?.trim() ||
      `${item.title.trim()} напрокат в Adjara Peak в Батуми. Смотрите цену за сутки и условия аренды.`).slice(0, 160);
    const img = resolveCatalogImage(item.image);
    const canonicalPath = `/app/${encodeURIComponent(item.slug)}`;
    return {
      meta: [
        ...socialMetadata(title, desc),
        { property: "og:image", content: img.startsWith("http") ? img : absoluteSiteUrl(img) },
      ],
      links: [canonicalLink(canonicalPath)],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen">
      <Header />
      <div className="pt-32 section-padding section-spacing text-center">
        <h1 className="font-display text-4xl font-bold mb-4">Не найдено</h1>
        <Link to="/sale" className="underline">
          Назад в магазин
        </Link>
      </div>
      <Footer />
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="min-h-screen">
      <Header />
      <div className="pt-32 section-padding section-spacing text-center">
        <h1 className="font-display text-4xl font-bold mb-4">
          Что-то пошло не так
        </h1>
        <p className="text-muted-foreground font-body mb-6">{error instanceof Error ? error.message : "Попробуйте загрузить страницу ещё раз."}</p>
        <Link to="/sale" className="underline">
          Назад в магазин
        </Link>
      </div>
      <Footer />
    </div>
  ),
  component: AppPage,
});

function AppPage() {
  const loaderData = Route.useLoaderData();
  if (loaderData.kind === "product")
    return <ProductView key={loaderData.data!.product.id} data={loaderData.data!} />;
  return <RentalView key={loaderData.data!.item.id} data={loaderData.data!} />;
}
function useItemPhotos(item: {
  image: string | null;
  gallery: string[];
  colors?: { color: string; image: string | null }[];
}) {
  const colors = item.colors ?? [];
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const activeColor = colors.find((entry) => entry.color === selectedColor);
  const gallery = catalogPhotos(item.image, item.gallery);
  // Existing color-specific photos may be separate from the ordered gallery.
  const photos = activeColor?.image && !gallery.includes(activeColor.image)
    ? catalogPhotos(activeColor.image, item.gallery)
    : gallery;
  const selectColor = (color: string) => {
    const image = colors.find((entry) => entry.color === color)?.image;
    setSelectedColor(color);
    setIndex(image ? Math.max(0, gallery.indexOf(image)) : 0);
  };
  return {
    picker: { colors, selected: selectedColor, onChange: selectColor },
    viewer: { photos: photos.length ? photos : [null], index, setIndex },
    variant: {
      selectedColor: selectedColor ? catalogColorLabel(selectedColor) : undefined,
      variantImage: activeColor?.image || undefined,
    },
  };
}

function ZoomableCatalogImage({
  photos,
  index,
  setIndex,
  alt,
  badge,
}: {
  photos: (string | null)[];
  index: number;
  setIndex: (index: number) => void;
  alt: string;
  badge?: string;
}) {
  const [open, setOpen] = useState(false);
  const active = index < photos.length ? index : 0;
  const photo = photos[active];
  const { lang } = useLanguage();
  const openLabel = { RU: "Открыть изображение", EN: "Open image", GE: "სურათის გახსნა" }[lang];

  return (
    <div className="min-w-0 space-y-3">
      <PhotoFrame className="catalog-media catalog-media--white rounded-3xl" index={active} count={photos.length} onSelect={setIndex}>
        <motion.button
          type="button"
          aria-label={`${openLabel}: ${alt}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => setOpen(true)}
          className="group relative size-full cursor-zoom-in focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ember"
        >
          <LoadingImage
            {...catalogImageProps(photo, "(min-width: 1024px) 600px, 100vw", 960)}
            alt={alt}
            draggable={false}
            fetchPriority="high"
            decoding="async"
            className="catalog-media__image transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {badge && (
            <span className="absolute top-4 right-4 bg-foreground text-background text-xs uppercase tracking-[0.12em] font-body font-semibold px-3 py-1.5 rounded-full">
              {badge}
            </span>
          )}
          <span className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Maximize2 className="h-4 w-4" />
          </span>
        </motion.button>
      </PhotoFrame>
      <PhotoThumbnails photos={photos} index={active} onSelect={setIndex} />
      <ImageZoomDialog
        open={open}
        onOpenChange={setOpen}
        src={resolveCatalogImage(photo, "original")}
        index={active}
        count={photos.length}
        onSelect={setIndex}
        alt={alt}
      />
    </div>
  );
}

function ImageZoomDialog({
  open,
  onOpenChange,
  src,
  index,
  count,
  onSelect,
  alt,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string;
  index: number;
  count: number;
  onSelect: (index: number) => void;
  alt: string;
}) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const [dragStart, setDragStart] = useState<{
    x: number;
    y: number;
    startX: number;
    startY: number;
  } | null>(null);

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setDragStart(null);
  };
  const panTo = (x: number, y: number, zoom = scale) => {
    const image = imageRef.current;
    if (image?.parentElement) {
      setPosition(clampPhotoPan(image.parentElement, image, zoom, { x, y }));
    }
  };
  const changeScale = (next: number) => {
    const clamped = Math.min(3, Math.max(1, next));
    setScale(clamped);
    panTo(position.x, position.y, clamped);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) resetZoom();
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="h-dvh max-w-none grid-cols-1 grid-rows-1 gap-0 border-0 bg-black p-0 text-white shadow-2xl max-sm:[&>button]:p-3 sm:h-[88dvh] sm:max-w-[min(94vw,1100px)] sm:rounded-2xl"
      >
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <PhotoFrame
          className="relative min-h-0 min-w-0 overflow-hidden sm:rounded-2xl"
          mobileControlsBelow
          zoomed={scale > 1}
          index={index}
          count={count}
          onSelect={(next) => {
            resetZoom();
            onSelect(next);
          }}
        >
          <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full bg-black/55 p-1 backdrop-blur">
            <button
              type="button"
              aria-label="Уменьшить"
              onClick={() => changeScale(scale - 0.5)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 disabled:opacity-40"
              disabled={scale <= 1}
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-12 text-center text-xs font-body font-semibold">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              aria-label="Увеличить"
              onClick={() => changeScale(scale + 0.5)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 disabled:opacity-40"
              disabled={scale >= 3}
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Сбросить масштаб"
              onClick={resetZoom}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
          <div
            className={`absolute inset-x-0 inset-y-16 flex items-center justify-center overflow-hidden sm:inset-4 ${scale > 1 ? "touch-none cursor-grab active:cursor-grabbing" : ""}`}
            onPointerDown={(event) => {
              if (scale <= 1 || !event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              setDragStart({
                x: event.clientX,
                y: event.clientY,
                startX: position.x,
                startY: position.y,
              });
            }}
            onPointerMove={(event) => {
              if (!dragStart || !event.isPrimary) return;
              panTo(
                dragStart.startX + event.clientX - dragStart.x,
                dragStart.startY + event.clientY - dragStart.y,
              );
            }}
            onPointerUp={() => setDragStart(null)}
            onPointerCancel={() => setDragStart(null)}
            onDoubleClick={() => changeScale(scale > 1 ? 1 : 2)}
          >
            {/* Size the original at the requested zoom so mobile browsers don't
                magnify a previously rasterized, smaller layer. */}
            <img
              key={src}
              ref={imageRef}
              src={src}
              alt={alt}
              fetchPriority="high"
              draggable={false}
              className="relative max-w-none shrink-0 select-none object-contain"
              style={{
                width: `${scale * 100}%`,
                height: `${scale * 100}%`,
                left: position.x,
                top: position.y,
              }}
            />
          </div>
        </PhotoFrame>
      </DialogContent>
    </Dialog>
  );
}

function ProductView({
  data,
}: {
  data: NonNullable<Awaited<ReturnType<typeof getShopProductBySlug>>>;
}) {
  const { product, category, group, subcategory, related } = data;
  const { lang } = useLanguage();
  const catalogTranslations = useCatalogTranslations(lang);
  const navigate = useNavigate();
  const { picker, viewer, variant } = useItemPhotos(product);

  const inCart = useIsInCart(product.slug);
  const salePrice = getSalePrice(product.price, product.sale_price);
  const displayPrice = getDisplayPrice(product.price, product.sale_price);
  const discountPct = getDiscountPercent(product.price, product.sale_price);
  const showsKidsGift = product.in_stock && isKidsRollerOfferProduct(product);
  const hasSizes = (product.sizes?.length ?? 0) > 0;
  const groupTitle = group
    ? catalogTranslations.group("shop", group.slug, group.title)
    : null;
  const categoryTitle =
    group && category
      ? catalogTranslations.category(
          "shop",
          group.slug,
          category.slug,
          category.title
        )
      : null;
  const subcategoryTitle =
    group && category && subcategory
      ? catalogTranslations.subcategory(
          "shop",
          group.slug,
          category.slug,
          subcategory.slug,
          subcategory.title
        )
      : null;

  const localizedSeo=productMetadata(product.title,product.description,categoryTitle??groupTitle??"",lang);
  const handleAddToCart = () => {
    if (inCart) {
      navigate({ to: "/checkout" });
      return;
    }
    addToCart(1, product.slug, {
      title: product.title,
      category: category?.slug??product.category_id,
      image: product.image,
      ...variant,
      price: displayPrice,
      kind: "shop",
      unit: "",
    });
    toast.success(`${product.title} добавлен в корзину`);
  };

  return (
    <div className="min-h-screen bg-background">
      <LocalizedSeo title={localizedSeo.title} description={localizedSeo.description} />
      <Header />
      <main className="pt-24 pb-8 section-padding">
        <div className="max-w-7xl mx-auto">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined" && window.history.length > 1) {
                window.history.back();
              } else {
                navigate({ to: "/sale" });
              }
            }}
            className="lg:hidden inline-flex items-center gap-2 text-sm font-body text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </button>
          <nav
            aria-label="Breadcrumb"
            className="hidden lg:flex items-center flex-wrap gap-2 text-sm font-body text-muted-foreground mb-6"
          >
            <Link to="/" className="hover:text-foreground transition-colors">
              Главная
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <Link
              to="/sale"
              className="hover:text-foreground transition-colors"
            >
              Магазин
            </Link>
            {group && (
              <>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <Link
                  to={
                    group.slug === "tourismCamping"
                      ? "/tourismCamping"
                      : "/sale/$group"
                  }
                  params={
                    group.slug === "tourismCamping"
                      ? undefined
                      : { group: group.slug }
                  }
                  className="hover:text-foreground transition-colors"
                >
                  {groupTitle}
                </Link>
              </>
            )}
            {group && category && (
              <>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <Link
                  to="/sale/$group/$category"
                  params={{ group: group.slug, category: category.slug }}
                  className="hover:text-foreground transition-colors"
                >
                  {categoryTitle}
                </Link>
              </>
            )}
            {group && category && subcategory && (
              <>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <Link
                  to="/sale/$group/$category/$subcategory"
                  params={{
                    group: group.slug,
                    category: category.slug,
                    subcategory: subcategory.slug,
                  }}
                  className="hover:text-foreground transition-colors"
                >
                  {subcategoryTitle}
                </Link>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="text-foreground line-clamp-1">
              {product.title}
            </span>
          </nav>
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-16 mb-8 items-start">
            <div className="flex min-w-0 flex-col gap-10 lg:gap-16">
              <ZoomableCatalogImage
                {...viewer}
                alt={[product.title,categoryTitle??groupTitle].filter(Boolean).join(" — ")}
                badge={!product.in_stock ? "Нет в наличии" : undefined}
              />

              <div className="lg:hidden">
                <CatalogColorPicker {...picker} />
                {hasSizes && (
                  <div className="mb-4">
                    <div className="text-xs font-body uppercase tracking-[0.12em] text-muted-foreground mb-2">
                      Размер
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {product.sizes.map((s, i) => (
                        <button
                          key={`m-s-${s}-${i}`}
                          type="button"
                          className="min-w-[40px] h-10 px-3 rounded-md border border-border font-body text-sm text-foreground hover:border-ember hover:text-ember transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex items-baseline gap-3 mb-4 flex-wrap">
                  <span className="font-display font-bold text-ember text-4xl">
                    {displayPrice > 0 ? formatPrice(displayPrice) : null}
                  </span>
                  {salePrice && (
                    <span className="font-body text-base text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                  {discountPct !== null && (
                    <span className="bg-ember text-primary-foreground text-xs font-body font-bold px-2 py-0.5 rounded">
                      -{discountPct}%
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground font-body">
                    /шт.
                  </span>
                </div>
                {showsKidsGift && <div className="mb-4"><KidsRollerGiftNote /></div>}
                <Button
                  className={
                    inCart
                      ? "w-full font-body bg-foreground text-background hover:bg-foreground/90"
                      : "w-full font-body bg-ember text-primary-foreground hover:bg-ember/90"
                  }
                  onClick={handleAddToCart}
                  disabled={!product.in_stock}
                >
                  {inCart ? "Открыть корзину" : "В корзину"}
                </Button>
                <DeliveryTermsDisclosure />
              </div>

              {product.features.length > 0 && (
                <div>
                  <h2 className="font-display font-bold text-foreground text-2xl md:text-3xl mb-4">
                    Описание
                  </h2>
                  <ul className="space-y-3">
                    {product.features.map((f: string, i: number) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm font-body text-foreground/80"
                      >
                        <Check className="h-4 w-4 text-ember mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="order-first lg:order-last lg:sticky lg:top-28">
              <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground leading-tight mb-1">
                {product.title}
              </h1>
              {product.description && (
                <p className="text-muted-foreground font-body leading-relaxed mb-8 text-sm">
                  {product.description}
                </p>
              )}
              <ProductAvailability available={product.in_stock} />
              {group && category && <ItemComparison item={product} category={category} group={group} />}
              <div className="hidden lg:block">
                <div className="flex items-baseline gap-3 mb-4 flex-wrap">
                  <span className="font-display font-bold text-ember text-4xl">
                    {displayPrice > 0 ? formatPrice(displayPrice) : null}
                  </span>
                  {salePrice && (
                    <span className="font-body text-base text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                  {discountPct !== null && (
                    <span className="bg-ember text-primary-foreground text-xs font-body font-bold px-2 py-0.5 rounded">
                      -{discountPct}%
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground font-body">
                    /шт.
                  </span>
                </div>
                {showsKidsGift && <div className="mb-5"><KidsRollerGiftNote /></div>}
                <CatalogColorPicker {...picker} />
                {hasSizes && (
                  <div className="mb-6">
                    <div className="text-xs font-body uppercase tracking-[0.12em] text-muted-foreground mb-2">
                      Размер
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {product.sizes.map((s, i) => (
                        <button
                          key={`${s}-${i}`}
                          type="button"
                          className="min-w-[40px] h-10 px-3 rounded-md border border-border font-body text-sm text-foreground hover:border-ember hover:text-ember transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <Button
                  className={
                    inCart
                      ? "w-full font-body bg-foreground text-background hover:bg-foreground/90"
                      : "w-full font-body bg-ember text-primary-foreground hover:bg-ember/90"
                  }
                  onClick={handleAddToCart}
                  disabled={!product.in_stock}
                >
                  {inCart ? "Открыть корзину" : "В корзину"}
                </Button>
                <DeliveryTermsDisclosure />
              </div>
            </div>
          </div>

          {related && related.length > 0 && (
            <section>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-6">
                {SALES_TEXT[lang].related}
              </h2>
              <ProductCarousel key={product.slug} products={related.slice(0,4)} />
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function RentalView({
  data,
}: {
  data: NonNullable<Awaited<ReturnType<typeof getRentalItemBySlug>>>;
}) {
  const { item, category, group, related } = data;
  const { lang } = useLanguage();
  const bikeRentalExtras = BIKE_RENTAL_EXTRAS_TEXT[lang];
  const isBikeRental = category?.slug === "rentBIKE";
  const isSkiRental = group?.slug === "skiRental" && SKI_RENTAL_CATEGORY_SLUGS.has(category?.slug ?? "");
  const hasEveningRate = EVENING_RENTAL_CATEGORY_SLUGS.has(
    category?.slug ?? ""
  );
  const navigate = useNavigate();
  const { picker, viewer, variant } = useItemPhotos(item);
  const booked = useIsInCart(item.slug);
  const salePrice = getSalePrice(item.price_per_day, item.sale_price_per_day);
  const displayPrice = getDisplayPrice(
    item.price_per_day,
    item.sale_price_per_day
  );
  const discountPct = getDiscountPercent(
    item.price_per_day,
    item.sale_price_per_day
  );

  const handleBook = () => {
    if (booked) {
      navigate({ to: "/checkout" });
      return;
    }
    addToCart(1, item.slug, {
      title: item.title,
      category: category?.slug??item.category_id,
      image: item.image,
      price: displayPrice,
      kind: "rental",
      unit: "/сутки",
      ...variant,
    });
    toast.success(`Заявка на бронирование отправлена: ${item.title}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20 section-padding">
        <div className="max-w-7xl mx-auto">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="lg:hidden inline-flex items-center gap-2 text-sm font-body text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </button>
          <nav
            aria-label="Breadcrumb"
            className="hidden lg:flex items-center flex-wrap gap-2 text-sm font-body text-muted-foreground mb-6"
          >
            <Link to="/" className="hover:text-foreground transition-colors">
              Главная
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <Link
              to="/rent"
              className="hover:text-foreground transition-colors"
            >
              Прокат
            </Link>
            {group && (
              <>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <Link
                  to="/rent/$group"
                  params={{ group: group.slug }}
                  className="hover:text-foreground transition-colors"
                >
                  {group.title}
                </Link>
              </>
            )}
            {group && category && (
              <>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <Link
                  to="/rent/$group/$category"
                  params={{ group: group.slug, category: category.slug }}
                  className="hover:text-foreground transition-colors"
                >
                  {category.title}
                </Link>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="text-foreground line-clamp-1">{item.title}</span>
          </nav>
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-16 mb-20 items-start">
            <div className="flex min-w-0 flex-col gap-10 lg:gap-16">
              <ZoomableCatalogImage
                {...viewer}
                alt={item.title}
              />

              <div className="lg:hidden">
                <div className="flex items-baseline gap-3 mb-4 flex-wrap">
                  <span className="font-display font-bold text-ember text-4xl">
                    {formatPrice(displayPrice)}
                  </span>
                  {salePrice && (
                    <span className="font-body text-base text-muted-foreground line-through">
                      {formatPrice(item.price_per_day)}
                    </span>
                  )}
                  {discountPct !== null && (
                    <span className="bg-ember text-primary-foreground text-xs font-body font-bold px-2 py-0.5 rounded">
                      -{discountPct}%
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground font-body">
                    /сутки
                  </span>
                </div>
                <CatalogColorPicker {...picker} />
                <Button
                  size="lg"
                  className={
                    booked
                      ? "w-full font-body h-12 bg-foreground text-background hover:bg-foreground/90"
                      : "w-full font-body h-12 bg-ember text-primary-foreground hover:bg-ember/90"
                  }
                  disabled={!item.available}
                  onClick={handleBook}
                >
                  {!item.available
                    ? "Сейчас занято"
                    : booked
                      ? "Открыть корзину"
                      : "Забронировать"}
                </Button>
                {isBikeRental && (
                  <BikeRentalExtrasNote text={bikeRentalExtras} />
                )}
                <RentalRulesDisclosure variant="card" />
                {hasEveningRate && (
                  <div className="mt-3">
                    <RentalEveningOffer compact />
                  </div>
                )}
                <div className="mt-3">
                  <RentalWeekendOffer variant={isSkiRental ? "ski" : "general"} />
                </div>
              </div>

              {item.features.length > 0 && (
                <div>
                  <h2 className="font-display font-bold text-foreground text-2xl md:text-3xl mb-4">
                    Описание
                  </h2>
                  <ul className="space-y-3">
                    {item.features.map((f: string, i: number) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm font-body text-foreground/80"
                      >
                        <Check className="h-4 w-4 text-ember mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="order-first lg:order-last lg:sticky lg:top-32"
            >
              <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground leading-tight mb-3">
                {item.title}
              </h1>
              {item.shortly && (
                <p className="text-foreground/90 font-body leading-relaxed mb-6 text-sm">
                  {item.shortly}
                </p>
              )}
              {item.description && (
                <p className="text-muted-foreground font-body leading-relaxed mb-6 text-xs">
                  {item.description}
                </p>
              )}

              {group && category && <ItemComparison item={item} category={category} group={group} />}
              <div className="hidden lg:flex flex-col">
                <div className="flex items-baseline gap-3 mb-6 flex-wrap">
                  <span className="font-display font-bold text-ember text-4xl">
                    {formatPrice(displayPrice)}
                  </span>
                  {salePrice && (
                    <span className="font-body text-base text-muted-foreground line-through">
                      {formatPrice(item.price_per_day)}
                    </span>
                  )}
                  {discountPct !== null && (
                    <span className="bg-ember text-primary-foreground text-xs font-body font-bold px-2 py-0.5 rounded">
                      -{discountPct}%
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground font-body">
                    /сутки
                  </span>
                </div>

                <CatalogColorPicker {...picker} />
                <Button
                  size="lg"
                  className={
                    booked
                      ? "font-body h-12 bg-foreground text-background hover:bg-foreground/90"
                      : "font-body h-12 bg-ember text-primary-foreground hover:bg-ember/90"
                  }
                  disabled={!item.available}
                  onClick={handleBook}
                >
                  {!item.available
                    ? "Сейчас занято"
                    : booked
                      ? "Открыть корзину"
                      : "Забронировать"}
                </Button>
                {isBikeRental && <BikeRentalExtrasNote text={bikeRentalExtras} />}
                <RentalRulesDisclosure variant="card" />
                {hasEveningRate && (
                  <div className="mt-3">
                    <RentalEveningOffer compact />
                  </div>
                )}
                {!hasEveningRate && (
                  <div className="mt-3">
                    <RentalWeekendOffer variant={isSkiRental ? "ski" : "general"} />
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {related && related.length > 0 && (
            <section className="mb-20">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-6">
                Также арендуют
              </h2>
              <RentalCarousel items={related} />
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function BikeRentalExtrasNote({
  text,
}: {
  text: (typeof BIKE_RENTAL_EXTRAS_TEXT)[Lang];
}) {
  return (
    <aside className="rental-bike-extras-note mt-4 rounded-xl border px-4 py-3 font-body text-xs leading-relaxed text-foreground/80">
      <div className="flex items-start gap-2.5">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
        <div>
          <strong className="font-bold text-foreground">{text.title}</strong>{" "}
          {text.items}
          <strong className="mt-2 block font-bold text-foreground">
            {text.included}
          </strong>
        </div>
      </div>
    </aside>
  );
}
