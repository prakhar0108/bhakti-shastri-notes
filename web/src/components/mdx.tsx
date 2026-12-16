import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { Mermaid } from "@/components/mdx/mermaid";
import { Shloka } from "@/components/mdx/shloka";
import { VedabaseVerse } from "@/components/mdx/vedabase-verse";
import { BookGrid, BookCard, BookCover } from "@/components/mdx/book-card";
import { LectureMeta } from "@/components/mdx/lecture-meta";
import { VideoPlayer } from "@/components/mdx/video-player";
import {
  ExamQuestions,
  ExamQuestion,
  ExamVerse,
} from "@/components/mdx/exam-qa";
import {
  Analogy,
  AnalogyDeck,
  ArgumentSteps,
  AtAGlance,
  InShort,
  LectureHero,
  LectureTimeline,
  Practice,
  QA,
  Quote,
  Recall,
  SectionTime,
  Story,
  Takeaway,
  Ts,
} from "@/components/mdx/lecture";
import { Deep, SectionBody } from "@/components/mdx/reading-mode";

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Mermaid,
    Shloka,
    VedabaseVerse,
    BookGrid,
    BookCard,
    BookCover,
    LectureMeta,
    ExamQuestions,
    ExamQuestion,
    ExamVerse,
    Analogy,
    AnalogyDeck,
    ArgumentSteps,
    AtAGlance,
    Deep,
    InShort,
    LectureHero,
    LectureTimeline,
    Practice,
    QA,
    Quote,
    Recall,
    SectionBody,
    SectionTime,
    Story,
    Takeaway,
    Ts,
    VideoPlayer,
    ...components,
  } satisfies MDXComponents;
}
