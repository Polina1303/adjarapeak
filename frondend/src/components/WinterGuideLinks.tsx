import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import {
  guideText,
  winterLabels,
  winterPath,
  winterTopics,
  type WinterTopic,
} from "@/lib/winter-pages";

export function WinterGuideLinks({
  topics = winterTopics,
}: {
  topics?: readonly WinterTopic[];
}) {
  const { lang } = useLanguage();
  return (
    <nav
      aria-label={guideText[lang].plan}
      data-no-translate
      className="mt-8 border-t border-slate-300/75 pt-6 font-sans"
    >
      <h2 className="mb-3 text-2xl font-bold text-[#102b43]">
        {guideText[lang].plan}
      </h2>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {topics.map((topic) => (
          <li key={topic}>
            <a
              className="flex min-h-12 items-center justify-between gap-2 border-b border-slate-200 py-2 text-base font-semibold text-[#125982] underline-offset-4 hover:underline"
              href={winterPath(lang, topic)}
            >
              {winterLabels[lang][topic]}
              <ArrowUpRight className="size-4 shrink-0" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
