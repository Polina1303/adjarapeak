import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addToCart, useIsInCart, type CartLineMeta } from "@/lib/cart";
import type { RentalItem } from "@/lib/catalog.functions";
import { useLanguage, type Lang } from "@/lib/i18n";
import { handleRentalCart } from "@/lib/rental-cart";
import { getSiteText } from "@/lib/site-translations";

const RENTAL_CART_TEXT: Record<Lang, { next: string; error: string }> = {
  RU: {
    next: "Можно добавить ещё снаряжение. Чтобы отправить заявку, укажите в корзине даты проката, имя и телефон.",
    error: "Не удалось подтвердить добавление. Проверьте корзину и при необходимости повторите попытку.",
  },
  EN: {
    next: "You can add more gear. To send your request, enter your rental dates, name and phone number in the cart.",
    error: "Couldn’t confirm that the item was added. Check your cart and try again if needed.",
  },
  GE: {
    next: "შეგიძლიათ სხვა აღჭურვილობაც დაამატოთ. განაცხადის გასაგზავნად კალათაში მიუთითეთ ქირაობის თარიღები, სახელი და ტელეფონის ნომერი.",
    error: "დამატება ვერ დადასტურდა. შეამოწმეთ კალათა და საჭიროების შემთხვევაში ხელახლა სცადეთ.",
  },
};

type RentalCartButtonProps = {
  item: RentalItem;
  displayPrice: number;
  category?: string;
  variant?: Pick<CartLineMeta, "selectedColor" | "variantImage">;
  compact?: boolean;
};

export function RentalCartButton({
  item,
  displayPrice,
  category,
  variant,
  compact = false,
}: RentalCartButtonProps) {
  const { lang } = useLanguage();
  const { common } = getSiteText(lang);
  const text = RENTAL_CART_TEXT[lang];
  const inCart = useIsInCart(item.slug);
  const navigate = useNavigate();

  const handleClick = () => {
    const action = handleRentalCart(item, inCart, () => {
      addToCart(1, item.slug, {
        title: item.title,
        category: category ?? item.category_id,
        image: item.image,
        price: displayPrice,
        kind: "rental",
        unit: common.perDay,
        ...variant,
      });
    });
    if (action === "checkout") navigate({ to: "/checkout" });
    if (action === "added") toast.success(common.addedToCart(item.title));
    if (action === "error") toast.error(text.error);
  };

  return (
    <div data-no-translate>
      <Button
        type="button"
        size="lg"
        disabled={!item.available}
        className={`w-full font-body ${
          inCart
            ? "bg-foreground text-background hover:bg-foreground/90"
            : "bg-ember text-primary-foreground hover:bg-ember/90"
        } ${compact ? "h-11 px-1 text-xs sm:text-sm uppercase whitespace-normal leading-tight" : ""}`}
        onClick={handleClick}
      >
        {!item.available ? common.occupied : inCart ? common.openCart : compact ? (
          <>
            <span className="hidden sm:inline">{common.addToCart}</span>
            <span className="sm:hidden">{common.addToCartShort}</span>
          </>
        ) : common.addToCart}
      </Button>
      {!compact && inCart && item.available && (
        <p className="mt-2 text-sm leading-relaxed text-foreground/80">
          {text.next}
        </p>
      )}
    </div>
  );
}
