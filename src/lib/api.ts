import {
  AuthUser,
  ArticleRecord,
  CapsuleSummary,
  Subscription,
  AnalyticsEvent,
  AnalyticsSummary,
  EmailDeliveryLog,
  EmailTemplateConfig,
  NewsletterList,
  WaitlistApiResponse,
  WaitlistSubmission,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

function buildApiUrl(path: string): string {
  const baseUrl = API_BASE_URL.replace(/\/+$/, "");
  const apiPath = `/${path.replace(/^\/+/, "")}`;
  return `${baseUrl}${apiPath}`;
}

/** Fired when the session can no longer be renewed; App signs the user out. */
export const SESSION_EXPIRED_EVENT = "wfi:session-expired";

// Endpoints that must never trigger a token rotation retry.
const NO_REFRESH_PATHS = [
  "/api/auth/login/",
  "/api/auth/logout/",
  "/api/auth/rotate-access-token/",
  // A bad verification link is a 400/401 about the link, not the session.
  "/api/auth/verify/",
];

let rotation: Promise<boolean> | null = null;

/**
 * Exchange the session (refresh) cookie for a fresh access-token cookie.
 * Concurrent 401s share one rotation request.
 */
function rotateAccessToken(): Promise<boolean> {
  if (!rotation) {
    rotation = fetch(buildApiUrl("/api/auth/rotate-access-token/"), {
      method: "POST",
      credentials: "include",
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        rotation = null;
      });
  }
  return rotation;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: { method?: HttpMethod; body?: unknown; headers?: HeadersInit } = {},
): Promise<T> {
  const send = () =>
    fetch(buildApiUrl(path), {
      method: options.method || "GET",
      credentials: "include",
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...options.headers,
      },
      body: options.body
        ? options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body)
        : undefined,
    });

  let response = await send();

  // The access token is short-lived; renew it from the session cookie once
  // and retry. If the session itself is gone, sign the user out locally.
  const canRefresh = !NO_REFRESH_PATHS.some((p) => path.startsWith(p));
  if (response.status === 401 && canRefresh) {
    if (await rotateAccessToken()) {
      response = await send();
    } else {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      data.message ||
        data.detail ||
        data.email?.[0] ||
        "Request failed.",
      response.status,
    );
  }

  return data as T;
}

function normalizeSubscriber(subscriber: any): WaitlistSubmission {
  return {
    ...subscriber,
    status: subscriber.status || "new",
    welcome_email_sent: Boolean(
      subscriber.welcome_email_sent ||
      subscriber.status === "contacted" ||
      subscriber.status === "converted",
    ),
    welcome_email_sent_at:
      subscriber.welcome_email_sent_at || subscriber.created_at,
  };
}

function normalizeEmailLog(log: any): EmailDeliveryLog {
  return {
    id: log.id,
    subscriber_id: log.subscriber?.id || log.subscriber_id || "",
    recipient_email: log.recipient_email,
    recipient_name:
      log.subscriber?.name || log.recipient_name || log.recipient_email,
    subject: log.subject,
    body_rendered: log.body || log.body_rendered || "",
    status: log.status,
    sent_at: log.created_at || log.sent_at,
    trigger_source: log.trigger_source || "auto_pipeline",
  };
}

function normalizeTemplate(template: any): EmailTemplateConfig {
  return {
    subject: template.subject,
    bodyTemplate: template.body || template.bodyTemplate || "",
    senderName: template.senderName || "The WaitForIt Team",
    senderEmail: template.senderEmail || "welcome@waitforit.dev",
  };
}

function normalizeAnalytics(payload: any): {
  summary: AnalyticsSummary;
  events: AnalyticsEvent[];
} {
  const summary = payload.summary || {};
  const totalSignups = summary.total_signups ?? summary.total_subscribers ?? 0;
  const developers = summary.developers ?? 0;
  const totalVisitors = summary.total_visitors ?? 0;
  const recentEvents = payload.recent_events || payload.events || [];

  return {
    summary: {
      total_visitors: totalVisitors,
      total_signups: totalSignups,
      conversion_rate: summary.conversion_rate ?? 0,
      developer_ratio:
        totalSignups > 0 ? Math.round((developers / totalSignups) * 100) : 0,
      emails_sent: summary.emails_sent ?? 0,
      email_delivery_rate: summary.email_delivery_rate ?? 0,
      page_views: summary.page_views ?? 0,
      account_signups: summary.account_signups ?? 0,
      tracked_signups: summary.tracked_signups ?? 0,
      email_open_rate: summary.email_open_rate ?? 0,
      top_role:
        summary.top_role || payload.subscribers_by_role?.[0]?.role || "Unknown",
      cta_clicks: summary.cta_clicks ?? 0,
      role_breakdown: Object.fromEntries(
        (payload.subscribers_by_role || []).map((item: any) => [
          item.role || "Unknown",
          item.count,
        ]),
      ),
      daily_metrics: summary.daily_metrics || [],
    },
    events: recentEvents.map((event: any) => ({
      id: event.id,
      event_name: event.event_name || event.event || "page_view",
      page: event.page || event.metadata?.page || "unknown",
      timestamp: event.timestamp || event.created_at,
      metadata: event.metadata || {},
    })),
  };
}

export async function joinWaitlist(payload: {
  name: string;
  email: string;
  is_developer: boolean;
  role: string;
  source: string;
}): Promise<WaitlistApiResponse> {
  const data = await apiRequest<any>("/api/v1/waitlist", {
    method: "POST",
    body: payload,
  });

  return {
    success: true,
    message: data.message || "You're on the list! Welcome to WaitForIt.",
    data: data.data ? normalizeSubscriber(data.data) : undefined,
  };
}

/** Random per-browser id so visits can be counted once; holds no user data. */
let visitorId = "";
function getVisitorId(): string {
  if (visitorId) return visitorId;
  try {
    visitorId = window.localStorage.getItem("wfi_visitor_id") || "";
  } catch {
    /* storage unavailable: fall through to an id for this page load */
  }
  if (!visitorId) {
    visitorId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    try {
      window.localStorage.setItem("wfi_visitor_id", visitorId);
    } catch {
      /* storage unavailable */
    }
  }
  return visitorId;
}

export async function trackAnalyticsEvent(
  eventName: AnalyticsEvent["event_name"],
  page: string,
  metadata?: Record<string, unknown>,
) {
  return apiRequest("/api/v1/analytics/event", {
    method: "POST",
    body: {
      event: eventName,
      visitor_id: getVisitorId(),
      metadata: { page, ...metadata },
    },
  });
}

export async function fetchDashboardData() {
  // Each panel loads independently so one failing endpoint can't blank the rest.
  const sections = [
    ["Subscribers", "/api/v1/waitlist"],
    ["Email logs", "/api/v1/email-pipeline/logs"],
    ["Email template", "/api/v1/email-template"],
    ["Metrics", "/api/v1/analytics"],
  ];
  const results = await Promise.allSettled(
    sections.map(([, path]) => apiRequest<any>(path)),
  );
  const [subscribers, emailLogs, template, analytics] = results.map((r) =>
    r.status === "fulfilled" ? r.value : null,
  );
  const errors = results.flatMap((r, i) =>
    r.status === "rejected"
      ? [`${sections[i][0]}: ${r.reason?.message || "Request failed."}`]
      : [],
  );
  const accessDenied = results.every(
    (r) =>
      r.status === "rejected" &&
      r.reason instanceof ApiError &&
      [401, 403].includes(r.reason.status),
  );

  return {
    errors,
    accessDenied,
    subscribers: subscribers
      ? ((subscribers.data || []).map(
          normalizeSubscriber,
        ) as WaitlistSubmission[])
      : null,
    emailLogs: emailLogs
      ? ((emailLogs.data || []).map(normalizeEmailLog) as EmailDeliveryLog[])
      : null,
    emailTemplate: template ? normalizeTemplate(template.data || {}) : null,
    analytics: analytics ? normalizeAnalytics(analytics) : null,
  };
}

export async function updateWaitlistSubscriber(
  id: string,
  body: Partial<WaitlistSubmission>,
) {
  return apiRequest(`/api/v1/waitlist/${id}`, {
    method: "PUT",
    body,
  });
}

export async function deleteWaitlistSubscriber(id: string) {
  return apiRequest(`/api/v1/waitlist/${id}`, {
    method: "DELETE",
  });
}

export async function resendWelcomeEmail(subscriberId: string) {
  return apiRequest<any>("/api/v1/email-pipeline/send", {
    method: "POST",
    body: { subscriber_id: subscriberId },
  });
}

export async function updateEmailTemplate(
  template: Partial<EmailTemplateConfig>,
) {
  return apiRequest("/api/v1/email-template", {
    method: "PUT",
    body: {
      subject: template.subject,
      body: template.bodyTemplate,
    },
  });
}

export async function exportWaitlistCsv() {
  const response = await fetch(`${API_BASE_URL}/api/v1/waitlist/export`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to export waitlist.");
  }

  return response.blob();
}

export async function subscribeNewsletter(email: string, source: string) {
  return apiRequest<{ message: string }>("/api/v1/newsletter/subscribe", {
    method: "POST",
    body: { email, source },
  });
}

/** Act on the token from an emailed newsletter link. */
export async function submitNewsletterLink(
  action: "confirm" | "unsubscribe",
  token: string,
) {
  return apiRequest<{ message: string }>(
    `/api/v1/newsletter/${action}/${encodeURIComponent(token)}`,
    { method: "POST" },
  );
}

export async function fetchNewsletterSubscribers() {
  return apiRequest<NewsletterList>("/api/v1/newsletter/subscribers");
}

export async function unsubscribeNewsletterSubscriber(id: string) {
  return apiRequest(`/api/v1/newsletter/subscribers/${id}/unsubscribe`, {
    method: "POST",
  });
}

export async function exportNewsletterCsv() {
  const send = () =>
    fetch(buildApiUrl("/api/v1/newsletter/subscribers/export"), {
      method: "POST",
      credentials: "include",
    });
  let response = await send();
  if (response.status === 401 && (await rotateAccessToken())) {
    response = await send();
  }
  if (!response.ok) {
    throw new Error("Unable to export newsletter subscribers.");
  }
  return response.blob();
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await apiRequest<{ user: AuthUser }>("/api/auth/me/");
    return data.user;
  } catch {
    return null;
  }
}

export async function updateUserProfile(
  payload: Partial<AuthUser>,
): Promise<AuthUser> {
  const data = await apiRequest<{ user: AuthUser }>("/api/auth/me/", {
    method: "PATCH",
    body: payload,
  });
  return data.user;
}

export async function loginUser(payload: { email: string; password: string }) {
  const data = await apiRequest<{ user: AuthUser }>("/api/auth/login/", {
    method: "POST",
    body: payload,
  });
  return data.user;
}

export async function registerUser(payload: {
  email: string;
  password: string;
}) {
  return apiRequest<{ message: string }>("/api/auth/register/", {
    method: "POST",
    body: payload,
  });
}

export async function logoutUser() {
  return apiRequest("/api/auth/logout/", {
    method: "GET",
  });
}

/** Consume a single-use email verification token from the emailed link. */
export async function verifyEmail(token: string) {
  return apiRequest<{ message: string }>(
    `/api/auth/verify/${encodeURIComponent(token)}/`,
    { method: "POST" },
  );
}

export async function requestPasswordReset(email: string) {
  return apiRequest<{ message: string }>("/api/auth/forgot-password/", {
    method: "POST",
    body: { email },
  });
}

export async function approveTerminalLogin(userCode: string) {
  return apiRequest<{ message: string }>("/api/auth/terminal/approve/", {
    method: "POST",
    body: { user_code: userCode },
  });
}

export async function getSubscription(): Promise<Subscription> {
  return apiRequest<Subscription>("/api/payment/subscription/");
}

export async function initializeSubscriptionPayment() {
  return apiRequest<{
    payment_url: string;
    access_code: string;
    reference: string;
  }>("/api/payment/subscription/", {
    method: "POST",
    headers: { "Idempotency-Key": crypto.randomUUID() },
    body: {},
  });
}

export async function cancelSubscription() {
  return apiRequest<Subscription>("/api/payment/subscription/", {
    method: "DELETE",
  });
}

export async function listCapsules(): Promise<CapsuleSummary[]> {
  const payload = await apiRequest<
    CapsuleSummary[] | { results?: CapsuleSummary[]; data?: CapsuleSummary[] }
  >("/api/memories/");
  if (Array.isArray(payload)) return payload;
  return payload.results || payload.data || [];
}

export async function listArticles(): Promise<ArticleRecord[]> {
  const payload = await apiRequest<
    ArticleRecord[] | { results?: ArticleRecord[]; data?: ArticleRecord[] }
  >("/api/articles/");
  if (Array.isArray(payload)) return payload;
  return payload.results || payload.data || [];
}

/** Articles from every public capsule. Requires a signed-in user. */
export async function listPublicArticles(): Promise<ArticleRecord[]> {
  const payload = await apiRequest<
    ArticleRecord[] | { results?: ArticleRecord[]; data?: ArticleRecord[] }
  >("/api/articles/public/");
  if (Array.isArray(payload)) return payload;
  return payload.results || payload.data || [];
}

export async function createArticle(
  capsuleId: string,
  prompt = "",
  styleSample = "",
): Promise<ArticleRecord> {
  return apiRequest<ArticleRecord>("/api/articles/", {
    method: "POST",
    body: { capsule: capsuleId, prompt, style_sample: styleSample },
  });
}

export async function createCapsule(payload: {
  title: string;
  description: string;
  maturity_date: string;
}) {
  return apiRequest<CapsuleSummary>("/api/memories/", {
    method: "POST",
    body: payload,
  });
}

export async function updateCapsule(
  id: string,
  payload: { aggregation_mode: "PER_USER" | "CAPSULE" },
) {
  return apiRequest<CapsuleSummary>(`/api/memories/${id}/`, {
    method: "PATCH",
    body: payload,
  });
}

export async function updateArticle(
  id: string,
  payload: Pick<ArticleRecord, "title" | "body" | "conclusion">,
) {
  return apiRequest<ArticleRecord>(`/api/articles/${id}/`, {
    method: "PATCH",
    body: payload,
  });
}

export async function deleteArticle(id: string) {
  return apiRequest<void>(`/api/articles/${id}/`, { method: "DELETE" });
}
