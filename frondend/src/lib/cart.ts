import { trackEvent } from "./analytics.ts";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "ap_cart_v2";
const LEGACY_COUNT = "ap_cart_count";
const LEGACY_ITEMS = "ap_cart_items";
const EVENT = "ap-cart-change";

// Cart drawer was removed; keeping a no-op so existing call sites stay valid.
export function openCart() {}

export type CartLineMeta = {
  title?: string;
  category?: string;
  image?: string | null;
  selectedColor?: string;
  selectedSize?: string;
  variantImage?: string;
  price?: number;
  kind?: "shop" | "rental";
  unit?: "" | "/сутки" | "/day" | "/დღე";
};
export type CartLine = { slug: string; qty: number } & CartLineMeta;
type CartVariant = Pick<CartLineMeta, "selectedColor" | "selectedSize" | "kind">;

// A rental is still booked once per slug. Shop variants share catalog data,
// but each size/color pair has its own quantity and checkout selection.
export function cartLineKey(line: CartVariant & { slug: string }): string {
  return JSON.stringify(
    line.kind === "rental"
      ? [line.slug]
      : [line.slug, line.selectedSize ?? "", line.selectedColor ?? ""],
  );
}

function matchesLine(line: CartLine, slug: string, variant?: CartVariant) {
  return variant === undefined
    ? line.slug === slug
    : cartLineKey(line) === cartLineKey({ ...variant, slug });
}

export function cartLineTitle(title: string, line: CartVariant, sizeLabel?: string) {
  const name = line.selectedColor ? `${title} (${line.selectedColor})` : title;
  return sizeLabel && line.selectedSize
    ? `${name} · ${sizeLabel} ${line.selectedSize}`
    : name;
}

function migrate(): CartLine[] | null {
  if (typeof window === "undefined") return null;
  const old = window.localStorage.getItem(LEGACY_ITEMS);
  if (!old) return null;
  try {
    const arr = JSON.parse(old);
    if (!Array.isArray(arr)) return null;
    const lines: CartLine[] = arr
      .filter((s) => typeof s === "string")
      .map((s) => ({ slug: s, qty: 1 }));
    window.localStorage.removeItem(LEGACY_ITEMS);
    window.localStorage.removeItem(LEGACY_COUNT);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    return lines;
  } catch {
    return null;
  }
}

function readLines(): CartLine[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const migrated = migrate();
    return migrated ?? [];
  }
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x.slug === "string")
      .map((x) => ({
        slug: x.slug,
        qty: Math.max(1, Number(x.qty) || 1),
        category: typeof x.category === "string" ? x.category : undefined,
        title: typeof x.title === "string" ? x.title : undefined,
        image: typeof x.image === "string" ? x.image : null,
        selectedColor:
          typeof x.selectedColor === "string" ? x.selectedColor : undefined,
        selectedSize:
          typeof x.selectedSize === "string" ? x.selectedSize : undefined,
        variantImage:
          typeof x.variantImage === "string" ? x.variantImage : undefined,
        price: typeof x.price === "number" ? x.price : undefined,
        kind: x.kind === "rental" || x.kind === "shop" ? x.kind : undefined,
        unit:
          x.unit === "/сутки" || x.unit === "/day" || x.unit === "/დღე"
            ? x.unit
            : x.unit === ""
              ? ""
              : undefined,
      }));
  } catch {
    return [];
  }
}

function writeLines(lines: CartLine[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(qty = 1, slug?: string, meta?: CartLineMeta) {
  if (!slug) return;
  const lines = readLines();
  const idx = lines.findIndex((l) => matchesLine(l, slug, meta ?? {}));
  if (idx >= 0)
    lines[idx] = { ...lines[idx], ...meta, qty: lines[idx].qty + qty };
  else lines.push({ slug, qty, ...meta });
  writeLines(lines);
  trackEvent("add_to_cart", {
    category:
      meta?.category ??
      (slug.startsWith("giftcard-") ? "gift_card" : (meta?.kind ?? "catalog")),
    ecommerce: {
      currency: "GEL",
      ...(typeof meta?.price === "number" ? { value: meta.price * qty } : {}),
      items: [
        {
          item_id: slug,
          item_name: meta?.title,
          item_category:
            meta?.category ??
            (slug.startsWith("giftcard-")
              ? "gift_card"
              : (meta?.kind ?? "catalog")),
          quantity: qty,
          ...(typeof meta?.price === "number" ? { price: meta.price } : {}),
        },
      ],
    },
  });
}

export function setCartQty(slug: string, qty: number, variant?: CartVariant) {
  const lines = readLines();
  const idx = lines.findIndex((l) => matchesLine(l, slug, variant));
  if (idx < 0) return;
  if (qty <= 0) {
    writeLines(lines.filter((_, i) => i !== idx));
  } else {
    lines[idx] = { ...lines[idx], qty };
    writeLines(lines);
  }
}

export function removeFromCart(slug: string, variant?: CartVariant) {
  writeLines(readLines().filter((l) => !matchesLine(l, slug, variant)));
}

export function clearCart() {
  writeLines([]);
}

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

let cachedLines: CartLine[] = [];
let cachedKey = "__init__";
function getLinesSnapshot(): CartLine[] {
  if (typeof window === "undefined") return cachedLines;
  const raw = window.localStorage.getItem(STORAGE_KEY) ?? "";
  if (raw !== cachedKey) {
    cachedKey = raw;
    cachedLines = readLines();
  }
  return cachedLines;
}
const emptyLines: CartLine[] = [];

export function useCartLines(): CartLine[] {
  return useSyncExternalStore(subscribe, getLinesSnapshot, () => emptyLines);
}

export function cartItemCount(lines: readonly CartLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function useCartCount(): number {
  return useSyncExternalStore(
    subscribe,
    () => cartItemCount(getLinesSnapshot()),
    () => 0,
  );
}

export function isInCart(slug: string | undefined, variant?: CartVariant): boolean {
  return !!slug && getLinesSnapshot().some((line) => matchesLine(line, slug, variant));
}

export function useIsInCart(slug: string | undefined, variant?: CartVariant): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isInCart(slug, variant),
    () => false,
  );
}
