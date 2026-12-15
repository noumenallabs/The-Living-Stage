// Spec v11 2.4: a correction or removal request becomes a pre-filled GitHub issue. The site keeps no data of its own:
// the visitor's text goes into the issue, which the maintainer reads and turns into a small pull request.

export const ISSUE_NEW_URL = "https://github.com/noumenallabs/The-Living-Stage/issues/new";
export const CORRECTION_LABEL = "correction";

const MAX_BODY = 3000;

export interface CorrectionReport {
  /** The room's name, as the visitor sees it. */
  room: string;
  /** The page's address, when known (every room has one; "another page" gives the visitor's own). */
  pageUrl: string;
  /** What is wrong, and what it should say. */
  what: string;
  /** Optional source: a book, a link, a page or section. */
  source: string;
}

/** The issue's title and body, then the URL that opens the GitHub form with both filled in. */
export function correctionIssueUrl(report: CorrectionReport): string {
  const title = `Correction: ${report.room}`.slice(0, 120);
  const what = report.what.trim();
  const source = report.source.trim();
  const body = [
    `Page: ${report.pageUrl}`,
    "",
    "What is wrong, and what it should say:",
    what,
    "",
    "Source:",
    source || "None given.",
    "",
    "(Sent from the corrections form on the site. A fix goes live within a week.)",
  ]
    .join("\n")
    .slice(0, MAX_BODY);
  return `${ISSUE_NEW_URL}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=${CORRECTION_LABEL}`;
}
