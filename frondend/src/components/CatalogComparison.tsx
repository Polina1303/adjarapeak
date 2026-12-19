import { Link } from "@tanstack/react-router";
import { Check, ChartNoAxesColumn, LoaderCircle, X } from "lucide-react";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useComparison, type Comparison } from "@/hooks/use-comparison";
import { COMPARISON_LIMIT, comparisonRows, type ComparisonItem } from "@/lib/catalog-comparison";
import { getComparisonItems, type ShopCategory } from "@/lib/catalog.functions";
import { catalogImageProps } from "@/lib/catalog-image";
import { CATALOG_UI_TEXT } from "@/lib/catalog-ui-text";
import { COMPARISON_TEXT } from "@/lib/comparison-text";
import { useLanguage } from "@/lib/i18n";
import { getSiteText } from "@/lib/site-translations";

export function CompareButton({ item, comparison }: { item: ComparisonItem; comparison: Comparison }) {
  const { lang } = useLanguage();
  const text = COMPARISON_TEXT[lang];
  const control = comparison.forItem(item);
  if (!control) return null;
  const Icon = control.selected ? Check : ChartNoAxesColumn;
  return (
    <button
      type="button"
      data-no-translate
      aria-pressed={control.selected}
      aria-label={`${control.selected ? text.remove : text.compare} — ${item.title}`}
      onClick={() => (control.full ? toast.info(text.full) : control.toggle())}
      className={`mb-2 flex min-h-10 w-full items-center justify-center gap-1 rounded-full border px-1 text-[10px] min-[360px]:text-xs font-bold transition-colors hover:border-ember focus-visible:outline-2 ${control.selected ? "border-ember bg-ember/10" : "border-border bg-background"}`}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {control.selected ? text.selected : text.compare}
    </button>
  );
}

export function ComparisonFilter({ comparison }: { comparison: Comparison }) {
  const { lang } = useLanguage();
  const text = COMPARISON_TEXT[lang];
  if (!comparison.enabled) return null;
  const count = comparison.ids.length;
  const button = (
    <button
      type="button"
      data-no-translate
      aria-pressed={count ? comparison.onlySelected : undefined}
      onClick={count ? comparison.toggleFilter : undefined}
      className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm uppercase tracking-wider transition-colors hover:border-ember ${comparison.onlySelected ? "border-foreground bg-foreground text-background" : "border-border"}`}
    >
      <ChartNoAxesColumn className="size-4" aria-hidden="true" />
      {count ? `${text.onlySelected} (${count})` : text.title}
    </button>
  );
  if (count) return button;
  return (
    <Popover>
      <PopoverTrigger asChild>{button}</PopoverTrigger>
      <PopoverContent data-no-translate collisionPadding={12} className="text-sm">
        {text.start}
      </PopoverContent>
    </Popover>
  );
}

export function ComparisonBar({ comparison }: { comparison: Comparison }) {
  const { lang } = useLanguage();
  const text = COMPARISON_TEXT[lang];
  const count = comparison.ids.length;
  if (!count) return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 flex justify-center pl-3 pr-[4.5rem] sm:px-20 lg:bottom-5">
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border bg-background p-1.5 shadow-[0_6px_30px_#0003] sm:rounded-full">
        {comparison.options.length > 1 && (
          <select
            aria-label={text.title}
            value={comparison.categoryId}
            onChange={(event) =>
              comparison.options.find(({ category }) => category.id === event.target.value)?.select()
            }
            className="h-9 min-w-0 max-w-full basis-full rounded-full bg-secondary px-3 text-xs sm:max-w-52 sm:basis-auto"
          >
            {comparison.options.map(({ category, count }) => (
              <option key={category.id} value={category.id}>
                {category.title} ({count})
              </option>
            ))}
          </select>
        )}
        {count === 1 ? (
          <span
            data-no-translate
            role="status"
            className="flex min-h-11 min-w-0 flex-auto items-center gap-2 pl-2 text-xs font-bold max-sm:basis-36 sm:px-4"
          >
            <ChartNoAxesColumn className="size-4 shrink-0 text-ember" aria-hidden="true" />
            {text.more}
          </span>
        ) : (
          <Dialog key={comparison.categoryId}>
            <DialogTrigger asChild>
              <button
                type="button"
                data-no-translate
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-4 text-sm font-bold text-background hover:bg-foreground/85 sm:px-6"
              >
                <ChartNoAxesColumn className="size-4 text-ember" aria-hidden="true" />
                {text.compare} ({count}/{COMPARISON_LIMIT})
              </button>
            </DialogTrigger>
            <DialogContent
              closeLabel={text.close}
              aria-describedby={undefined}
              className="z-[60] flex max-h-[92dvh] w-[96vw] max-w-6xl flex-col gap-0 overflow-hidden rounded-xl p-0 [&>button]:right-2 [&>button]:top-2 [&>button]:p-2"
              overlayClassName="z-[55] bg-black/55"
            >
              <ComparisonTable comparison={comparison} />
            </DialogContent>
          </Dialog>
        )}
        <button
          type="button"
          onClick={comparison.clear}
          title={text.clear}
          aria-label={text.clear}
          className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-secondary"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body,
  );
}

function ComparisonTable({ comparison }: { comparison: Comparison }) {
  const { lang } = useLanguage();
  const text = COMPARISON_TEXT[lang];
  const common = getSiteText(lang).common;
  const catalog = CATALOG_UI_TEXT[lang];
  const [differences, setDifferences] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<ComparisonItem[] | null>(null);
  // Removing columns while the dialog is open should not restart the request.
  const [request] = useState(() => ({
    kind: comparison.kind,
    categoryId: comparison.categoryId,
    ids: comparison.ids,
  }));

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    getComparisonItems({ data: request })
      .then((items) => {
        if (!cancelled) setLoaded(items);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [request, attempt]);

  const shop = comparison.kind === "shop";
  const items = loaded?.filter((item) => comparison.ids.includes(item.id)) ?? [];
  const rows = comparisonRows(
    items,
    {
      ...text,
      perDay: common.perDay,
      available: shop ? catalog.inStock : catalog.available,
      unavailable: shop ? common.outOfStock : common.occupied,
    },
    comparison.options[0].category.slug,
  ).filter((row) => !differences || row.different);

  return (
    <>
      <div
        data-no-translate
        className="flex flex-wrap items-center justify-between gap-x-4 border-b py-2 pl-4 pr-12 sm:py-3 sm:pl-6"
      >
        <DialogTitle className="text-lg sm:text-2xl">{text.title}</DialogTitle>
        {items.length >= 2 && (
          <label className="flex min-h-9 cursor-pointer items-center gap-2 text-xs font-bold sm:text-sm">
            <input
              type="checkbox"
              checked={differences}
              onChange={(event) => setDifferences(event.target.checked)}
              className="size-4 accent-ember"
            />
            {text.differences}
          </label>
        )}
      </div>
      {failed ? (
        <div data-no-translate role="alert" className="p-8 text-center">
          <p>{text.error}</p>
          <button
            type="button"
            onClick={() => setAttempt(attempt + 1)}
            className="mt-3 rounded-full border px-5 py-2"
          >
            {text.retry}
          </button>
        </div>
      ) : !loaded ? (
        <p data-no-translate role="status" className="flex items-center justify-center gap-3 p-10 text-sm">
          <LoaderCircle className="size-5 animate-spin text-ember" aria-hidden="true" />
          {text.loading}
        </p>
      ) : items.length !== comparison.ids.length ? (
        <div data-no-translate role="status" className="p-6 text-center">
          <p>{text.missing}</p>
          <button type="button" onClick={comparison.clear} className="mt-3 rounded-full border px-5 py-2">
            {text.clear}
          </button>
        </div>
      ) : (
        <div className="min-h-0 overflow-auto overscroll-contain" tabIndex={0}>
          <table
            aria-label={text.title}
            className="w-full table-fixed border-separate border-spacing-0 text-left text-xs [overflow-wrap:anywhere] sm:text-sm"
            style={{ minWidth: `${items.length * 145}px` }}
          >
            <thead className="sticky top-0 z-10 bg-background">
              <tr>
                <th className="hidden w-44 border-b md:table-cell lg:w-52" aria-label={text.title} />
                {items.map((item) => (
                  <th
                    key={item.id}
                    scope="col"
                    className="relative border-b border-l px-2 py-3 align-top sm:px-4"
                  >
                    <button
                      type="button"
                      onClick={() => comparison.remove(item.id)}
                      aria-label={`${text.remove} — ${item.title}`}
                      className="absolute right-0.5 top-0.5 grid size-9 place-items-center rounded-full bg-background/90 hover:bg-secondary"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                    <DialogClose asChild>
                      <Link to="/app/$slug" params={{ slug: item.slug }} className="block hover:underline">
                        <img
                          {...catalogImageProps(item.image, "100px", 240)}
                          alt=""
                          className="mx-auto mb-2 h-[clamp(2.25rem,10dvh,6rem)] w-2/3 object-contain"
                        />
                        <span className="line-clamp-3 leading-snug">{item.title}</span>
                      </Link>
                    </DialogClose>
                  </th>
                ))}
              </tr>
            </thead>
            {rows.map(({ label, values }) => (
              <tbody key={label}>
                <tr className="md:hidden">
                  <th
                    colSpan={items.length}
                    scope="rowgroup"
                    className="border-b bg-secondary/75 py-1.5 text-[11px]"
                  >
                    <span className="sticky left-2 inline-block max-w-[85vw]">{label}</span>
                  </th>
                </tr>
                <tr>
                  <th
                    scope="row"
                    className="hidden border-b bg-secondary/50 px-4 py-3 align-top text-xs md:table-cell"
                  >
                    {label}
                  </th>
                  {items.map((item, index) => (
                    <td
                      key={item.id}
                      className={`whitespace-pre-line border-b border-l p-2 align-top leading-relaxed sm:px-4 sm:py-3 ${label === text.price ? "text-base font-bold sm:text-lg" : "font-['Helvetica_Neue',Arial,sans-serif]"}`}
                    >
                      {values[index] || "—"}
                    </td>
                  ))}
                </tr>
              </tbody>
            ))}
          </table>
          {!rows.length && (
            <p data-no-translate className="p-6 text-center text-sm">
              {text.same}
            </p>
          )}
        </div>
      )}
    </>
  );
}

export function ItemComparison({
  item,
  category,
  group,
}: {
  item: ComparisonItem;
  category: ShopCategory;
  group: { slug: string };
}) {
  const comparison = useComparison({
    kind: "price" in item ? "shop" : "rentals",
    group,
    categories: [category],
    activeCategory: category,
  });
  if (!comparison.forItem(item)) return null;
  return (
    <>
      <div className="mb-4 max-w-52">
        <CompareButton item={item} comparison={comparison} />
      </div>
      <ComparisonBar comparison={comparison} />
    </>
  );
}
