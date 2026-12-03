import React from "react";
import { PageView, Theme } from "../types";
import { GUIDES, Guide } from "../data/guides";
import { PageLink } from "../components/PageLink";

interface GuidePageProps {
  guide: Guide;
  setCurrentPage: (page: PageView) => void;
  signUpCta: React.ReactNode;
  theme?: Theme;
}

// Renders `inline code` spans inside guide text.
function withCode(text: string) {
  return text.split(/(`[^`]+`)/).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code key={i} className="font-mono text-[0.92em] px-1 rounded bg-[#8C5E3C]/10">
        {part.slice(1, -1)}
      </code>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}

export const GuidePage: React.FC<GuidePageProps> = ({
  guide,
  setCurrentPage,
  signUpCta,
  theme = "light",
}) => {
  const isLight = theme === "light";
  const body = isLight ? "text-[#4A423A]" : "text-[#A0A8B0]";
  const related = GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <article
      className={`pt-28 pb-20 max-w-3xl mx-auto px-4 sm:px-6 space-y-12 ${
        isLight ? "text-[#2C2825]" : "text-[#F5F2EA]"
      }`}
    >
      <header className="space-y-4">
        <span className="text-xs font-serif font-bold uppercase tracking-widest text-[#8C5E3C]">
          {guide.kind}
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-extrabold text-[#8C5E3C] tracking-tight">
          {guide.title}
        </h1>
        <p className={`text-base leading-relaxed ${body}`}>{guide.intro}</p>
      </header>

      {guide.sections.map((section) => (
        <section key={section.heading} className="space-y-4">
          <h2 className="text-2xl font-serif font-bold text-[#8C5E3C]">
            {section.heading}
          </h2>
          {section.paragraphs?.map((p) => (
            <p key={p} className={`text-sm leading-relaxed ${body}`}>
              {withCode(p)}
            </p>
          ))}
          {section.bullets && (
            <ul className={`list-disc pl-5 space-y-2 text-sm leading-relaxed ${body}`}>
              {section.bullets.map((b) => (
                <li key={b}>{withCode(b)}</li>
              ))}
            </ul>
          )}
          {section.code && (
            <pre
              className={`text-xs font-mono leading-relaxed p-5 rounded-2xl border overflow-x-auto ${
                isLight
                  ? "bg-[#F2ECE1] border-[#DCD5C9] text-[#2C2825]"
                  : "bg-[#111315] border-[#2C3325] text-[#D8E0CC]"
              }`}
            >
              <code>{section.code}</code>
            </pre>
          )}
        </section>
      ))}

      <div
        className={`shadow-soft border rounded-3xl p-8 text-center space-y-6 ${
          isLight ? "bg-[#F2ECE1] border-[#DCD5C9]" : "bg-[#111315] border-[#2C3325]"
        }`}
      >
        <h2 className="text-2xl font-serif font-bold text-[#8C5E3C]">
          Start logging engineering decisions from your terminal.
        </h2>
        {signUpCta}
      </div>

      <nav className="space-y-3">
        <h2 className="text-sm font-serif font-bold uppercase tracking-widest text-[#8C5E3C]">
          Related
        </h2>
        <ul className="space-y-2 text-sm font-serif">
          {related.map((g) => (
            <li key={g.slug}>
              <PageLink
                page={`guide:${g.slug}`}
                setCurrentPage={setCurrentPage}
                className="text-[#6B7A3D] hover:underline"
              >
                {g.title}
              </PageLink>
            </li>
          ))}
          <li>
            <PageLink
              page="integration-guide"
              setCurrentPage={setCurrentPage}
              className="text-[#6B7A3D] hover:underline"
            >
              wfi CLI documentation
            </PageLink>
          </li>
        </ul>
      </nav>
    </article>
  );
};
