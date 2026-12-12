"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { lectureStrings, type LectureLang } from "@/components/mdx/lecture-strings";

export type ReadingMode = "quick" | "study" | "full";

const STORAGE_KEY = "bs-notes:reading-mode";
const CHANGE_EVENT = "bs-notes:reading-mode-change";
const DEFAULT_MODE: ReadingMode = "study";

const MODES: ReadingMode[] = ["quick", "study", "full"];

function readMode(): ReadingMode {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "quick" || stored === "study" || stored === "full"
    ? stored
    : DEFAULT_MODE;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useReadingMode(): ReadingMode {
  return useSyncExternalStore(subscribe, readMode, () => DEFAULT_MODE);
}

export function setReadingMode(mode: ReadingMode) {
  localStorage.setItem(STORAGE_KEY, mode);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Segmented Quick / Study / Full control; the choice is remembered across lectures. */
export function ReadingModeSwitch({ lang }: { lang?: LectureLang }) {
  const mode = useReadingMode();
  const t = lectureStrings(lang);
  return (
    <div className="reading-mode" role="radiogroup" aria-label={t.readingMode}>
      {MODES.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={mode === id}
          data-active={mode === id}
          title={t.modes[id].hint}
          onClick={() => setReadingMode(id)}
        >
          <span className="reading-mode-label">{t.modes[id].label}</span>
          <span className="reading-mode-hint">{t.modes[id].hint}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Content that the current reading mode folds away. Folded content stays in the DOM as
 * `hidden="until-found"`, so browser find-in-page still reaches it and unfolds it.
 */
function Layer({
  foldedIn,
  label,
  closeLabel,
  collapseLabel,
  className,
  children,
}: {
  foldedIn: ReadingMode[];
  label: string;
  closeLabel: string;
  collapseLabel: string;
  className: string;
  children: ReactNode;
}) {
  const mode = useReadingMode();
  const ref = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [openedIn, setOpenedIn] = useState<ReadingMode | null>(null);
  const foldable = foldedIn.includes(mode);
  const open = !foldable || openedIn === mode;

  const collapse = () => {
    setOpenedIn(null);
    // the content above the bottom button vanishes, so bring the toggle back into view
    requestAnimationFrame(() =>
      toggleRef.current?.scrollIntoView({ block: "nearest" }),
    );
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reveal = () => setOpenedIn(mode);
    el.addEventListener("beforematch", reveal);
    return () => el.removeEventListener("beforematch", reveal);
  }, [mode]);

  return (
    <div className={className} data-open={open}>
      {foldable && (
        <button
          ref={toggleRef}
          type="button"
          className="layer-toggle"
          aria-expanded={open}
          onClick={() => (open ? collapse() : setOpenedIn(mode))}
        >
          {open ? closeLabel : label}
        </button>
      )}
      <div
        ref={ref}
        className="layer-content"
        hidden={open ? undefined : ("until-found" as unknown as boolean)}
      >
        {children}
      </div>
      {foldable && open && (
        <button type="button" className="layer-close" onClick={collapse}>
          {collapseLabel}
        </button>
      )}
    </div>
  );
}

/** The key points and examples of a section; folded in Quick mode. */
export function SectionBody({
  lang,
  children,
}: {
  lang?: LectureLang;
  children: ReactNode;
}) {
  const t = lectureStrings(lang);
  return (
    <Layer
      foldedIn={["quick"]}
      label={t.showKeyPoints}
      closeLabel={t.hideKeyPoints}
      collapseLabel={t.collapse}
      className="section-body"
    >
      {children}
    </Layer>
  );
}

/** Supporting detail inside a section; shown only in Full mode. */
export function Deep({
  label,
  lang,
  children,
}: {
  label?: string;
  lang?: LectureLang;
  children: ReactNode;
}) {
  const t = lectureStrings(lang);
  const text = label ?? t.moreDetail;
  return (
    <Layer
      foldedIn={["quick", "study"]}
      label={`＋ ${text}`}
      closeLabel={`－ ${text}`}
      collapseLabel={t.collapse}
      className="deep-layer"
    >
      {children}
    </Layer>
  );
}

/** Prints the page in Quick mode (a one-page summary), then restores the reader's mode. */
export function PrintSummary({ lang }: { lang?: LectureLang }) {
  const mode = useReadingMode();
  return (
    <button
      type="button"
      className="print-summary"
      onClick={() => {
        const previous = mode;
        setReadingMode("quick");
        window.addEventListener("afterprint", () => setReadingMode(previous), {
          once: true,
        });
        // let the folded layout render before the print dialog snapshots the page
        setTimeout(() => window.print(), 150);
      }}
    >
      🖨 {lectureStrings(lang).printSummary}
    </button>
  );
}
