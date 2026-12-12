// Exam Q&A, other-session, Chaitanya Charan Das and Radheshyam Das pages, e.g. /docs/exam-prep-*,
// /docs/en/other-sessions, /docs/chaitanya-charan-das-*, /docs/radheshyam-das-*.
const PRIVATE_PATH =
  /^\/docs\/(?:(?:en|hi)\/)?(?:exam-prep|other-sessions|chaitanya-charan-das|radheshyam-das)(?:[-/]|$)/;

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PATH.test(pathname);
}
