import type { Lang } from "./i18n";

export const htmlLang = { RU: "ru", EN: "en", GE: "ka" } as const;

// Editorial pages have their own URL per language.
export function winterLang(pathname: string): Lang | undefined {
  const locale =
    /^\/(ru|en|ka)\/(?:blog|(?:winter|guides)\/[a-z0-9][a-z0-9_-]*)\/?$/.exec(
      pathname,
    )?.[1];
  if (locale === "ka") return "GE";
  if (locale === "en") return "EN";
  if (locale === "ru") return "RU";
}

export function winterLanguageHref(
  { pathname, search, hash }: Pick<Location, "pathname" | "search" | "hash">,
  lang: Lang,
) {
  if (!winterLang(pathname)) return undefined;
  return pathname.replace(/^\/[^/]+/, `/${htmlLang[lang]}`) + search + hash;
}
