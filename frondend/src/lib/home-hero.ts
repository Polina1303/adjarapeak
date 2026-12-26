import ski from "@/assets/banner-ski.jpg";
import camping from "@/assets/hero-camping.jpg";
import climbing from "@/assets/climbing-promo.jpeg";
import service from "@/assets/nikita-bike-service-2.jpg";
import hikes from "@/assets/hero-hikes.jpg";
import { getResponsiveImageProps } from "./responsive-image";
import { SKI_SEASON } from "./winter-trips";
import { winterHeroCategories } from "./winter-hero-categories";

function heroImage(
  name: string,
  fallback: string,
  sizes = "(min-width: 1400px) 1336px, calc(100vw - 32px)",
) {
  const image = getResponsiveImageProps(`hero/${name}`, sizes, 1280);
  return { ...image, src: image.src ?? fallback };
}

export const heroImages = {
  // Size the panoramic image for the full width of the slope before object-cover crops it.
  ski: heroImage("banner-ski.jpg", ski, "(min-width: 640px) 1536px, 1024px"),
  shop: heroImage("hero-camping.jpg", camping),
  climbing: heroImage("climbing-promo.jpeg", climbing),
  service: heroImage("nikita-bike-service-2.jpg", service),
  trips: heroImage("hero-hikes.jpg", hikes),
};

export const heroOrder = SKI_SEASON
  ? (["ski", ...winterHeroCategories, "climbing"] as const)
  : (["shop", "ski", "climbing", "service", "trips"] as const);

export const firstHeroImage = heroImages[heroOrder[0]];
