import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { addToCart, useIsInCart } from "@/lib/cart";
import { catalogImageProps } from "@/lib/catalog-image";
import { formatPrice } from "@/lib/price";
import { SALES_TEXT } from "@/lib/sales-text";
import { getSiteText } from "@/lib/site-translations";
import { shoppingText } from "@/lib/shopping-text";
import { compareSetup, filterProducts } from "@/lib/shopping-tools";
import type { Lang } from "@/lib/i18n";
import type { ShoppingTopic } from "@/lib/shopping-pages";
import type { GuideProduct } from "@/lib/shopping-selection";

type Props = {
  lang: Lang;
  topic: ShoppingTopic;
  products: GuideProduct[];
  rate?: { slug: string; price: number };
};

function GuideItem({ lang, item }: { lang: Lang; item: GuideProduct }) {
  const inCart = useIsInCart(item.slug);
  const text = getSiteText(lang).common;
  const button =
    "flex min-h-11 items-center justify-center gap-2 rounded-lg p-2 text-center text-sm font-bold leading-tight transition-colors";
  function add() {
    addToCart(1, item.slug, {
      title: item.title,
      price: item.price,
      category: item.group,
      image: item.image,
      kind: "shop",
      unit: "",
    });
    toast.success(text.addedToCart(item.title));
  }
  return (
    <li className="group flex min-w-0 flex-col rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:p-4">
      <Link
        to="/app/$slug"
        params={{ slug: item.slug }}
        className="flex flex-1 flex-col rounded-lg"
      >
        <div className="flex aspect-[6/5] items-center justify-center overflow-hidden rounded-lg bg-[#f6f8fa] p-2">
          <img
            {...catalogImageProps(
              item.image,
              "(min-width: 1024px) 255px, 45vw",
              480,
            )}
            alt=""
            loading="lazy"
            className="h-full w-full object-contain mix-blend-multiply motion-safe:transition-transform motion-safe:group-hover:scale-105"
          />
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
          <span className="size-1.5 rounded-full bg-emerald-600" />
          {SALES_TEXT[lang].available}
        </p>
        <h3 className="mt-1.5 grow font-sans text-sm leading-snug font-semibold tracking-normal [overflow-wrap:anywhere] group-hover:underline sm:text-base">
          {item.title}
        </h3>
        {item.lengths.length > 0 && (
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {item.lengths.join(" · ")} {{ RU: "см", EN: "cm", GE: "სმ" }[lang]}
          </p>
        )}
        <p className="my-2.5 text-xl font-bold tabular-nums">
          {formatPrice(item.price)}
        </p>
      </Link>
      {inCart ? (
        <Link
          className={
            button + " bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
          }
          to="/checkout"
        >
          <Check aria-hidden className="size-4 shrink-0" />
          {text.openCart}
        </Link>
      ) : item.hasSizes ? (
        <Link
          to="/app/$slug"
          params={{ slug: item.slug }}
          className={button + " bg-[#102b43] text-white hover:bg-[#125982]"}
          aria-label={text.chooseSize + " · " + item.title}
        >
          {text.chooseSize}
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      ) : (
        <button
          className={
            button +
            " cursor-pointer bg-[#102b43] text-white hover:bg-[#125982]"
          }
          type="button"
          onClick={add}
          aria-label={text.addToCart + " · " + item.title}
        >
          <ShoppingBag aria-hidden className="size-4 shrink-0" />
          <span className="sm:hidden">{text.addToCartShort}</span>
          <span className="hidden sm:inline">{text.addToCart}</span>
        </button>
      )}
    </li>
  );
}

function SetupCost({ lang, products, rate }: Props) {
  const [days, setDays] = useState(6);
  const t = shoppingText[lang];
  const cost = compareSetup(products, rate?.price, days);
  if (!cost || !rate) return null;
  return (
    <section className="mb-9 grid gap-6 rounded-2xl bg-[#102b43] p-5 text-white sm:p-7 lg:grid-cols-[2fr_3fr] lg:gap-12">
      <div>
        <h2 className="text-2xl font-bold">{t.compare}</h2>
        <label className="mt-5 block">
          <span className="flex items-center justify-between gap-4 text-base font-medium">
            {t.days}
            <output className="min-w-12 rounded-lg bg-white p-1.5 text-center text-lg font-bold text-slate-900 tabular-nums">
              {days}
            </output>
          </span>
          <input
            className="mt-1 h-9 w-full cursor-pointer accent-ember"
            type="range"
            value={days}
            min={1}
            max={60}
            step={1}
            onChange={(e) => setDays(e.target.valueAsNumber)}
            aria-label={t.days}
          />
        </label>
        <Link
          to="/app/$slug"
          params={{ slug: rate.slug }}
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-bold text-slate-950 hover:bg-orange-300"
        >
          {t.rentSet}
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </Link>
      </div>
      <div>
        <div className="grid grid-cols-2 gap-4 border-b border-white/25 pb-3">
          <div aria-live="polite">
            <p className="text-slate-200">{t.rent}</p>
            <strong className="text-[1.65rem] tabular-nums">
              {formatPrice(cost.rental)}
            </strong>
            <p className="text-sm text-slate-200">
              {formatPrice(rate.price)} × {days}
            </p>
          </div>
          <div>
            <p className="text-slate-200">{t.buy}</p>
            <strong className="text-[1.65rem] tabular-nums">
              {formatPrice(cost.purchase)}
            </strong>
          </div>
        </div>
        <ul className="mt-2">
          {cost.parts.map((p) => (
            <li key={p.slug}>
              <Link
                to="/app/$slug"
                params={{ slug: p.slug }}
                className="flex items-baseline justify-between gap-3 py-1.5 text-sm underline-offset-4 hover:underline"
              >
                <span>{p.title}</span>
                <span className="shrink-0 tabular-nums">
                  {formatPrice(p.price)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-slate-300">{t.note}</p>
      </div>
    </section>
  );
}

export function GuideSelection(props: Props) {
  const { lang, topic, products } = props;
  const t = shoppingText[lang];
  const [budget, setBudget] = useState(500);
  const [length, setLength] = useState("");
  const lengths = [...new Set(products.flatMap((p) => p.lengths))].sort();
  const sizing = topic === "snowboard-size";
  const visible = filterProducts(
    products,
    topic === "sports-gifts" ? budget : Infinity,
    sizing ? length : "",
  );
  return (
    <section id="selection" className="mt-8 scroll-mt-24">
      {topic === "buy-or-rent-snowboard" && <SetupCost {...props} />}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold sm:text-3xl">{t.products}</h2>
        {topic === "sports-gifts" && (
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t.budget}
          >
            {[100, 200, 500].map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={budget === n}
                onClick={() => setBudget(n)}
                className="min-h-11 cursor-pointer rounded-lg bg-white px-3 text-sm font-semibold ring-1 ring-slate-300 hover:ring-[#102b43] aria-pressed:bg-[#102b43] aria-pressed:text-white"
              >
                {t.upTo} {formatPrice(n)}
              </button>
            ))}
          </div>
        )}
        {sizing && lengths.length > 0 && (
          <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">
            {t.length}
            <select
              value={length}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3"
              onChange={(e) => setLength(e.target.value)}
            >
              <option value="">{t.all}</option>
              {lengths.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {sizing && <p className="mb-4 text-sm text-slate-600">{t.fit}</p>}
      {visible.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {visible.map((item) => (
            <GuideItem key={item.slug} item={item} lang={lang} />
          ))}
        </ul>
      ) : (
        <p>{t.empty}</p>
      )}
    </section>
  );
}
