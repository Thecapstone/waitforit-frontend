// Pages that each answer one question developers search for. Every guide is
// prerendered, listed in the sitemap and linked from the footer.

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: string;
}

export interface Guide {
  slug: string;
  path: string;
  kind: "Guide" | "Comparison" | "Use cases";
  /** Short name for links. */
  label: string;
  title: string;
  description: string;
  intro: string;
  sections: GuideSection[];
}

export const GUIDES: Guide[] = [
  {
    slug: "architecture-decision-records",
    path: "/guides/architecture-decision-records",
    kind: "Guide",
    label: "How to write an ADR",
    title: "How to write an architecture decision record (ADR)",
    description:
      "What an architecture decision record is, what to put in one, a template you can copy, and how to capture the reasoning while you work so writing ADRs takes minutes.",
    intro:
      "An architecture decision record (ADR) is a short document that records one significant technical decision: the context, the decision itself, and its consequences. ADRs let a future engineer understand why a system is built the way it is without asking the person who built it.",
    sections: [
      {
        heading: "When to write an ADR",
        paragraphs: [
          "Write an ADR when a decision is hard to reverse or will surprise someone later. Typical examples are choosing a database, introducing a queue or cache, changing an API contract, picking a framework, or deciding not to do something that looks obvious.",
          "Small, easily reversed choices usually do not need one. A good test: if a new engineer would ask \"why is it done this way?\", the answer belongs in an ADR.",
        ],
      },
      {
        heading: "What goes in an ADR",
        bullets: [
          "Title: a short phrase naming the decision, such as \"Use Postgres for job queues\".",
          "Status: proposed, accepted, deprecated, or superseded by a later ADR.",
          "Context: the problem, the constraints, and the forces at play when the decision was made.",
          "Decision: what was chosen, stated plainly.",
          "Alternatives considered: the options rejected and why.",
          "Consequences: what becomes easier, what becomes harder, and what the team now has to live with.",
        ],
      },
      {
        heading: "An ADR template you can copy",
        code: `# ADR 7: Use Postgres for background job queues

Status: Accepted (2026-03-14)

## Context
Jobs are currently lost when the Redis instance restarts. We need
durable jobs without adding a new service to operate.

## Decision
Store jobs in a Postgres table and claim them with
SELECT ... FOR UPDATE SKIP LOCKED.

## Alternatives considered
- Redis with AOF persistence: still a second store to back up.
- A managed queue service: adds cost and a new failure mode.

## Consequences
- Jobs survive restarts and are backed up with the database.
- Throughput is limited to a few hundred jobs per second.`,
      },
      {
        heading: "Why most ADRs never get written",
        paragraphs: [
          "The reasoning behind a decision is clearest while you are making it: in the middle of a debugging session, a benchmark, or a design discussion. ADRs are usually written afterwards, when that detail has faded and other work is waiting, so they get skipped or written thinly.",
        ],
      },
      {
        heading: "Capture the reasoning first, write the ADR later",
        paragraphs: [
          "WaitForIt lets you record the raw reasoning at the moment it happens, with one terminal command, and keeps it as a searchable timeline. When it is time to write the ADR, the context, the rejected alternatives and the trade-offs are already written down.",
        ],
        code: `pip install waitforit-tech
wfi login
wfi log -t "Job queue: Postgres over Redis" -m "Redis restarts lose jobs. SKIP LOCKED gives us durable jobs without a new service. Rejected managed queues on cost."
wfi search "job queue"`,
      },
    ],
  },
  {
    slug: "waitforit-vs-adrs-in-the-repo",
    path: "/compare/waitforit-vs-adrs-in-the-repo",
    kind: "Comparison",
    label: "WaitForIt vs. ADRs in the repo",
    title: "WaitForIt vs. ADRs in the repo",
    description:
      "Architecture decision records kept as Markdown in the repository compared with WaitForIt's terminal decision log: what each is good at and how to use them together.",
    intro:
      "Keeping architecture decision records as Markdown files in the repository is a well-established practice. WaitForIt solves a different part of the problem: capturing reasoning continuously while you work. Many teams benefit from both.",
    sections: [
      {
        heading: "What ADRs in the repo do well",
        bullets: [
          "They live next to the code and are versioned with it.",
          "They are reviewed in pull requests like any other change.",
          "They need no extra tool or account.",
          "They are the formal, agreed record of significant decisions.",
        ],
      },
      {
        heading: "Where ADRs in the repo fall short",
        bullets: [
          "They are written after the fact, so detail from debugging and experiments is often lost.",
          "They only cover decisions someone judged significant enough to write up.",
          "Writing one means stopping work to create a file, fill a template and open a pull request.",
        ],
      },
      {
        heading: "What WaitForIt adds",
        bullets: [
          "One-command logging from the terminal with `wfi log`, or by voice with `wfi log -a`.",
          "A timestamped, searchable timeline of small decisions, dead ends and trade-offs, not only the big ones.",
          "Related logs grouped into capsules that can be turned into a full technical article.",
        ],
      },
      {
        heading: "Using them together",
        paragraphs: [
          "Log reasoning in WaitForIt as you work. When a decision is significant enough for an ADR, search your logs with `wfi search` and write the ADR from them. The ADR stays in the repository as the formal record; the logs keep the detail that led to it.",
        ],
      },
    ],
  },
  {
    slug: "waitforit-vs-notion-confluence",
    path: "/compare/waitforit-vs-notion-confluence",
    kind: "Comparison",
    label: "WaitForIt vs. Notion or Confluence",
    title: "WaitForIt vs. Notion or Confluence decision logs",
    description:
      "How a terminal-first engineering decision log compares with keeping a decision log page in a wiki such as Notion or Confluence.",
    intro:
      "Many teams keep a decision log as a table or page in a wiki such as Notion or Confluence. Wikis are good at shared, polished documentation. WaitForIt is built for capturing an engineer's reasoning at the moment it happens, without leaving the terminal.",
    sections: [
      {
        heading: "What a wiki decision log does well",
        bullets: [
          "Easy for non-engineers to read and comment on.",
          "Rich formatting, tables, and links to other company documents.",
          "Fits teams that already keep their documentation in the wiki.",
        ],
      },
      {
        heading: "Where it tends to break down for engineers",
        bullets: [
          "Updating it means switching from the terminal or editor to a browser, so entries get postponed.",
          "Pages drift out of date and become hard to trust.",
          "The detail of how a decision was reached, such as failed attempts and benchmarks, rarely makes it in.",
        ],
      },
      {
        heading: "How WaitForIt works differently",
        bullets: [
          "Log from where you already are: `wfi log` in the terminal, the website, or by voice.",
          "Every entry is timestamped and searchable, so the history stays trustworthy.",
          "Related entries can be turned into a readable technical article, which you can then share or paste into your wiki.",
        ],
      },
      {
        heading: "Which to choose",
        paragraphs: [
          "Use a wiki for documentation that many people edit and read. Use WaitForIt to capture engineering reasoning as it happens. The two work together: WaitForIt articles make good source material for wiki pages.",
        ],
      },
    ],
  },
  {
    slug: "document-why-code-changed",
    path: "/use-cases/document-why-code-changed",
    kind: "Use cases",
    label: "Document why code changed",
    title: "How to document why code changed: onboarding, postmortems and legacy code",
    description:
      "Use an engineering decision log to onboard new engineers faster, write better postmortems and explain old code that no one remembers.",
    intro:
      "Git shows what changed and when. Commit messages sometimes say why, but rarely capture the alternatives considered or the constraints at the time. An engineering decision log fills that gap. Here are three situations where it pays off.",
    sections: [
      {
        heading: "Onboarding new engineers",
        paragraphs: [
          "New engineers spend much of their first weeks asking why the system is built the way it is. A searchable log of decisions lets them answer many of those questions themselves, and shows them how the team reasons about trade-offs.",
        ],
      },
      {
        heading: "Writing postmortems",
        paragraphs: [
          "A good postmortem needs an accurate timeline: what was tried, what was observed and what was decided during the incident. Logging these as you go, with `wfi log` or by voice, gives you a timestamped record instead of a reconstruction from memory.",
        ],
      },
      {
        heading: "Explaining old code",
        paragraphs: [
          "Code that looks wrong is often right for a reason that was never written down: a vendor bug, a performance limit, a customer requirement. When that reason is logged, the next engineer can find it with a search instead of reverting the fix and rediscovering the problem.",
        ],
      },
      {
        heading: "How to start",
        code: `pip install waitforit-tech
wfi login
wfi log -t "Why the retry limit is 3" -m "Payment provider rate-limits after 4 attempts per minute; 3 keeps us under it."
wfi search "retry"`,
      },
    ],
  },
];
