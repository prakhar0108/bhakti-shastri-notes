import Link from "next/link";
import type { ReactNode } from "react";
import { PrintSummary, ReadingModeSwitch } from "@/components/mdx/reading-mode";
import { lectureStrings, type LectureLang } from "@/components/mdx/lecture-strings";

/** "1:05:30" / "05:30" -> seconds */
function toSeconds(time: string): number {
  return time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** Inline "▶ 04:00" chip that opens the lecture video at that moment. */
export function Ts({
  t,
  to,
  href,
  lang,
}: {
  t: string;
  to?: string;
  href: string;
  lang?: LectureLang;
}) {
  return (
    <a
      className="ts"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={lectureStrings(lang).watchFrom(t)}
    >
      <span aria-hidden>▶</span>
      {to ? `${t}–${to}` : t}
    </a>
  );
}

/** The time range of a numbered section, shown under its heading instead of inside it. */
export function SectionTime({
  from,
  to,
  href,
  lang,
}: {
  from: string;
  to?: string;
  href: string;
  lang?: LectureLang;
}) {
  return (
    <p className="section-time not-prose">
      <a href={href} target="_blank" rel="noopener noreferrer">
        <span aria-hidden>▶</span> {lectureStrings(lang).watch} {from}
        {to ? ` – ${to}` : ""}
      </a>
    </p>
  );
}

interface LectureHeroProps {
  book: string;
  bookHref: string;
  /** e.g. "Lecture 1 of 29" or "Verses 1–4 of 43" */
  progressLabel: string;
  /** 0–1 share of the series or chapter covered by the end of this lecture */
  progress: number;
  unit: string;
  teacher: string;
  videoUrl: string;
  duration?: string;
  date?: string;
  readMinutes: number;
  lang?: LectureLang;
  translationHref?: string;
  translationLabel?: string;
}

function formatDate(iso: string | undefined, lang: LectureLang) {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  return date.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Series progress, lecture facts, watch button and the reading-mode switch. */
export function LectureHero({
  book,
  bookHref,
  progressLabel,
  progress,
  unit,
  teacher,
  videoUrl,
  duration,
  date,
  readMinutes,
  lang = "en",
  translationHref,
  translationLabel,
}: LectureHeroProps) {
  const t = lectureStrings(lang);
  const percent = Math.round(Math.min(Math.max(progress, 0), 1) * 100);
  const formattedDate = formatDate(date, lang);
  const facts = [
    unit,
    duration && `🎧 ${duration}`,
    `📖 ${t.minRead(readMinutes)}`,
    formattedDate && `📅 ${formattedDate}`,
  ].filter(Boolean) as string[];

  return (
    <div className="lecture-hero not-prose">
      <div className="lecture-series">
        <Link href={bookHref}>{book}</Link>
        <span>{progressLabel}</span>
      </div>
      <div
        className="lecture-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={progressLabel}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <ul className="lecture-facts">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <div className="lecture-actions">
        <a
          className="lecture-watch"
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden>▶</span> {t.watchClass}
        </a>
        <span className="lecture-teacher">{t.classBy(teacher)}</span>
        {translationHref && translationLabel && (
          <Link className="lecture-translation" href={translationHref}>
            <span aria-hidden>🌐</span> {translationLabel}
          </Link>
        )}
        <PrintSummary lang={lang} />
      </div>
      <ReadingModeSwitch lang={lang} />
    </div>
  );
}

/** Bird's-eye box at the top of a lecture. */
export function AtAGlance({ children }: { children: ReactNode }) {
  return <div className="at-a-glance">{children}</div>;
}

interface TimelineSegment {
  n: number;
  title: string;
  from: string;
  id: string;
}

/** The class's sections as a clickable bar, each segment as wide as the time it took. */
export function LectureTimeline({
  duration,
  segments,
  lang,
}: {
  duration: string;
  segments: TimelineSegment[];
  lang?: LectureLang;
}) {
  const end = toSeconds(duration);
  const spans = segments.map((segment, i) => {
    const start = toSeconds(segment.from);
    const stop = i + 1 < segments.length ? toSeconds(segments[i + 1].from) : end;
    return { ...segment, width: Math.max(stop - start, 1) };
  });
  const total = spans.reduce((sum, s) => sum + s.width, 0);

  return (
    <nav className="lecture-timeline not-prose" aria-label={lectureStrings(lang).timeline}>
      <div className="timeline-bar">
        {spans.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            style={{ flexGrow: s.width / total }}
            title={`${s.n}. ${s.title} (${s.from})`}
          >
            {s.n}
          </a>
        ))}
      </div>
      <ol className="timeline-legend">
        {spans.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`}>
              <span className="timeline-n">{s.n}</span>
              <span className="timeline-title">{s.title}</span>
              <span className="timeline-time">{s.from}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The lecture's line of argument as connected, numbered steps. */
export function ArgumentSteps({ steps }: { steps: string[] }) {
  return (
    <ol className="argument-steps not-prose">
      {steps.map((step, i) => (
        <li key={i}>{step}</li>
      ))}
    </ol>
  );
}

/** One- or two-line summary that opens a section (visible in every reading mode). */
export function InShort({ lang, children }: { lang?: LectureLang; children: ReactNode }) {
  return (
    <div className="in-short">
      <span className="block-label">{lectureStrings(lang).inShort}</span>
      {children}
    </div>
  );
}

export function Takeaway({ lang, children }: { lang?: LectureLang; children: ReactNode }) {
  return (
    <div className="takeaway">
      <span className="block-label">{lectureStrings(lang).takeaway}</span>
      {children}
    </div>
  );
}

function TimeLink({
  time,
  href,
  lang,
}: {
  time?: string;
  href?: string;
  lang?: LectureLang;
}) {
  if (!time || !href) return null;
  return <Ts t={time} href={href} lang={lang} />;
}

function ContentCard({
  kind,
  icon,
  title,
  time,
  timeHref,
  id,
  lang,
  children,
}: {
  kind: "analogy" | "story" | "practice";
  icon: string;
  title?: string;
  time?: string;
  timeHref?: string;
  id?: string;
  lang?: LectureLang;
  children: ReactNode;
}) {
  return (
    <aside className={`content-card content-card-${kind}`} id={id}>
      <header>
        <span className="content-card-kind">
          <span aria-hidden>{icon}</span> {lectureStrings(lang)[kind]}
        </span>
        <TimeLink time={time} href={timeHref} lang={lang} />
      </header>
      {title && <p className="content-card-title">{title}</p>}
      <div className="content-card-body">{children}</div>
    </aside>
  );
}

interface CardProps {
  title?: string;
  time?: string;
  timeHref?: string;
  id?: string;
  lang?: LectureLang;
  children: ReactNode;
}

/** An analogy or example the teacher uses; `meaning` feeds the revision deck. */
export function Analogy({ meaning, ...props }: CardProps & { meaning?: string }) {
  void meaning;
  return <ContentCard kind="analogy" icon="🪔" {...props} />;
}

export function Story(props: CardProps) {
  return <ContentCard kind="story" icon="📖" {...props} />;
}

export function Practice(props: CardProps) {
  return <ContentCard kind="practice" icon="✅" {...props} />;
}

/** A line kept close to the teacher's own words. */
export function Quote({
  time,
  timeHref,
  by,
  lang,
  children,
}: {
  time?: string;
  timeHref?: string;
  by?: string;
  lang?: LectureLang;
  children: ReactNode;
}) {
  return (
    <figure className="teacher-quote">
      <blockquote>{children}</blockquote>
      <figcaption>
        {by && <span>— {by}</span>}
        <TimeLink time={time} href={timeHref} lang={lang} />
      </figcaption>
    </figure>
  );
}

/** A self-test question; the answer is revealed on tap. */
export function Recall({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="recall">
      <summary>{q}</summary>
      <div className="recall-answer">{children}</div>
    </details>
  );
}

/** A question raised in class, with the teacher's answer. */
export function QA({
  q,
  time,
  timeHref,
  lang,
  children,
}: {
  q: string;
  time?: string;
  timeHref?: string;
  lang?: LectureLang;
  children: ReactNode;
}) {
  return (
    <details className="recall qa">
      <summary>
        {q} <TimeLink time={time} href={timeHref} lang={lang} />
      </summary>
      <div className="recall-answer">{children}</div>
    </details>
  );
}

/** Revision grid of every analogy in the lecture, linking back to where it is explained. */
export function AnalogyDeck({
  items,
}: {
  items: { id: string; title: string; meaning?: string }[];
}) {
  return (
    <div className="analogy-deck not-prose">
      {items.map((item) => (
        <a key={item.id} href={`#${item.id}`} className="analogy-deck-card">
          <span className="analogy-deck-title">🪔 {item.title}</span>
          {item.meaning && (
            <span className="analogy-deck-meaning">{item.meaning}</span>
          )}
        </a>
      ))}
    </div>
  );
}
