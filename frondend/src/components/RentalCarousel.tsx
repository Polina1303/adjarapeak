import { formatPrice } from "@/lib/price";
import { Link } from "@tanstack/react-router";
import { CatalogCardPhotos } from "./CatalogCardPhotos";
import type { RentalItem } from "@/lib/catalog.functions";
import { getDiscountPercent, getDisplayPrice, getSalePrice } from "@/lib/discount";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselProgress,
} from "@/components/ui/carousel";
import { RentalRequirements } from "@/components/RentalRequirements";

export function RentalCarousel({ items }: { items: RentalItem[] }) {
  const { lang } = useLanguage();
  const text = getSiteText(lang).common;
  if (items.length === 0) return null;
  return (
    <Carousel opts={{ align: "start", slidesToScroll: "auto" }} className="w-full">
      <CarouselContent className="-ml-4">
        {items.map((item) => {
          const salePrice = getSalePrice(item.price_per_day, item.sale_price_per_day);
          const displayPrice = getDisplayPrice(item.price_per_day, item.sale_price_per_day);
          const discountPct = getDiscountPercent(item.price_per_day, item.sale_price_per_day);
          return (
            <CarouselItem
              key={item.id}
              className="pl-4 basis-2/3 sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
            >
              <div
                className="group relative bg-card rounded-xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 h-full"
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
                    <RentalRequirements />
                  </div>
                </Link>
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious className="hidden md:flex -left-4" />
      <CarouselNext className="hidden md:flex -right-4" />
      <CarouselProgress className="mt-6 max-w-xs mx-auto" />
    </Carousel>
  );
}
