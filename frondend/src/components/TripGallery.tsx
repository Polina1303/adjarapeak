import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Expand, Images } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";
import { WINTER_TRIP_TEXT } from "@/lib/winter-trip-text";

const galleries = {
  goderdzi: ["goderdzi"],
  forestvilla: [
    "forestvilla",
    "balcony",
    "sauna",
    "showers",
    "lobby",
    "restaurant",
    "breakfast",
    "waffles",
  ],
} as const;

type GalleryId = keyof typeof galleries;

const path = (name: string) => `/winter-trips/${name}.jpg`;

function Viewer({ id }: { id: GalleryId }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const text = getSiteText(lang).hikes;
  const photos = galleries[id];
  const multiple = photos.length > 1;
  const [viewport, api] = useEmblaCarousel({
    loop: multiple,
    watchDrag: multiple,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => setActive(api.selectedScrollSnap());
    update();
    api.on("select", update);
    return () => {
      api.off("select", update);
    };
  }, [api]);

  return (
    <DialogContent
      data-no-translate
      closeLabel={t.close}
      className="block w-[96vw] max-w-5xl overflow-hidden rounded-xl border-0 bg-slate-950 p-0 font-body text-white [&>button:last-child]:grid [&>button:last-child]:size-10 [&>button:last-child]:place-items-center [&>button:last-child]:rounded-full [&>button:last-child]:bg-white [&>button:last-child]:text-slate-950 [&>button:last-child]:opacity-100"
      onKeyDown={(event) => {
        if (!multiple) return;
        if (event.key === "ArrowLeft") api?.scrollPrev();
        if (event.key === "ArrowRight") api?.scrollNext();
      }}
    >
      <DialogTitle className="sr-only">
        {id === "forestvilla" ? t.hotel : t.transferTitle}
      </DialogTitle>
      <div className="touch-pan-y overflow-hidden" ref={viewport}>
        <div className="flex">
          {photos.map((name, i) => (
            <img
              key={name}
              src={path(name)}
              alt={t.captions[name]}
              aria-hidden={active !== i}
              className={`max-h-[min(78dvh,calc(100dvh-7rem))] min-w-0 flex-[0_0_100%] object-contain ${multiple ? "aspect-3/2" : "aspect-4/3"}`}
              draggable={false}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 p-3">
        {multiple && (
          <button
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 hover:bg-white/30"
            aria-label={text.galleryPreviousPhoto}
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeft aria-hidden />
          </button>
        )}
        <DialogDescription
          className="flex-1 text-center text-base text-white"
          aria-live="polite"
        >
          {t.captions[photos[active]]}
          {multiple && (
            <span className="block text-sm text-slate-300">
              {active + 1} / {photos.length}
            </span>
          )}
        </DialogDescription>
        {multiple && (
          <button
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 hover:bg-white/30"
            aria-label={text.galleryNextPhoto}
            onClick={() => api?.scrollNext()}
          >
            <ChevronRight aria-hidden />
          </button>
        )}
      </div>
    </DialogContent>
  );
}

export function TripGallery({ id }: { id: GalleryId }) {
  const { lang } = useLanguage();
  const t = WINTER_TRIP_TEXT[lang];
  const photos = galleries[id];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          aria-label={`${t.openPhotos} · ${t.captions[photos[0]]}${photos.length > 1 ? ` · ${photos.length} ${t.photos}` : ""}`}
          className="group relative block size-full cursor-zoom-in overflow-hidden bg-slate-100 focus-visible:outline-offset-[-4px]"
        >
          <img
            src={path(photos[0])}
            className={`size-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-[1.03] ${id === "goderdzi" ? "object-[50%_66%]" : "object-[50%_54%]"}`}
            alt={t.captions[photos[0]]}
          />
          <span className="absolute top-3 right-3 flex items-center gap-2 rounded-lg bg-slate-950/80 px-3 py-2 text-sm font-semibold text-white">
            {photos.length > 1 ? (
              <>
                <Images className="size-4" aria-hidden />
                {photos.length} {t.photos}
              </>
            ) : (
              <Expand className="size-4" aria-hidden />
            )}
          </span>
        </button>
      </DialogTrigger>
      <Viewer id={id} />
    </Dialog>
  );
}
