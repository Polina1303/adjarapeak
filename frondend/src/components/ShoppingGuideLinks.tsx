import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import {
  shoppingLabels,
  shoppingPath,
  shoppingTopics,
  type ShoppingTopic,
} from "@/lib/shopping-pages";

const headings = {
  RU: "Советы по выбору",
  EN: "Buying guides",
  GE: "რჩევები შერჩევისთვის",
};

export function ShoppingGuideLinks({
  topics = shoppingTopics,
}: {
  topics?: readonly ShoppingTopic[];
}) {
  const { lang } = useLanguage();
  if (!topics.length) return null;
  return (
    <nav
      aria-label={headings[lang]}
      data-no-translate
      className="mt-8 border-t border-slate-300/75 pt-6 font-sans"
    >
      <h2 className="mb-3 text-2xl font-bold text-[#102b43]">
        {headings[lang]}
      </h2>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {topics.map((topic) => (
          <li key={topic}>
            <a
              className="flex min-h-12 items-center justify-between gap-2 border-b border-slate-200 py-2 text-base font-semibold text-[#125982] underline-offset-4 hover:underline"
              href={shoppingPath(lang, topic)}
            >
              {shoppingLabels[lang][topic]}
              <ArrowUpRight className="size-4 shrink-0" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
