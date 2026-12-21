import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { catalogImageProps } from "@/lib/catalog-image";
import { LoadingImage } from "./LoadingIndicator";
import { PhotoFrame } from "./PhotoFrame";

type Props = {
  item: { slug: string; image: string | null; gallery: string[] };
  alt: string;
  badge?: string;
};

export function CatalogCardPhotos({ item, alt, badge }: Props) {
  const [index, setIndex] = useState(0);
  const photos = [item.image, ...item.gallery];
  const active = index < photos.length ? index : 0;
  return (
    <PhotoFrame
      className="catalog-media"
      compact
      index={active}
      count={photos.length}
      onSelect={setIndex}
    >
      <Link
        to="/app/$slug"
        params={{ slug: item.slug }}
        className="block size-full"
        draggable={false}
      >
        <LoadingImage
          {...catalogImageProps(photos[active])}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="catalog-media__image transition-transform duration-500 group-hover:scale-105"
        />
        {badge && (
          <span className="absolute top-2 right-2 bg-foreground text-background text-[10px] uppercase tracking-wider font-body font-bold px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </Link>
    </PhotoFrame>
  );
}
