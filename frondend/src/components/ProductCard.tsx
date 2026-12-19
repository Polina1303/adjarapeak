import { productCategoryLabel } from "@/lib/product-category";
import { formatPrice } from "@/lib/price";
import { Link } from "@tanstack/react-router";
import { catalogImageProps } from "@/lib/catalog-image";
import type { ShopProduct } from "@/lib/catalog.functions";
import { addToCart, useIsInCart, openCart } from "@/lib/cart";
import { getDiscountPercent, getDisplayPrice, getSalePrice } from "@/lib/discount";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";
import { toast } from "sonner";
import { LoadingImage } from "@/components/LoadingIndicator";
import { Gift } from "lucide-react";
import { isKidsRollerOfferProduct } from "@/lib/kids-roller-offer";
import { KIDS_ROLLER_OFFER_TEXT } from "@/components/KidsRollerOffer";

type Props = {
  product: ShopProduct;
  bordered?: boolean;
  categoryLabel?: string;
  analyticsCategory?: string;
  comparisonAction?: React.ReactNode;
};

export function ProductCard({ product: p, bordered = false, categoryLabel, analyticsCategory, comparisonAction }: Props) {
  const salePrice = getSalePrice(p.price, p.sale_price);
  const displayPrice = getDisplayPrice(p.price, p.sale_price);
  const discountPct = getDiscountPercent(p.price, p.sale_price);
  const inCart = useIsInCart(p.slug);
  const { lang } = useLanguage();
  const text = getSiteText(lang).common;
  const colors = Array.isArray(p.colors) ? p.colors : [];
  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCart) {
      openCart();
      return;
    }
    addToCart(1, p.slug, {
      title: p.title,
      category: analyticsCategory??p.category_id,
      image: p.image,
      price: displayPrice,
      kind: "shop",
      unit: "",
    });
    toast.success(text.addedToCart(p.title));
  };
  return (
    <div
      className={`group relative bg-card rounded-xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${
        bordered ? "border border-border hover:border-transparent" : ""
      }`}
    >
      <Link to="/app/$slug" params={{ slug: p.slug }} className="flex-1">
        <div className="catalog-media">
          <LoadingImage
            {...catalogImageProps(p.image)}
            alt={[p.title,categoryLabel??productCategoryLabel(p.category_id,lang)].filter(Boolean).join(" — ")}
            loading="lazy"
            decoding="async"
            className="catalog-media__image transition-transform duration-500 group-hover:scale-105"
          />
          {!p.in_stock && (
            <span className="absolute top-2 right-2 bg-foreground text-background text-[10px] uppercase tracking-wider font-body font-bold px-2 py-0.5 rounded-full">
              {text.outOfStock}
            </span>
          )}
        </div>
        <div className="px-4 pt-4 pb-4 flex flex-col gap-2">
          {discountPct !== null && (
            <span className="self-start bg-ember text-primary-foreground text-[11px] font-body font-bold px-2 py-0.5 rounded">
              -{discountPct}%
            </span>
          )}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-display font-bold text-foreground text-lg">
              {displayPrice > 0 ? formatPrice(displayPrice) : null}
            </span>
            {salePrice && (
              <span className="font-body text-sm text-muted-foreground line-through">
                {formatPrice(p.price)}
              </span>
            )}
          </div>
          <h3 className="font-body text-foreground text-sm leading-snug line-clamp-2">
            {p.title}
          </h3>
          {p.in_stock && isKidsRollerOfferProduct(p) && (
            <span data-no-translate className="inline-flex items-start gap-1.5 font-body text-[10px] font-bold leading-relaxed text-[#9c4900] sm:text-xs">
              <Gift aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {KIDS_ROLLER_OFFER_TEXT[lang].gift}
            </span>
          )}
          {(colors.length || p.sizes?.length) ? (
            <div className="flex flex-col gap-2 pt-1">
              {colors.length ? (
                <div className="flex items-center gap-2">
                  {colors.slice(0, 6).map((c, i) => (
                    <span
                      key={`c-${c.color}-${i}`}
                      className="w-5 h-5 rounded-sm border border-border shadow-sm"
                      style={{ backgroundColor: c.color }}
                      title={c.color}
                    />
                  ))}
                </div>
              ) : null}
              {p.sizes?.length ? (
                <div className="flex items-center gap-2 flex-wrap">
                  {p.sizes.map((s, i) => (
                    <span
                      key={`s-${s}-${i}`}
                      className="font-body text-xs font-semibold uppercase tracking-wider text-foreground/70"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </Link>
      <div className="px-4 pb-4 mt-auto opacity-100 translate-y-0">
        {comparisonAction}
        <button
          type="button"
          onClick={handleAdd}
          disabled={!p.in_stock}
          className={`flex items-center justify-center w-full h-10 rounded-full font-body text-xs uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
            inCart
              ? "bg-foreground text-background hover:bg-foreground/90"
              : "bg-ember text-primary-foreground hover:bg-ember/90"
          }`}
        >
          {!p.in_stock ? text.outOfStock : inCart ? text.inCart : (
            <>
              <span className="hidden sm:inline">{text.addToCart}</span>
              <span className="sm:hidden">{text.addToCartShort}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
