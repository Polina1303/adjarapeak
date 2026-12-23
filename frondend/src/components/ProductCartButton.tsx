import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { addToCart, useIsInCart } from "@/lib/cart";
import type { ShopProduct } from "@/lib/catalog.functions";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";

type Props = {
  product: ShopProduct;
  displayPrice: number;
  analyticsCategory?: string;
};

export function ProductCartButton({ product, displayPrice, analyticsCategory }: Props) {
  const inCart = useIsInCart(product.slug);
  const { lang } = useLanguage();
  const text = getSiteText(lang).common;
  const className = `flex w-full min-h-10 items-center justify-center rounded-full px-2 py-1 text-center font-body text-[11px] uppercase leading-tight whitespace-normal [overflow-wrap:anywhere] transition-colors sm:text-xs sm:tracking-wider ${
    inCart
      ? "bg-foreground text-background hover:bg-foreground/90"
      : "bg-ember text-primary-foreground hover:bg-ember/90 disabled:hover:bg-ember disabled:cursor-not-allowed disabled:opacity-50"
  }`;

  if (inCart) {
    return (
      <Link to="/checkout" className={className} aria-label={text.openCart}>
        {text.inCart}
      </Link>
    );
  }

  if (!product.in_stock) {
    return (
      <button type="button" disabled className={className}>
        {text.outOfStock}
      </button>
    );
  }

  if (product.sizes?.length) {
    return (
      <Link to="/app/$slug" params={{ slug: product.slug }} className={className}>
        {text.chooseSize}
      </Link>
    );
  }

  function handleAdd(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    addToCart(1, product.slug, {
      title: product.title,
      category: analyticsCategory ?? product.category_id,
      image: product.image,
      price: displayPrice,
      kind: "shop",
      unit: "",
    });
    toast.success(text.addedToCart(product.title));
  }

  return (
    <button type="button" onClick={handleAdd} className={className}>
      <span className="hidden sm:inline">{text.addToCart}</span>
      <span className="sm:hidden">{text.addToCartShort}</span>
    </button>
  );
}
