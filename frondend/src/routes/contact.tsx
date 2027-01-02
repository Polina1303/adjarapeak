import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StoreSection } from "@/components/StoreSection";
import { canonicalLink } from "@/lib/seo";
import { STORE_HOURS_TEXT } from "@/lib/store-hours";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Спортивный магазин Adjara Peak в Батуми — адрес и контакты" },
      { name: "description", content: `Магазин Adjara Peak в Батуми, ул. Генерала Аслана Абашидзе, 19. ${STORE_HOURS_TEXT.RU}. Телефон +995 571 208 555.` },
      { property: "og:title", content: "Спортивный магазин Adjara Peak в Батуми" },
      { property: "og:description", content: "Адрес, телефон, часы работы и карта магазина спортивных товаров Adjara Peak в Батуми." },
    ],
    links: [canonicalLink("/contact")],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-16 lg:pt-18">
        <StoreSection heading="h1" />
      </div>
      <Footer />
    </div>
  );
}
