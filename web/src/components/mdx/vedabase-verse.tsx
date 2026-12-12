interface VedabaseVerseProps {
  /** e.g. "Bhagavad-gītā 2.13" or "Śrī Īśopaniṣad Mantra 3" */
  label: string;
  /** direct vedabase.io link for this verse, text or chapter */
  href: string;
}

/**
 * A verse shown only as its live vedabase.io page — no Sanskrit, synonyms or
 * translation are stored in the note. It starts as a compact card; the iframe is
 * `loading="lazy"`, so vedabase.io is not fetched until the card is opened.
 */
export function VedabaseVerse({ label, href }: VedabaseVerseProps) {
  return (
    <details className="vedabase-verse not-prose">
      <summary>
        <span className="vedabase-verse-icon" aria-hidden>
          📜
        </span>
        <span className="vedabase-verse-label">{label}</span>
        <span className="vedabase-verse-hint">Show verse</span>
      </summary>
      <iframe
        src={href}
        title={`${label} on vedabase.io`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      />
      <a className="vedabase-verse-source" href={href} target="_blank" rel="noreferrer">
        Open on vedabase.io ↗
      </a>
    </details>
  );
}
