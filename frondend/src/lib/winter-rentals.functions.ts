import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getDisplayPrice } from "./discount";
import { SKI_RENTAL_SLUGS } from "./rental-offers";

export const getWinterRentalRates = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const { data, error } = await supabase
        .from("rental_items")
        // As in the rental catalog, sale_price_per_day is absent on older databases.
        .select("*")
        .in("slug", Object.values(SKI_RENTAL_SLUGS))
        .eq("available", true)
        .eq("hidden", false)
        .abortSignal(AbortSignal.timeout(3000));
      if (error || !data) return [];

      return data.flatMap((item) => {
        const price = getDisplayPrice(
          item.price_per_day,
          item.sale_price_per_day,
        );
        return price > 0 ? [{ slug: item.slug, price }] : [];
      });
    } catch {
      // The category links still work if the live rates are unavailable.
      return [];
    }
  },
);
