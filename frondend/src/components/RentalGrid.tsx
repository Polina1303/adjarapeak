import { formatPrice } from "@/lib/price";
import { Link } from "@tanstack/react-router";
import { CatalogCardPhotos } from "./CatalogCardPhotos";
import type { RentalItem } from "@/lib/catalog.functions";
import { CATALOG_UI_TEXT } from "@/lib/catalog-ui-text";
import { RentalCartButton } from "./RentalCartButton";
import { getDiscountPercent, getDisplayPrice, getSalePrice } from "@/lib/discount";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";
import { RentalRequirements } from "@/components/RentalRequirements";
import { CompareButton } from "./CatalogComparison";
import type { Comparison } from "@/hooks/use-comparison";

export function RentalGrid({ items, comparison }: { items: RentalItem[]; comparison?: Comparison }) {
  const { lang } = useLanguage();
  if (items.length === 0) {
    return (
      <p className="text-center py-20 text-muted-foreground font-body">
        {CATALOG_UI_TEXT[lang].emptyRentals}
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
      {items.map((item) => {
        const salePrice = getSalePrice(item.price_per_day, item.sale_price_per_day);
        const displayPrice = getDisplayPrice(item.price_per_day, item.sale_price_per_day);
        const discountPct = getDiscountPercent(item.price_per_day, item.sale_price_per_day);
        return (
          <RentalCard
            key={item.id}
            item={item}
            comparison={comparison}
            salePrice={salePrice}
            displayPrice={displayPrice}
            discountPct={discountPct}
          />
        );
      })}
    </div>
  );
}

function RentalCard({
  item,
  comparison,
  salePrice,
  displayPrice,
  discountPct,
}: {
  item: RentalItem;
  comparison?: Comparison;
  salePrice: number | null;
  displayPrice: number;
  discountPct: number | null;
}) {
  const { lang } = useLanguage();
  const text = getSiteText(lang).common;
  return (
    <div
      className="group relative bg-card rounded-xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
    >
      <CatalogCardPhotos
        item={item}
        alt={item.title}
        badge={!item.available ? text.occupied : undefined}
      />
      <Link to="/app/$slug" params={{ slug: item.slug }} className="flex-1">
        <div className="px-5 pt-4 pb-5 flex flex-col gap-2">
          {discountPct !== null && (
            <span className="self-start bg-ember text-primary-foreground text-[11px] font-body font-bold px-2 py-0.5 rounded">
              -{discountPct}%
            </span>
          )}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-display font-bold text-foreground text-xl">
              {formatPrice(displayPrice)}
              <span className="text-sm font-body font-normal text-muted-foreground">
                {text.perDay}
              </span>
            </span>
            {salePrice && (
              <span className="font-body text-sm text-muted-foreground line-through">
                {formatPrice(item.price_per_day)}
              </span>
            )}
          </div>
          <h3 className="font-body text-foreground text-sm leading-snug line-clamp-2">
            {item.title}
          </h3>
          {item.description && (
            <p className="font-body text-xs text-muted-foreground uppercase tracking-wide line-clamp-2">
              {item.description}
            </p>
          )}
          <RentalRequirements />
        </div>
      </Link>
      <div className="px-5 pb-5 mt-auto opacity-100 translate-y-0">
        {comparison && <CompareButton item={item} comparison={comparison} />}
        <RentalCartButton item={item} displayPrice={displayPrice} compact />
      </div>
    </div>
  );
}
