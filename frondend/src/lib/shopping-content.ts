import type { Lang } from "./i18n";
import type { WinterCopy } from "./winter-content";
import type { ShoppingTopic } from "./shopping-pages";
import { boardCopy } from "./shopping-board-copy.ts";
import { outfitCopy } from "./shopping-outfit-copy.ts";
import { valueCopy } from "./shopping-value-copy.ts";

export function shoppingContent(lang: Lang, topic: ShoppingTopic): WinterCopy {
  return { ...boardCopy[lang], ...outfitCopy[lang], ...valueCopy[lang] }[topic];
}
