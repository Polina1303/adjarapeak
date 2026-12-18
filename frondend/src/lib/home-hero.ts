import ski from "@/assets/banner-ski.jpg";
import camping from "@/assets/hero-camping.jpg";
import climbing from "@/assets/climbing-promo.jpeg";
import service from "@/assets/nikita-bike-service-2.jpg";
import hikes from "@/assets/hero-hikes.jpg";
import { getResponsiveImageProps } from "./responsive-image";
import { SKI_SEASON } from "./winter-trips";

function heroImage(
  name: string,
  fallback: string,
  sizes = "(min-width: 1400px) 1336px, calc(100vw - 32px)",
) {
  const image = getResponsiveImageProps(`hero/${name}`, sizes, 1280);
  return { ...image, src: image.src ?? fallback };
}

const snowboard = getResponsiveImageProps(
  "snow.webp",
  "(min-width: 1400px) 1336px, 100vw",
  960,
);

export const heroImages = {
  // Size the panoramic image for the full width of the slope before object-cover crops it.
  ski: heroImage("banner-ski.jpg", ski, "(min-width: 640px) 1536px, 1024px"),
  shop: SKI_SEASON
    ? {
        ...snowboard,
        src: snowboard.src ?? "/img/snow.webp",
        srcSet:
          snowboard.srcSet &&
          `${snowboard.srcSet}, /img/snow.webp ${snowboard.width}w`,
      }
    : heroImage("hero-camping.jpg", camping),
  climbing: heroImage("climbing-promo.jpeg", climbing),
  service: heroImage("nikita-bike-service-2.jpg", service),
  trips: SKI_SEASON
    ? { src: "/winter-trips/slopes-group.jpg", width: 853, height: 1280 }
    : heroImage("hero-hikes.jpg", hikes),
};

export const heroOrder = SKI_SEASON
  ? ([
      "ski",
      "trips",
      "shop",
      "climbing",
      // "service", // Велосервис скрыт на зиму.
    ] as const)
  : (["shop", "ski", "climbing", "service", "trips"] as const);

export const firstHeroImage = heroImages[heroOrder[0]];
