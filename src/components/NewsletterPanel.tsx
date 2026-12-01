import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import {
  exportNewsletterCsv,
  fetchNewsletterSubscribers,
  unsubscribeNewsletterSubscriber,
} from "../lib/api";
import { NewsletterList, NewsletterSubscriber, Theme } from "../types";

const STATUSES: NewsletterSubscriber["status"][] = [
  "subscribed",
  "pending",
  "unsubscribed",
];

/** Admin dashboard tab: newsletter counts, list, export and removals. */
export const NewsletterPanel: React.FC<{ theme?: Theme }> = ({
  theme = "light",
}) => {
  const [list, setList] = useState<NewsletterList | null>(null);
  const [error, setError] = useState("");
  const isLight = theme === "light";
  const card = isLight
    ? "bg-[#F2ECE1]/70 border-[#DCD5C9]"
    : "bg-[#1A1D1A]/70 border-[#2C3325]";

  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (err: any) {
      setError(err.message || "Request failed.");
    }
  };

  const load = async () => setList(await fetchNewsletterSubscribers());

  useEffect(() => {
    run(load);
  }, []);

  const handleUnsubscribe = (subscriber: NewsletterSubscriber) => {
    if (!confirm(`Unsubscribe ${subscriber.email} from the newsletter?`)) return;
    run(async () => {
      await unsubscribeNewsletterSubscriber(subscriber.id);
      await load();
    });
  };

  const handleExport = () =>
    run(async () => {
      const url = window.URL.createObjectURL(await exportNewsletterCsv());
      const link = document.createElement("a");
      link.href = url;
      link.download = "newsletter-subscribers.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    });

  return (
    <div className="space-y-6">
      {error && (
        <p
          role="alert"
          className="p-3.5 rounded-xl bg-red-600/10 border border-red-600/30 text-red-600 text-xs"
        >
          {error}
        </p>
      )}

      {!list && !error && (
        <p className="text-sm text-[#786E65]">Loading newsletter...</p>
      )}

      {list && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {STATUSES.map((status) => (
              <div
                key={status}
                className={`p-6 rounded-2xl border shadow-soft ${card}`}
              >
                <div className="text-xs font-serif font-bold uppercase tracking-wider text-[#786E65]">
                  {status}
                </div>
                <div className="text-3xl font-serif font-bold text-[#8C5E3C]">
                  {list.counts[status]}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="px-4 py-2 rounded-full bg-[#8C5E3C] hover:bg-[#724A2D] text-[#FAF8F3] text-xs font-serif uppercase tracking-wider font-bold flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export newsletter CSV</span>
          </button>

          <div className={`border rounded-xl overflow-x-auto ${card}`}>
            <table className="w-full text-left text-xs">
              <thead className="font-serif uppercase text-[#8C5E3C]">
                <tr>
                  <th className="p-4">Email</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Added</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.data.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-[#786E65] italic"
                    >
                      No newsletter subscribers yet.
                    </td>
                  </tr>
                )}
                {list.data.map((subscriber) => (
                  <tr key={subscriber.id}>
                    <td className="p-4 font-mono">{subscriber.email}</td>
                    <td className="p-4">{subscriber.status}</td>
                    <td className="p-4">{subscriber.source || "-"}</td>
                    <td className="p-4">
                      {new Date(subscriber.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      {subscriber.status !== "unsubscribed" && (
                        <button
                          onClick={() => handleUnsubscribe(subscriber)}
                          className="text-red-600 hover:underline"
                        >
                          Unsubscribe
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
