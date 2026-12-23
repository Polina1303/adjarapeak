import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { priorityGearFeed, priorityGearSlugs } from "@/lib/priority-gear-feed";
import { getResponsiveImageProps } from "@/lib/responsive-image";

export const Route = createFileRoute("/priority-gear.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { data, error } = await supabase
          .from("shop_products")
          .select("slug,title,description,image,price,sale_price,in_stock,hidden")
          .in("slug", priorityGearSlugs)
          .eq("hidden", false)
          .eq("in_stock", true)
          .gt("price", 0);
        if (error || !data) return new Response("Catalogue unavailable", { status: 503 });
        const feed = priorityGearFeed(data, (image) => getResponsiveImageProps(image, "960px", 960).src);
        return new Response(feed, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=60",
            "X-Robots-Tag": "noindex",
          },
        });
      },
    },
  },
});
