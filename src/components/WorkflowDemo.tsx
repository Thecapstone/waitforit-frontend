import React, { useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Layers,
  ListChecks,
  Pause,
  PenLine,
  Play,
  Presentation,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { Theme } from "../types";

/*
 * The WaitForIt pipeline as a row of connected nodes, in the style of a
 * workflow editor: log -> capsule -> choose a voice -> evidence check ->
 * article. It steps through on its own; clicking a node (or a voice) stops
 * the autoplay and shows that step in the panel below.
 */

type VoiceId = "article" | "journal" | "abstract";

interface Voice {
  id: VoiceId;
  name: string;
  short: string;
  blurb: string;
  pro: boolean;
  icon: React.ElementType;
}

const VOICES: Voice[] = [
  {
    id: "article",
    name: "Article",
    short: "Article",
    blurb: "A readable write-up of what you built and learned.",
    pro: false,
    icon: BookOpen,
  },
  {
    id: "journal",
    name: "Technical journal",
    short: "Journal",
    blurb: "Features, trade-offs, coverage and gaps. No padding.",
    pro: true,
    icon: ListChecks,
  },
  {
    id: "abstract",
    name: "Abstract",
    short: "Abstract",
    blurb: "A conference-ready abstract, checked against your logs.",
    pro: true,
    icon: Presentation,
  },
];

interface Step {
  id: string;
  label: string;
  icon: React.ElementType;
  /** Vertical offset from the row's centre line, in px (desktop layout). */
  offset: number;
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    id: "log",
    label: "wfi log",
    icon: Terminal,
    offset: 34,
    title: "Log the decision while you work",
    body: "One command from your terminal, like writing a commit message. You can also log on the website, or out loud with wfi log -a.",
  },
  {
    id: "capsule",
    label: "Capsule",
    icon: Layers,
    offset: -34,
    title: "Logs collect in a capsule",
    body: "Each project has a capsule. When the day ends in the capsule's own time zone, that day's logs are batched together.",
  },
  {
    id: "voice",
    label: "Choose a voice",
    icon: PenLine,
    offset: 0,
    title: "Choose how the day is written up",
    body: "Every plan gets the Article voice. Pro adds the Technical journal and Abstract voices.",
  },
  {
    id: "check",
    label: "Evidence check",
    icon: ShieldCheck,
    offset: -34,
    title: "Nothing is invented",
    body: "Before anything is written, WaitForIt checks that the logs hold enough detail. A thin day becomes a short dev note, not a padded article.",
  },
  {
    id: "article",
    label: "Article",
    icon: FileText,
    offset: 34,
    title: "Your engineering journal grows",
    body: "The write-up is saved to your journal, ready to search, share or publish.",
  },
];

const OUTPUT: Record<VoiceId, React.ReactNode> = {
  article: (
    <>
      <p className="font-bold">Why our job queue moved to Postgres</p>
      <p>
        Jobs were disappearing whenever Redis restarted. Rather than add
        another service to run, I moved the queue into Postgres and claim jobs
        with SKIP LOCKED. It handles a few hundred jobs a second, which is
        plenty for now, and the jobs are backed up with everything else.
      </p>
    </>
  ),
  journal: (
    <>
      <p className="font-bold">Job queue: Postgres</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Jobs live in a Postgres table, claimed with SKIP LOCKED.</li>
        <li>Trade-off: no extra service, but about 300 jobs a second at most.</li>
        <li>Covered: retries, restarts, backups.</li>
        <li>Gap: no priority queues yet.</li>
      </ul>
    </>
  ),
  abstract: (
    <>
      <p className="font-bold">Durable background jobs without a new service</p>
      <p>
        Small teams often add a broker just to stop losing jobs. This talk
        shows how one team moved its queue into Postgres with SKIP LOCKED,
        what it gained in durability and simplicity, and where the throughput
        ceiling sits.
      </p>
      <p className="text-xs opacity-70">Audience: intermediate backend engineers</p>
    </>
  ),
};

const ROW_HEIGHT = 200;
const MID = ROW_HEIGHT / 2;
const TILE = 72;

export function WorkflowDemo({ theme }: { theme: Theme }) {
  const isLight = theme === "light";
  const [active, setActive] = useState(0);
  const [voice, setVoice] = useState<VoiceId>("article");
  const [playing, setPlaying] = useState(false);

  // Autoplay only once mounted in a browser, and never for reduced motion.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!reduce.matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const delay = active === STEPS.length - 1 ? 3400 : 1700;
    const timer = window.setTimeout(() => {
      setActive((step) => {
        const next = (step + 1) % STEPS.length;
        // Show a different voice on each pass through the flow.
        if (next === 0) {
          setVoice((v) => VOICES[(VOICES.findIndex((x) => x.id === v) + 1) % VOICES.length].id);
        }
        return next;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [active, playing]);

  const pick = (index: number) => {
    setPlaying(false);
    setActive(index);
  };
  const pickVoice = (id: VoiceId) => {
    setPlaying(false);
    setVoice(id);
    setActive(2);
  };

  const ink = isLight ? "text-[#2C2825]" : "text-[#F5F2EA]";
  const muted = isLight ? "text-[#786E65]" : "text-[#A0A8B0]";
  const tileBase = isLight
    ? "bg-white border-[#DCD5C9]"
    : "bg-[#1A1D1A] border-[#2C3325]";
  const lineIdle = isLight ? "#D3CABC" : "#3A4234";
  const step = STEPS[active];
  const currentVoice = VOICES.find((v) => v.id === voice)!;

  const tileClass = (index: number) =>
    `rounded-button border transition-all duration-300 flex items-center justify-center ${tileBase} ${
      index === active
        ? "border-[#6B7A3D] shadow-lift ring-2 ring-[#6B7A3D]/25"
        : index < active
          ? "border-[#6B7A3D]/50"
          : ""
    }`;

  const iconClass = (index: number) =>
    `w-7 h-7 transition-colors ${index <= active ? "text-[#6B7A3D]" : "text-[#8C5E3C]"}`;

  /** A side port on a node, like the dots on a workflow editor's nodes. */
  const port = (side: "left" | "right") => (
    <span
      aria-hidden="true"
      className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${
        isLight ? "bg-[#9A8F84]" : "bg-[#6B7266]"
      } ${side === "left" ? "-left-1" : "-right-1"}`}
    />
  );

  const radio = (v: Voice) => (
    <span
      aria-hidden="true"
      className={`flex-none w-4 h-4 rounded-full border-2 grid place-items-center ${
        voice === v.id ? "border-[#6B7A3D]" : isLight ? "border-[#9A8F84]" : "border-[#6B7266]"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full bg-[#6B7A3D] transition-transform ${
          voice === v.id ? "scale-100" : "scale-0"
        }`}
      />
    </span>
  );

  return (
    <div className="space-y-8">
      {/* Desktop: the flow as a row of nodes with curved connectors. */}
      <div
        className="hidden md:flex items-start justify-center mx-auto max-w-5xl"
        role="group"
        aria-label="How WaitForIt turns logs into articles"
      >
        {STEPS.map((s, index) => {
          const Icon = s.icon;
          const top = MID + s.offset;
          const isVoice = s.id === "voice";
          const width = isVoice ? 220 : 112;
          return (
            <React.Fragment key={s.id}>
              {index > 0 && (
                <svg
                  aria-hidden="true"
                  className="flex-1 min-w-[32px]"
                  height={ROW_HEIGHT}
                  viewBox={`0 0 100 ${ROW_HEIGHT}`}
                  preserveAspectRatio="none"
                >
                  {(() => {
                    const y1 = MID + STEPS[index - 1].offset;
                    const y2 = top;
                    const d = `M0 ${y1} C50 ${y1}, 50 ${y2}, 100 ${y2}`;
                    return (
                      <>
                        <path
                          d={d}
                          fill="none"
                          stroke={index <= active ? "#6B7A3D" : lineIdle}
                          strokeOpacity={index <= active ? 0.55 : 1}
                          strokeWidth={2}
                          vectorEffect="non-scaling-stroke"
                        />
                        {index === active && (
                          <path
                            d={d}
                            fill="none"
                            stroke="#6B7A3D"
                            strokeWidth={3}
                            strokeLinecap="round"
                            pathLength={100}
                            strokeDasharray="14 86"
                            vectorEffect="non-scaling-stroke"
                            className="flow-pulse"
                          />
                        )}
                      </>
                    );
                  })()}
                </svg>
              )}

              <div
                className="relative flex-none"
                style={{ width, height: isVoice ? ROW_HEIGHT + 110 : ROW_HEIGHT }}
              >
                {isVoice ? (
                  <>
                    <button
                      type="button"
                      onClick={() => pick(index)}
                      aria-pressed={index === active}
                      className={`absolute left-1/2 -translate-x-1/2 gap-3 px-4 ${tileClass(index)}`}
                      style={{ top: top - TILE / 2, width: 190, height: TILE }}
                    >
                      {port("left")}
                      <Icon className={iconClass(index)} />
                      <span className={`text-sm font-semibold text-left leading-tight ${ink}`}>
                        Choose a voice
                        <span className={`block text-xs font-normal ${muted}`}>
                          {currentVoice.name}
                        </span>
                      </span>
                      {port("right")}
                    </button>

                    {/* Voice sub-nodes hang under the voice node. */}
                    <svg
                      aria-hidden="true"
                      className="absolute left-0 pointer-events-none"
                      style={{ top: top + TILE / 2 }}
                      width={width}
                      height={64}
                    >
                      {[53, 110, 167].map((x, i) => (
                        <line
                          key={x}
                          x1={x}
                          y1={0}
                          x2={x}
                          y2={64}
                          stroke={VOICES[i].id === voice ? "#6B7A3D" : lineIdle}
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                        />
                      ))}
                    </svg>
                    {VOICES.map((v, i) => {
                      const VIcon = v.icon;
                      const chosen = v.id === voice;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => pickVoice(v.id)}
                          aria-pressed={chosen}
                          aria-label={`${v.name} voice${v.pro ? " (Pro)" : ""}`}
                          className="absolute flex flex-col items-center gap-1.5 group"
                          style={{ left: [53, 110, 167][i] - 28, top: top + TILE / 2 + 64, width: 56 }}
                        >
                          <span
                            className={`w-12 h-12 rounded-button border flex items-center justify-center transition-all ${tileBase} ${
                              chosen ? "border-[#6B7A3D] ring-2 ring-[#6B7A3D]/25" : "group-hover:border-[#8C5E3C]"
                            }`}
                          >
                            <VIcon className={`w-5 h-5 ${chosen ? "text-[#6B7A3D]" : "text-[#8C5E3C]"}`} />
                          </span>
                          <span className={`text-[11px] leading-none ${chosen ? "text-[#6B7A3D] font-semibold" : muted}`}>
                            {v.short}
                          </span>
                          {v.pro && (
                            <span className="text-[9px] leading-none uppercase tracking-wide text-[#8C5E3C]">
                              Pro
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => pick(index)}
                      aria-pressed={index === active}
                      aria-label={s.label}
                      className={`absolute left-1/2 -translate-x-1/2 ${tileClass(index)}`}
                      style={{ top: top - TILE / 2, width: TILE, height: TILE }}
                    >
                      {index > 0 && port("left")}
                      <Icon className={iconClass(index)} />
                      {index < STEPS.length - 1 && port("right")}
                    </button>
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-sm ${
                        index === active ? `${ink} font-semibold` : muted
                      } ${s.id === "log" ? "font-mono" : ""}`}
                      style={{ top: top + TILE / 2 + 10 }}
                    >
                      {s.label}
                    </span>
                  </>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile: the same flow as a vertical list. */}
      <ol className="md:hidden max-w-md mx-auto" aria-label="How WaitForIt turns logs into articles">
        {STEPS.map((s, index) => {
          const Icon = s.icon;
          return (
            <li key={s.id} className="relative pl-16 pb-6 last:pb-0">
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[23px] top-12 bottom-0 w-0.5"
                  style={{ background: index < active ? "#6B7A3D" : lineIdle }}
                />
              )}
              <button
                type="button"
                onClick={() => pick(index)}
                aria-pressed={index === active}
                className={`absolute left-0 top-0 w-12 h-12 ${tileClass(index)}`}
                aria-label={s.label}
              >
                <Icon className={`w-5 h-5 ${index <= active ? "text-[#6B7A3D]" : "text-[#8C5E3C]"}`} />
              </button>
              <p className={`pt-3 text-sm ${index === active ? `${ink} font-semibold` : muted}`}>
                {s.label}
              </p>
              {s.id === "voice" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {VOICES.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => pickVoice(v.id)}
                      aria-pressed={voice === v.id}
                      className={`flex items-center gap-2 px-3 py-2 rounded-button border text-xs ${tileBase} ${
                        voice === v.id ? "border-[#6B7A3D]" : ""
                      }`}
                    >
                      {radio(v)}
                      <span className={ink}>{v.short}</span>
                      {v.pro && <span className="text-[9px] uppercase text-[#8C5E3C]">Pro</span>}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* The selected step, explained. */}
      <div
        className={`max-w-3xl mx-auto border shadow-soft p-6 sm:p-8 text-left ${tileBase}`}
        aria-live="polite"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#6B7A3D]">
              Step {active + 1} of {STEPS.length}
            </p>
            <h3 className={`text-xl font-bold ${ink}`}>{step.title}</h3>
            <p className={`text-sm leading-relaxed ${muted}`}>{step.body}</p>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className={`flex-none w-11 h-11 rounded-button border flex items-center justify-center ${tileBase} ${muted} hover:text-[#6B7A3D]`}
            aria-label={playing ? "Pause the walkthrough" : "Play the walkthrough"}
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>

        <div className="mt-5">
          {step.id === "log" && (
            <pre
              className={`text-xs sm:text-sm font-mono leading-relaxed p-4 overflow-x-auto ${
                isLight ? "bg-[#F2ECE1] text-[#2C2825]" : "bg-[#111315] text-[#D8E0CC]"
              }`}
            >
              <code>
                {`$ wfi log -t "Job queue" -m "Redis restarts lose jobs. Moving the queue to Postgres with SKIP LOCKED."\n`}
                <span className="text-[#6B7A3D]">{"✓ Saved to capsule \"billing-api\""}</span>
              </code>
            </pre>
          )}

          {step.id === "capsule" && (
            <ul className={`text-sm space-y-2 ${ink}`}>
              {[
                ["09:12", "Redis restarts lose jobs."],
                ["11:40", "Tried AOF persistence: still a second store to back up."],
                ["15:05", "Moved the queue to Postgres, claimed with SKIP LOCKED."],
              ].map(([time, text]) => (
                <li key={time} className="flex gap-3">
                  <span className="font-mono text-xs text-[#8C5E3C] pt-0.5">{time}</span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          )}

          {step.id === "voice" && (
            <fieldset className="grid gap-2">
              <legend className="sr-only">Article voice</legend>
              {VOICES.map((v) => (
                <label
                  key={v.id}
                  className={`flex items-start gap-3 p-3 border cursor-pointer ${
                    voice === v.id ? "border-[#6B7A3D]" : isLight ? "border-[#DCD5C9]" : "border-[#2C3325]"
                  }`}
                >
                  <input
                    type="radio"
                    name="wfi-voice"
                    value={v.id}
                    checked={voice === v.id}
                    onChange={() => pickVoice(v.id)}
                    className="sr-only"
                  />
                  <span className="pt-0.5">{radio(v)}</span>
                  <span className="text-sm">
                    <span className={`font-semibold ${ink}`}>{v.name}</span>
                    {v.pro && <span className="ml-2 text-[10px] uppercase text-[#8C5E3C]">Pro</span>}
                    <span className={`block ${muted}`}>{v.blurb}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          )}

          {step.id === "check" && (
            <ul className={`text-sm space-y-2 ${ink}`}>
              {[
                "3 logs across the day",
                "The decision and the reason for it are both recorded",
                "A rejected alternative is recorded",
              ].map((line) => (
                <li key={line} className="flex gap-2">
                  <ShieldCheck className="w-4 h-4 mt-0.5 text-[#6B7A3D] flex-none" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}

          {step.id === "article" && (
            <div className={`space-y-2 text-sm leading-relaxed ${ink}`}>
              <p className="text-xs text-[#8C5E3C]">
                {currentVoice.name} voice · sample output
              </p>
              {OUTPUT[voice]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
