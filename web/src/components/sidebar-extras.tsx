"use client";

import { usePathname } from "next/navigation";

const SECTION_TEACHERS: [string, string][] = [
  ["chaitanya-charan-das", "HG Chaitanya Charan Das"],
  ["radheshyam-das", "HG Radheshyam Das"],
];

/** Closing invocation shown at the bottom of the sidebar, crediting the current section's teacher. */
export function SidebarFooter() {
  const pathname = usePathname();
  const teacher =
    SECTION_TEACHERS.find(([slug]) => pathname.includes(`/${slug}`))?.[1] ??
    "HG Adishyam Prabhuji";
  return (
    <p className="px-1 text-[0.7rem] leading-relaxed text-fd-muted-foreground/80">
      Hare Kṛṣṇa 🙏 Notes condensed from Bhakti Shastri lectures by {teacher}.
    </p>
  );
}
