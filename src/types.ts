export type Theme = "light" | "dark";

export interface AuthUser {
  id?: string;
  email: string;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  location?: string;
  website_url?: string;
  github_url?: string;
  role?: "user" | "admin" | "tester" | string;
  is_verified?: boolean;
  is_premium?: boolean;
}

export interface Subscription {
  plan_code: string;
  amount: number;
  currency: string;
  status: "trialing" | "active" | "past_due" | "canceled" | "expired" | string;
  trial_ends_at?: string;
  current_period_end?: string;
  cancel_at_period_end: boolean;
  has_access: boolean;
}

export interface CapsuleSummary {
  id: string;
  creator_id?: string;
  title: string;
  description?: string;
  maturity_date: string;
  private: boolean;
  created_at: string;
  updated_at: string;
  aggregation_mode?: "PER_USER" | "CAPSULE";
  logs?: LogRecord[];
  articles?: ArticleRecord[];
}

export interface LogRecord {
  id: string;
  creator_id?: string;
  title: string;
  description: string;
  code_language?: string;
  code_framework?: string;
  created_at: string;
}

export interface ArticleRecord {
  id: string;
  capsule: string;
  author_id?: string;
  /** Present on public-feed articles (GET /api/articles/public/). */
  capsule_title?: string;
  author_name?: string;
  tag?: string;
  title: string;
  body?: string;
  content?: string;
  conclusion?: string;
  created_at: string;
  updated_at?: string;
}

export type RoleType =
  | "Backend Engineer"
  | "Full Stack"
  | "Frontend"
  | "DevOps"
  | "Platform"
  | "Student"
  | "Other";

export interface WaitlistSubmission {
  id: string;
  name: string;
  email: string;
  is_developer: boolean;
  role?: RoleType | string;
  created_at: string;
  status:
    | "new"
    | "contacted"
    | "converted"
    | "unsubscribed"
    | "pending"
    | "welcomed"
    | "beta_invited"
    | "archived";
  welcome_email_sent: boolean;
  welcome_email_sent_at?: string;
  source?: string;
}

export interface WaitlistApiResponse {
  success: boolean;
  message: string;
  duplicate?: boolean;
  data?: WaitlistSubmission;
}

export interface EmailDeliveryLog {
  id: string;
  subscriber_id: string;
  recipient_email: string;
  recipient_name: string;
  subject: string;
  body_rendered: string;
  status: "queued" | "rendering" | "sent" | "failed";
  sent_at: string;
  trigger_source: "auto_pipeline" | "manual_resend" | "admin_batch";
}

export interface EmailTemplateConfig {
  subject: string;
  bodyTemplate: string;
  senderName: string;
  senderEmail: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: "pending" | "subscribed" | "unsubscribed";
  source: string;
  created_at: string;
  subscribed_at: string | null;
  unsubscribed_at: string | null;
}

export interface NewsletterList {
  counts: Record<NewsletterSubscriber["status"], number>;
  data: NewsletterSubscriber[];
}

export interface AnalyticsEvent {
  id: string;
  event_name:
    | "waitlist_signup"
    | "cta_click"
    | "demo_play"
    | "guide_visit"
    | "page_view"
    | "email_opened"
    | "blog_read";
  page: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface AnalyticsSummary {
  total_visitors: number;
  total_signups: number;
  conversion_rate: number;
  developer_ratio: number;
  emails_sent: number;
  email_delivery_rate: number;
  page_views: number;
  account_signups: number;
  tracked_signups: number;
  email_open_rate: number;
  top_role: string;
  cta_clicks: number;
  role_breakdown: Record<string, number>;
  daily_metrics: {
    date: string;
    visitors: number;
    signups: number;
    cta_clicks: number;
  }[];
}

export type PageView =
  | "home"
  | "why-waitforit"
  | "how-it-works"
  | "features"
  | "developers"
  | "roadmap"
  | "blog"
  | "about"
  | "contact"
  | "login"
  | "register"
  | "integration-guide"
  | "terminal-authorize"
  | "verify-email"
  | "newsletter-confirm"
  | "newsletter-unsubscribe"
  | "dashboard"
  | "profile"
  | "capsules"
  | "logs"
  | "articles"
  | "capsule-detail"
  | "log-detail"
  | "article-detail"
  | "settings"
  | "not-found"
  | `guide:${string}`;

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  tags: string[];
  content: string;
  /** True for real articles generated from a public capsule. */
  community?: boolean;
}
