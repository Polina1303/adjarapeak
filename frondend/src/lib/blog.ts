import type { Lang } from "./i18n";
import { htmlLang } from "./winter-locale.ts";

export function blogPath(lang: Lang) {
  return `/${htmlLang[lang]}/blog` as const;
}
