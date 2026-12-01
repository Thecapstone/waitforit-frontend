import React, { useEffect, useState } from "react";
import { AlertCircle, Check, Mail } from "lucide-react";
import { submitNewsletterLink } from "../lib/api";
import { PageView, Theme } from "../types";

interface NewsletterLinkPageProps {
  action: "confirm" | "unsubscribe";
  setCurrentPage: (page: PageView) => void;
  theme?: Theme;
}

const COPY = {
  confirm: {
    title: "Confirm your subscription",
    body: "Press the button to start receiving the WaitForIt newsletter.",
    button: "Confirm subscription",
  },
  unsubscribe: {
    title: "Unsubscribe",
    body: "Press the button to stop receiving the WaitForIt newsletter.",
    button: "Unsubscribe",
  },
};

/**
 * Landing page for emailed newsletter links. Nothing happens until the button
 * is pressed, because mail scanners open links automatically.
 */
export const NewsletterLinkPage: React.FC<NewsletterLinkPageProps> = ({
  action,
  setCurrentPage,
  theme = "light",
}) => {
  const [token] = useState(
    () => new URLSearchParams(window.location.search).get("token") || "",
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(
    token ? "" : "This link is missing its token.",
  );
  const isLight = theme === "light";
  const copy = COPY[action];

  useEffect(() => {
    // Keep the token out of browser history and later Referer headers.
    window.history.replaceState(null, "", "/");
  }, []);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await submitNewsletterLink(action, token);
      setMessage(response.message);
    } catch (err: any) {
      setError(err.message || "Unable to process this link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`pt-28 pb-20 max-w-xl mx-auto px-4 transition-colors ${
        isLight ? "text-[#2C2825]" : "text-[#F5F2EA]"
      }`}
    >
      <div
        className={`border rounded-3xl p-8 space-y-6 shadow-soft ${
          isLight
            ? "bg-[#F2ECE1]/80 border-[#DCD5C9]"
            : "bg-[#1A1D1A]/80 border-[#2C3325]"
        }`}
      >
        <div className="space-y-3 text-center">
          <Mail className="w-8 h-8 mx-auto text-[#8C5E3C]" />
          <h1 className="text-2xl font-serif font-extrabold text-[#8C5E3C]">
            {copy.title}
          </h1>
          {!message && token && (
            <p className="text-sm text-[#786E65]">{copy.body}</p>
          )}
        </div>

        {message && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-[#6B7A3D]/15 border border-[#6B7A3D]/30 text-[#6B7A3D] text-xs flex items-center space-x-2"
          >
            <Check className="w-4 h-4" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-600/10 border border-red-600/30 text-red-600 text-xs flex items-center space-x-2"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <button
          disabled={loading}
          onClick={
            message || !token ? () => setCurrentPage("home") : handleSubmit
          }
          className="w-full py-3 rounded-full bg-[#6B7A3D] text-[#FAF8F3] text-xs font-serif uppercase tracking-widest font-bold border border-[#576431] disabled:opacity-60"
        >
          {message || !token ? "Back to home" : copy.button}
        </button>
      </div>
    </div>
  );
};
