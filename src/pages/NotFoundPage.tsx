import React from "react";
import { PageView, Theme } from "../types";
import { PageLink } from "../components/PageLink";

interface NotFoundPageProps {
  setCurrentPage: (page: PageView) => void;
  theme: Theme;
}

export function NotFoundPage({ setCurrentPage, theme }: NotFoundPageProps) {
  const isLight = theme === "light";
  const links: { page: PageView; label: string }[] = [
    { page: "home", label: "Home" },
    { page: "how-it-works", label: "How it works" },
    { page: "integration-guide", label: "CLI docs" },
    { page: "contact", label: "FAQ" },
  ];

  return (
    <section className="max-w-2xl mx-auto px-4 pt-36 pb-24 text-center space-y-6">
      <p className="text-xs font-mono uppercase tracking-widest text-[#6B7A3D]">
        404
      </p>
      <h1 className="text-4xl font-serif font-extrabold text-[#8C5E3C]">
        Page not found
      </h1>
      <p className={isLight ? "text-[#605549]" : "text-[#A0A8B0]"}>
        There is no page at this address. It may have moved, or the link may be
        mistyped.
      </p>
      <nav className="flex flex-wrap justify-center gap-3 text-sm font-serif">
        {links.map(({ page, label }) => (
          <PageLink
            key={page}
            page={page}
            setCurrentPage={setCurrentPage}
            className="px-4 py-2 rounded-full border border-[#8C5E3C]/40 text-[#8C5E3C] hover:bg-[#8C5E3C]/10"
          >
            {label}
          </PageLink>
        ))}
      </nav>
    </section>
  );
}
