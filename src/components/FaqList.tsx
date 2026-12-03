import React from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "../data/initialData";
import { Theme } from "../types";

/**
 * The FAQ as native <details> elements: answers stay in the HTML when
 * collapsed, so crawlers and AI assistants can read them.
 */
export function FaqList({ theme }: { theme: Theme | string }) {
  const isLight = theme === "light";
  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((faq) => (
        <details
          key={faq.q}
          className={`group border rounded-xl overflow-hidden ${
            isLight ? "bg-white border-[#DCD5C9]" : "bg-[#1A1D1A] border-[#2C3325]"
          }`}
        >
          <summary className="cursor-pointer list-none p-5 flex items-center justify-between gap-4 text-sm font-serif font-bold text-[#8C5E3C] hover:text-[#6B7A3D] [&::-webkit-details-marker]:hidden">
            <h3>{faq.q}</h3>
            <ChevronDown className="w-4 h-4 shrink-0 transition-transform text-[#786E65] group-open:rotate-180 group-open:text-[#6B7A3D]" />
          </summary>
          <p
            className={`px-5 pb-5 text-xs leading-relaxed border-t pt-3 ${
              isLight
                ? "border-[#DCD5C9] text-[#4A423A]"
                : "border-white/5 text-[#A0A8B0]"
            }`}
          >
            {faq.a}
          </p>
        </details>
      ))}
    </div>
  );
}
