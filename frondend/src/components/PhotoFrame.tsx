import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";

type Props = {
  index: number;
  count: number;
  onSelect: (index: number) => void;
  className: string;
  children: ReactNode;
  compact?: boolean;
  mobileControlsBelow?: boolean;
  zoomed?: boolean;
};

/** Controls stay outside the card link or zoom button so they never trigger it. */
export function PhotoFrame({
  index,
  count,
  onSelect,
  className,
  children,
  compact,
  mobileControlsBelow,
  zoomed,
}: Props) {
  const { lang } = useLanguage();
  const labels = getSiteText(lang).hikes;
  const start = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  if (count < 2) return <div className={className}>{children}</div>;

  const step = (delta: number) => onSelect((index + delta + count) % count);
  const arrowPosition = mobileControlsBelow
    ? "max-sm:bottom-3 sm:top-1/2 sm:-translate-y-1/2"
    : "top-1/2 -translate-y-1/2";
  const arrow = `absolute z-10 ${arrowPosition} grid place-items-center rounded-full
    border border-black/10 bg-white/95 text-foreground shadow-sm hover:bg-ember hover:text-white
    focus-visible:ring-2 focus-visible:ring-ember ${compact ? "size-8" : "size-10"}`;

  return (
    <div
      className={className}
      style={{ touchAction: zoomed ? "none" : "pan-y pinch-zoom" }}
      role="group"
      data-photo-gallery
      aria-label={labels.galleryTitle}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        e.stopPropagation();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }}
      onPointerDown={(e) => {
        moved.current = false;
        start.current =
          !zoomed && e.isPrimary && e.button === 0
            ? { x: e.clientX, y: e.clientY }
            : null;
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={(e) => {
        const origin = start.current;
        start.current = null;
        if (!origin || zoomed) return;
        const dx = e.clientX - origin.x;
        if (
          Math.abs(dx) > 32 &&
          Math.abs(dx) > Math.abs(e.clientY - origin.y)
        ) {
          moved.current = true;
          step(dx > 0 ? -1 : 1);
        }
      }}
      onClickCapture={(e) => {
        if (moved.current && e.detail) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {children}
      <button
        type="button"
        aria-label={labels.galleryPreviousPhoto}
        className={`${arrow} ${compact ? "left-1" : "left-3"}`}
        onClick={() => step(-1)}
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        aria-label={labels.galleryNextPhoto}
        className={`${arrow} ${compact ? "right-1" : "right-3"}`}
        onClick={() => step(1)}
      >
        <ChevronRight className="size-5" />
      </button>
      <span
        aria-live="polite"
        aria-atomic="true"
        className={`pointer-events-none absolute bottom-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/65 px-2.5 py-1 font-body text-[11px] font-semibold tabular-nums text-white ${mobileControlsBelow ? "max-sm:bottom-5 max-sm:text-sm" : ""}`}
      >
        {index + 1} / {count}
      </span>
    </div>
  );
}
