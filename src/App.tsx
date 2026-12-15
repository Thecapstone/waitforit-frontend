import React, { useState, useEffect, useRef } from "react";
import { PageView, BlogPost, Theme, AuthUser } from "./types";
import { FEATURED_ARTICLES } from "./data/initialData";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { SignUpButton } from "./components/SignUpButton";
import { ArticleModal } from "./components/ArticleModal";

import { HomePage } from "./pages/HomePage";
import { WhyPage } from "./pages/WhyPage";
import { HowItWorksPage } from "./pages/HowItWorksPage";
import { FeaturesPage } from "./pages/FeaturesPage";
import { DevelopersPage } from "./pages/DevelopersPage";
import { RoadmapPage } from "./pages/RoadmapPage";
import { BlogPage } from "./pages/BlogPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { LoginPage } from "./pages/LoginPage";
import { IntegrationGuidePage } from "./pages/IntegrationGuidePage";
import { DashboardPage } from "./pages/DashboardPage";
import { UserDashboardPage } from "./pages/UserDashboardPage";
import { TerminalAuthorizePage } from "./pages/TerminalAuthorizePage";
import { VerifyEmailPage } from "./pages/VerifyEmailPage";
import { NewsletterLinkPage } from "./pages/NewsletterLinkPage";
import { AccountPages } from "./pages/AccountPages";
import { NotFoundPage } from "./pages/NotFoundPage";
import { GuidePage } from "./pages/GuidePage";
import { GUIDES } from "./data/guides";
import { BunnyCompanions } from "./components/BunnyCompanions";
import {
  SESSION_EXPIRED_EVENT,
  getCurrentUser,
  logoutUser,
  trackAnalyticsEvent,
} from "./lib/api";
import {
  PUBLIC_PAGES,
  SITE_URL,
  normalizePath,
  pageForPath,
  pathForPage,
} from "./lib/routes";

const DEFAULT_TITLE = PUBLIC_PAGES.home!.title;

interface AppProps {
  /** The address to render; set when prerendering, read from the browser otherwise. */
  url?: string;
}

export default function App({ url }: AppProps = {}) {
  const isBrowser = typeof window !== "undefined";
  const location = new URL(
    url ?? (isBrowser ? window.location.href : "/"),
    SITE_URL,
  );
  const paymentReturn = location.searchParams.has("payment");
  const initialPage: PageView = paymentReturn
    ? "settings"
    : (pageForPath(location.pathname) ?? "not-found");
  const [currentPage, setCurrentPage] = useState<PageView>(initialPage);
  const [theme, setTheme] = useState<Theme>(() =>
    isBrowser && window.localStorage.getItem("wfi_theme") === "dark"
      ? "dark"
      : "light",
  );
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState("");
  const [authLoading, setAuthLoading] = useState(true);
  const pendingTerminalCode =
    location.searchParams.get("code") ||
    (isBrowser && window.sessionStorage.getItem("wfi_pending_terminal_code")) ||
    "";

  const isLight = theme === "light";

  useEffect(() => {
    try {
      window.localStorage.setItem("wfi_theme", theme);
    } catch {
      /* storage unavailable (private mode); theme still applies this session */
    }
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Keep the address bar and tab title in step with the page. The first
  // update keeps the query string, which some pages read once they mount.
  const firstUrlSync = useRef(true);
  useEffect(() => {
    document.title =
      PUBLIC_PAGES[currentPage]?.title ??
      (currentPage === "not-found" ? "Page not found - WaitForIt" : DEFAULT_TITLE);
    const path = pathForPage(currentPage);
    if (path && normalizePath(window.location.pathname) !== path) {
      if (firstUrlSync.current) {
        window.history.replaceState(null, "", path + window.location.search);
      } else {
        window.history.pushState(null, "", path);
      }
    }
    firstUrlSync.current = false;
  }, [currentPage]);

  // Back and forward buttons.
  useEffect(() => {
    const onPopState = () =>
      setCurrentPage(pageForPath(window.location.pathname) ?? "not-found");
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Track page view event
  useEffect(() => {
    trackAnalyticsEvent("page_view", currentPage).catch(() => {});
  }, [currentPage]);

  useEffect(() => {
    getCurrentUser()
      .then((user) => {
        setCurrentUser(user);
        if (
          user &&
          initialPage === "home" &&
          normalizePath(window.location.pathname) === "/"
        ) {
          setCurrentPage("profile");
        }
      })
      .finally(() => setAuthLoading(false));
  }, []);

  // The server session ended (logged out elsewhere, expired, or revoked):
  // drop the local user so the UI stops showing "You are signed in."
  useEffect(() => {
    const onExpired = () => setCurrentUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  // Open a page from a primary call-to-action and record the click.
  const handleCta = (source: string, page: PageView) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
    trackAnalyticsEvent("cta_click", currentPage, { source }).catch(() => {});
  };

  const signUpCta = (source: string) => (
    <SignUpButton
      signedIn={Boolean(currentUser)}
      onSignUp={() => handleCta(source, "register")}
      onOpenProfile={() => {
        setCurrentPage("profile");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    />
  );

  const handleOpenArticle = (art?: BlogPost) => {
    setActiveArticle(art || FEATURED_ARTICLES[0]);
    trackAnalyticsEvent("blog_read", currentPage).catch(() => {});
  };

  const handleLogout = async () => {
    await logoutUser().catch(() => {});
    setCurrentUser(null);
    setCurrentPage("home");
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between transition-colors duration-300 ${
        isLight
          ? "text-[#2C2825] selection:bg-[#8C5E3C] selection:text-white"
          : "text-[#F5F2EA] selection:bg-[#6B7A3D] selection:text-white"
      }`}
    >
      {/* Sticky Top Header */}
      <Header
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        onLiveClick={() => handleCta("header_live", "how-it-works")}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        currentUser={currentUser}
        authLoading={authLoading}
        onLogout={handleLogout}
      />

      <BunnyCompanions theme={theme} />

      {/* Main Active Page View */}
      <main className="flex-grow">
        {currentPage === "home" && (
          <HomePage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("home_final_cta")}
            heroCta={signUpCta("home_hero")}
            onSeeHowItWorks={() => handleCta("home_hero", "how-it-works")}
            onOpenArticle={handleOpenArticle}
            theme={theme}
            currentUser={currentUser}
          />
        )}

        {currentPage === "why-waitforit" && (
          <WhyPage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("why_page")}
            theme={theme}
          />
        )}

        {currentPage === "how-it-works" && (
          <HowItWorksPage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("how_it_works_cta")}
            theme={theme}
          />
        )}

        {currentPage === "features" && (
          <FeaturesPage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("features_page_cta")}
            theme={theme}
          />
        )}

        {currentPage === "developers" && (
          <DevelopersPage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("developers_page_cta")}
            theme={theme}
          />
        )}

        {currentPage === "roadmap" && (
          <RoadmapPage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("roadmap_page_cta")}
            theme={theme}
          />
        )}

        {currentPage === "blog" && (
          <BlogPage
            setCurrentPage={setCurrentPage}
            onOpenArticle={handleOpenArticle}
            theme={theme}
            currentUser={currentUser}
          />
        )}

        {currentPage === "about" && (
          <AboutPage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("about_page_cta")}
            theme={theme}
          />
        )}

        {currentPage === "contact" && (
          <ContactPage setCurrentPage={setCurrentPage} theme={theme} />
        )}

        {currentPage === "login" && (
          <LoginPage
            setCurrentPage={setCurrentPage}
            theme={theme}
            currentUser={currentUser}
            onAuthenticated={setCurrentUser}
          />
        )}

        {currentPage === "register" && (
          <LoginPage
            setCurrentPage={setCurrentPage}
            theme={theme}
            currentUser={currentUser}
            onAuthenticated={setCurrentUser}
            initialMode="register"
          />
        )}

        {currentPage === "integration-guide" && (
          <IntegrationGuidePage
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta("integration_guide_cta")}
            theme={theme}
          />
        )}

        {currentPage === "terminal-authorize" && (
          <TerminalAuthorizePage
            code={pendingTerminalCode}
            currentUser={currentUser}
            setCurrentPage={setCurrentPage}
            theme={theme}
          />
        )}

        {currentPage === "verify-email" && (
          <VerifyEmailPage setCurrentPage={setCurrentPage} theme={theme} />
        )}

        {(currentPage === "newsletter-confirm" ||
          currentPage === "newsletter-unsubscribe") && (
          <NewsletterLinkPage
            action={
              currentPage === "newsletter-confirm" ? "confirm" : "unsubscribe"
            }
            setCurrentPage={setCurrentPage}
            theme={theme}
          />
        )}

        {currentPage === "dashboard" && currentUser?.role === "admin" && (
          <DashboardPage theme={theme} />
        )}

        {currentPage === "dashboard" &&
          currentUser &&
          currentUser.role !== "admin" && (
            <UserDashboardPage
              currentUser={currentUser}
              theme={theme}
              setCurrentPage={setCurrentPage}
            />
          )}

        {currentPage === "dashboard" && !currentUser && (
          <LoginPage
            setCurrentPage={setCurrentPage}
            theme={theme}
            currentUser={currentUser}
            onAuthenticated={setCurrentUser}
            adminRequired
          />
        )}

        {[
          "profile",
          "capsules",
          "logs",
          "articles",
          "capsule-detail",
          "log-detail",
          "article-detail",
          "settings",
        ].includes(currentPage) &&
          currentUser && (
            <AccountPages
              page={currentPage}
              currentUser={currentUser}
              theme={theme}
              setCurrentPage={setCurrentPage}
              selectedRecordId={selectedRecordId}
              setSelectedRecordId={setSelectedRecordId}
            />
          )}

        {[
          "profile",
          "capsules",
          "logs",
          "articles",
          "capsule-detail",
          "log-detail",
          "article-detail",
          "settings",
        ].includes(currentPage) &&
          !currentUser && (
            <LoginPage
              setCurrentPage={setCurrentPage}
              theme={theme}
              currentUser={currentUser}
              onAuthenticated={setCurrentUser}
            />
          )}
        {GUIDES.filter((g) => currentPage === `guide:${g.slug}`).map((g) => (
          <GuidePage
            key={g.slug}
            guide={g}
            setCurrentPage={setCurrentPage}
            signUpCta={signUpCta(`guide_${g.slug}`)}
            theme={theme}
          />
        ))}

        {currentPage === "not-found" && (
          <NotFoundPage setCurrentPage={setCurrentPage} theme={theme} />
        )}
      </main>

      {/* Footer */}
      <Footer
        setCurrentPage={setCurrentPage}
        theme={theme}
        currentUser={currentUser}
      />

      {/* Global Article Reading Modal */}
      <ArticleModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
        onGetStarted={() => handleCta("article_modal", "how-it-works")}
        theme={theme}
      />
    </div>
  );
}
