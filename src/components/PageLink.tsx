import React from "react";
import { PageView } from "../types";
import { pathForPage } from "../lib/routes";

interface PageLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  page: PageView;
  setCurrentPage: (page: PageView) => void;
  smooth?: boolean;
}

/**
 * A real link (crawlable, opens in a new tab) that switches pages in place on
 * a plain click.
 */
export function PageLink({
  page,
  setCurrentPage,
  smooth = false,
  onClick,
  children,
  ...rest
}: PageLinkProps) {
  return (
    <a
      href={pathForPage(page) ?? "/"}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        setCurrentPage(page);
        window.scrollTo(smooth ? { top: 0, behavior: "smooth" } : { top: 0 });
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
