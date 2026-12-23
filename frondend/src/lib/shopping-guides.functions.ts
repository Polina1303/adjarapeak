import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { shoppingTopics } from "./shopping-pages";
import { guideSlugs, selectGuideProducts } from "./shopping-selection";

const input = z.object({
  topic: z.enum(shoppingTopics),
  lang: z.enum(["RU", "EN", "GE"]),
});

export const getGuideProducts = createServerFn({ method: "GET" })
  .inputValidator((value) => input.parse(value))
  .handler(async ({ data: { topic, lang } }) => {
    try {
      const { data, error } = await supabase
        .from("shop_products")
        .select("slug,title,image,price,sale_price,in_stock,hidden,sizes")
        .in("slug", guideSlugs(topic))
        .eq("hidden", false)
        .eq("in_stock", true)
        .gt("price", 0)
        .abortSignal(AbortSignal.timeout(4500));
      if (error || !data) return [];
      return selectGuideProducts(topic, lang, data);
    } catch {
      // During a catalog timeout the article and links to the shop remain usable.
      return [];
    }
  });
