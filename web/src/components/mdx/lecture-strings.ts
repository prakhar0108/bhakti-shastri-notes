export type LectureLang = "en" | "hi";

/** UI labels of the layered lecture layout; the note text itself is written per language. */
export const LECTURE_STRINGS = {
  en: {
    watchFrom: (t: string) => `Watch from ${t}`,
    watch: "Watch",
    watchClass: "Watch the class",
    playHere: "Play here",
    playerHint: "Timestamps on this page play in the video above.",
    openOnYouTube: "Open on YouTube ↗",
    dockPlayer: "Back to video ↑",
    closePlayer: "Close video",
    classBy: (teacher: string) => `Class by ${teacher}`,
    minRead: (n: number) => `${n} min read`,
    printSummary: "Print summary",
    readingMode: "Reading mode",
    modes: {
      quick: { label: "Quick", hint: "Summaries & takeaways" },
      study: { label: "Study", hint: "Key points & examples" },
      full: { label: "Full", hint: "Every detail" },
    },
    showKeyPoints: "Show key points",
    hideKeyPoints: "Hide key points",
    moreDetail: "More detail",
    collapse: "Collapse ↑",
    inShort: "In short",
    takeaway: "★ Takeaway",
    analogy: "Analogy",
    story: "Story",
    practice: "Apply it",
    timeline: "Lecture timeline",
  },
  hi: {
    watchFrom: (t: string) => `${t} से देखें`,
    watch: "देखें",
    watchClass: "कक्षा देखें",
    playHere: "यहीं चलाएँ",
    playerHint: "इस पृष्ठ के समय-चिह्न ऊपर के वीडियो में चलते हैं।",
    openOnYouTube: "YouTube पर खोलें ↗",
    dockPlayer: "वीडियो पर लौटें ↑",
    closePlayer: "वीडियो बंद करें",
    classBy: (teacher: string) => `कक्षा — ${teacher}`,
    minRead: (n: number) => `${n} मिनट पठन`,
    printSummary: "सार प्रिंट करें",
    readingMode: "पठन मोड",
    modes: {
      quick: { label: "संक्षिप्त", hint: "सार और मुख्य सीख" },
      study: { label: "अध्ययन", hint: "मुख्य बिंदु और उदाहरण" },
      full: { label: "पूर्ण", hint: "हर विवरण" },
    },
    showKeyPoints: "मुख्य बिंदु दिखाएँ",
    hideKeyPoints: "मुख्य बिंदु छिपाएँ",
    moreDetail: "अधिक विवरण",
    collapse: "समेटें ↑",
    inShort: "संक्षेप में",
    takeaway: "★ मुख्य सीख",
    analogy: "दृष्टांत",
    story: "कथा",
    practice: "जीवन में उतारें",
    timeline: "कक्षा समयरेखा",
  },
} as const;

export function lectureStrings(lang: LectureLang = "en") {
  return LECTURE_STRINGS[lang];
}
