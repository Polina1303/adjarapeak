import { formatPrice } from "@/lib/price";
import { useState } from "react";
import { Gift, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { addToCart } from "@/lib/cart";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";
import giftCardSmall from "@/assets/gift-card-new-year-800.webp";
import giftCardLarge from "@/assets/gift-card-new-year-1500.webp";
import giftCardCart from "@/assets/gift-card-cart.png";
import giftCardSides from "@/assets/gift-card.png";

const AMOUNTS = [50, 100, 200, 500, "custom"] as const;
const MIN_AMOUNT = 20;
const MAX_AMOUNT = 5000;

export function GiftCardSection() {
  const [selected, setSelected] = useState<(typeof AMOUNTS)[number]>(100);
  const [custom, setCustom] = useState("");
  const { lang } = useLanguage();
  const text = getSiteText(lang).home.giftCard;

  const resolvedAmount =
    selected === "custom" ? Math.floor(Number(custom)) : selected;
  const isValid =
    Number.isFinite(resolvedAmount) &&
    resolvedAmount >= MIN_AMOUNT &&
    resolvedAmount <= MAX_AMOUNT;

  const handleAdd = () => {
    if (!isValid) {
      toast.error(text.invalidAmount(MIN_AMOUNT, MAX_AMOUNT));
      return false;
    }
    addToCart(1, `giftcard-${resolvedAmount}`, {
      title: text.cartTitle(resolvedAmount),
      image: giftCardCart,
      price: resolvedAmount,
      kind: "shop",
      unit: "",
    });
    toast.success(text.added(resolvedAmount));
    return true;
  };

  return (
    <section
      id="gift-card"
      aria-labelledby="gift-card-title"
      data-no-translate
      className="mx-auto max-w-[1400px] scroll-mt-24 px-4 md:px-6 lg:px-8"
    >
      <div className="grid overflow-hidden rounded-xl bg-[#fdf6f2] md:grid-cols-[45%_55%]">
        <img
          src={giftCardSmall}
          srcSet={`${giftCardSmall} 800w, ${giftCardLarge} 1500w`}
          sizes="(min-width: 1400px) 735px, (min-width: 768px) 55vw, calc(100vw - 32px)"
          width={1500}
          height={750}
          alt={text.imageAlt}
          loading="lazy"
          decoding="async"
          className="w-full self-center mask-b-from-86% md:col-start-2 md:row-start-1 md:h-full md:max-h-[32vw] md:mask-t-from-96% md:mask-l-from-91% md:object-cover xl:mask-t-from-100% xl:mask-b-from-100% xl:mask-l-from-87%"
        />
        <div className="min-w-0 self-center px-5 pt-1 pb-6 md:col-start-1 md:row-start-1 md:py-6 md:pr-0 md:pl-7 lg:py-8 lg:pl-10 xl:pl-14">
          <p className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#ac1424] sm:text-sm">
            <Snowflake className="size-4" aria-hidden />
            {text.occasion}
          </p>
          <h2
            id="gift-card-title"
            className="mt-2 font-display text-2xl leading-tight font-bold sm:text-3xl md:text-[3.5vw] xl:text-[2.625rem]"
          >
            {text.title}
          </h2>
          <p className="mt-1 font-sans text-sm text-balance text-foreground/80 lg:text-base">
            {text.description}
          </p>

          <fieldset className="mt-5 min-w-0">
            <legend className="mb-2 text-xs font-bold tracking-wide">
              {text.chooseAmount}
            </legend>
            <div className="flex flex-wrap gap-1.5 md:gap-1 lg:gap-2">
              {AMOUNTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  aria-pressed={selected === amount}
                  onClick={() => setSelected(amount)}
                  className="min-h-10 grow rounded-lg border border-foreground/15 bg-white px-1.5 text-xs font-bold whitespace-nowrap transition-colors hover:border-[#ac1424] aria-pressed:border-[#ac1424] aria-pressed:bg-[#fff1f1] aria-pressed:text-[#ac1424] sm:grow-0 sm:px-3 md:px-1 lg:px-2 lg:text-sm xl:px-4"
                >
                  {amount === "custom" ? text.customAmount : formatPrice(amount)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 flex flex-col gap-3 sm:items-start lg:flex-row lg:items-end">
            {selected === "custom" && (
              <label className="w-full min-w-0 max-w-xs text-xs font-bold tracking-wide lg:max-w-48">
                {text.enterAmount}
                <Input
                  type="number"
                  inputMode="numeric"
                  min={MIN_AMOUNT}
                  max={MAX_AMOUNT}
                  step={10}
                  placeholder={text.amountPlaceholder(MIN_AMOUNT, MAX_AMOUNT)}
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  className="mt-1 h-12 bg-white font-sans font-normal"
                />
              </label>
            )}

            <Button
              size="lg"
              onClick={handleAdd}
              disabled={!isValid}
              className="w-full shrink-0 bg-[#ac1424] font-bold text-white hover:bg-[#8e101e] sm:w-auto"
            >
              <Gift aria-hidden />
              {isValid ? text.addToCartAmount(resolvedAmount) : text.addToCart}
            </Button>
          </div>
          <p className="mt-3 font-sans text-xs text-foreground/70 sm:text-sm">
            {text.validity}{" "}
            <Dialog>
              <DialogTrigger className="font-medium underline underline-offset-2 hover:text-[#ac1424]">
                {text.terms}
              </DialogTrigger>
              <DialogContent
                data-no-translate
                aria-describedby={undefined}
                closeLabel={text.close}
                className="max-h-[90dvh] max-w-2xl overflow-y-auto rounded-xl p-4 sm:p-6"
              >
                <DialogTitle className="pr-6">{text.terms}</DialogTitle>
                {/* The original artwork has the terms on the right-hand side. */}
                <img
                  src={giftCardSides}
                  alt={text.terms}
                  className="aspect-[853/546] w-full object-cover object-right"
                />
              </DialogContent>
            </Dialog>
          </p>
        </div>
      </div>
    </section>
  );
}
