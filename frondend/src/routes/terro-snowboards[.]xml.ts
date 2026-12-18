import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { boardSlugs, snowboardFeed } from "@/lib/snowboard-feed";

export const Route = createFileRoute("/terro-snowboards.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { data, error } = await supabase
          .from("shop_products")
          .select("slug,title,description,image,price,sale_price,in_stock,hidden")
          .in("slug", boardSlugs)
          .eq("hidden", false)
          .eq("in_stock", true)
          .gt("price", 0);
        // A failed catalogue query must not replace Merchant Center's feed with an empty file.
        if (error) return new Response("Catalogue unavailable", { status: 503 });
        return new Response(snowboardFeed(data), {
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
