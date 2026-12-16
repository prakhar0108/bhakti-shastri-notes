"use client";

import { useEffect, useRef, useState } from "react";
import { lectureStrings, type LectureLang } from "@/components/mdx/lecture-strings";

/** Seconds from a YouTube `t` value ("754s", "754" or "12m34s"). */
function parseStart(t: string | null): number {
  if (!t) return 0;
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t);
  if (!match) return 0;
  const [, h = "0", m = "0", s = "0"] = match;
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

/** Start time of a link to this video, or null when the link points elsewhere. */
function linkStart(anchor: HTMLAnchorElement, videoId: string): number | null {
  let url: URL;
  try {
    url = new URL(anchor.href);
  } catch {
    return null;
  }
  const isWatch = /(^|\.)youtube\.com$/.test(url.hostname) && url.searchParams.get("v") === videoId;
  const isShort = url.hostname === "youtu.be" && url.pathname === `/${videoId}`;
  return isWatch || isShort ? parseStart(url.searchParams.get("t")) : null;
}

/**
 * Embedded YouTube player for a lecture page. Every link on the page that points to this video
 * (timestamp chips, section times, the watch button) plays it here instead of opening a new tab;
 * once the player scrolls out of view it keeps playing as a mini-player in the corner.
 */
export function VideoPlayer({
  videoId,
  lang,
  linkedTimestamps = true,
}: {
  videoId: string;
  lang?: LectureLang;
  /** False on older notes whose timestamps are plain text, so the hint doesn't promise links. */
  linkedTimestamps?: boolean;
}) {
  const t = lectureStrings(lang);
  const slotRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [start, setStart] = useState<number | null>(null);
  const [inView, setInView] = useState(true);
  const loaded = start !== null;

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const command = (func: string, args: unknown[] = []) =>
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "*",
      );
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.closest(".video-player")) return;
      const seconds = linkStart(anchor, videoId);
      if (seconds === null) return;
      event.preventDefault();
      if (iframeRef.current) {
        command("seekTo", [seconds, true]);
        command("playVideo");
      } else {
        setStart(seconds);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [videoId]);

  const floating = loaded && !inView;
  const src = loaded
    ? `https://www.youtube-nocookie.com/embed/${videoId}?start=${start}&autoplay=1&enablejsapi=1&rel=0&playsinline=1`
    : null;

  return (
    <div className="video-player not-prose">
      <div ref={slotRef} className="video-slot">
      {!loaded && (
        <button
          type="button"
          className="video-poster"
          style={{ backgroundImage: `url(https://i.ytimg.com/vi/${videoId}/hqdefault.jpg)` }}
          onClick={() => setStart(0)}
        >
          <span className="video-poster-play">
            <span aria-hidden>▶</span> {t.playHere}
          </span>
        </button>
      )}
      {src && (
        <div className={floating ? "video-frame video-frame-floating" : "video-frame"}>
          <iframe
            ref={iframeRef}
            src={src}
            title={t.watchClass}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          {floating && (
            <div className="video-frame-bar">
              <button
                type="button"
                onClick={() => slotRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
              >
                {t.dockPlayer}
              </button>
              <button type="button" onClick={() => setStart(null)} aria-label={t.closePlayer}>
                ✕
              </button>
            </div>
          )}
        </div>
      )}
      </div>
      <p className="video-player-note">
        {linkedTimestamps && <>{t.playerHint} </>}
        <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer">
          {t.openOnYouTube}
        </a>
      </p>
    </div>
  );
}
