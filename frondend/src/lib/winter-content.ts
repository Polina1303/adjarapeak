import type { Lang } from "./i18n";
import type { WinterTopic } from "./winter-pages";
import { travelCopy } from "./winter-travel-copy.ts";
import { gearCopy } from "./winter-gear-copy.ts";

export type WinterCopy = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: readonly { heading: string; body: string }[];
  faq: readonly { question: string; answer: string }[];
};

export function winterContent(lang: Lang, topic: WinterTopic): WinterCopy {
  return { ...travelCopy[lang], ...gearCopy[lang] }[topic];
}
