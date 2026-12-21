import { useRef, useEffect } from "react";
import { catalogImageProps } from "@/lib/catalog-image";

export function PhotoThumbnails({
  photos,
  index,
  onSelect,
}: {
  photos: (string | null)[];
  index: number;
  onSelect: (index: number) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = strip.current;
    const thumb = row?.children[index] as HTMLElement | undefined;
    if (!row || !thumb) return;
    const left = thumb.offsetLeft - row.scrollLeft;
    if (left < 0 || left + thumb.offsetWidth > row.clientWidth) {
      row.scrollLeft += left - (row.clientWidth - thumb.offsetWidth) / 2;
    }
  }, [index]);

  if (photos.length < 2) return null;
  return (
    <div ref={strip} className="relative flex gap-2 overflow-x-auto p-1">
      {photos.map((photo, i) => (
        <button
          type="button"
          key={photo}
          aria-label={`${i + 1} / ${photos.length}`}
          aria-pressed={i === index}
          onClick={() => onSelect(i)}
          className="size-16 shrink-0 rounded-xl border border-border bg-white p-1 hover:border-ember aria-pressed:border-ember aria-pressed:ring-1 aria-pressed:ring-ember"
        >
          <img
            {...catalogImageProps(photo, "64px", 160)}
            alt=""
            loading="lazy"
            className="size-full object-contain"
          />
        </button>
      ))}
    </div>
  );
}
