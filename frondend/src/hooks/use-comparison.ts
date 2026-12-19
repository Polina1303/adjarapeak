import { useEffect, useState } from "react";
import { z } from "zod";
import {
  COMPARISON_LIMIT,
  isComparisonCategory,
  isComparisonItem,
  toggleComparisonId,
  type ComparisonItem,
} from "@/lib/catalog-comparison";
import type { ShopCategory } from "@/lib/catalog.functions";

const listsSchema = z.array(
  z.object({
    categoryId: z.string().uuid(),
    ids: z.array(z.string().uuid()).min(1).max(COMPARISON_LIMIT),
  }),
);
type Lists = z.infer<typeof listsSchema>;
type Category = Pick<ShopCategory, "id" | "slug" | "title">;
type Scope = {
  kind: "shop" | "rentals";
  group: { slug: string };
  categories: Category[];
  activeCategory: Category | null;
};

export function useComparison({ kind, group, categories, activeCategory }: Scope) {
  const storageKey = `ap_comparison_${kind}`;
  const [lists, setLists] = useState<Lists>([]);
  const [filteredCategory, setFilteredCategory] = useState<string | null>(null);
  const eligible = (activeCategory ? [activeCategory] : categories).filter((category) =>
    isComparisonCategory(group.slug, category.slug),
  );
  const enabled = eligible.length > 0;

  useEffect(() => {
    setFilteredCategory(null);
    if (!enabled) return;
    try {
      setLists(listsSchema.parse(JSON.parse(sessionStorage.getItem(storageKey) ?? "[]")));
    } catch {
      setLists([]);
    }
  }, [enabled, storageKey, activeCategory?.id]);

  // The group view opens the most recently edited list. Each category keeps its own list.
  const visibleLists = lists.filter((list) => eligible.some((c) => c.id === list.categoryId));
  const current = visibleLists[0];
  const ids = current?.ids ?? [];
  const onlySelected = !!current && filteredCategory === current.categoryId;

  function update(categoryId: string, nextIds: string[]) {
    const next = lists.filter((list) => list.categoryId !== categoryId);
    if (nextIds.length) next.unshift({ categoryId, ids: nextIds });
    if (!nextIds.length || categoryId !== current?.categoryId) setFilteredCategory(null);
    setLists(next);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Selection still works in memory when browser storage is disabled.
    }
  }

  function forItem(item: ComparisonItem) {
    const category = eligible.find((c) => c.id === item.category_id);
    if (!category || !isComparisonItem(category.slug, item.title)) return null;
    const selectedIds = lists.find((list) => list.categoryId === category.id)?.ids ?? [];
    const selected = selectedIds.includes(item.id);
    return {
      selected,
      full: !selected && selectedIds.length >= COMPARISON_LIMIT,
      toggle: () => update(category.id, toggleComparisonId(selectedIds, item.id)),
    };
  }

  return {
    enabled,
    kind,
    ids,
    forItem,
    onlySelected,
    categoryId: current?.categoryId,
    toggleFilter: () => setFilteredCategory(onlySelected ? null : (current?.categoryId ?? null)),
    remove: (id: string) =>
      update(
        current.categoryId,
        ids.filter((other) => other !== id),
      ),
    clear: () => update(current.categoryId, []),
    options: visibleLists.map((list) => ({
      category: eligible.find((c) => c.id === list.categoryId)!,
      count: list.ids.length,
      select: () => update(list.categoryId, list.ids),
    })),
  };
}

export type Comparison = ReturnType<typeof useComparison>;
