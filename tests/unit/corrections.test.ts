// Spec v11 2.4: the correction form builds a GitHub issue URL with the report in it, labelled for the maintainer.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { correctionIssueUrl, ISSUE_NEW_URL } from "../../src/lib/corrections/issue.ts";

describe("correction issue URL (spec v11 2.4)", () => {
  const url = correctionIssueUrl({
    room: "Theatre",
    pageUrl: "https://living-stage.invalid/en/theatre/",
    what: "The date is wrong & should read 1958.",
    source: "Sources, page 12",
  });
  const parsed = new URL(url);

  it("opens the GitHub new-issue form for this repository, labelled correction", () => {
    assert.equal(`${parsed.origin}${parsed.pathname}`, ISSUE_NEW_URL);
    assert.equal(parsed.searchParams.get("labels"), "correction");
  });

  it("puts the room in the title and the page, the problem and the source in the body", () => {
    assert.equal(parsed.searchParams.get("title"), "Correction: Theatre");
    const body = parsed.searchParams.get("body") ?? "";
    assert.ok(body.includes("Page: https://living-stage.invalid/en/theatre/"));
    assert.ok(body.includes("The date is wrong & should read 1958."));
    assert.ok(body.includes("Sources, page 12"));
  });

  it("says no source when none is given, and keeps the body within a safe length", () => {
    const short = new URL(
      correctionIssueUrl({ room: "Tala", pageUrl: "https://x.invalid/en/tala/", what: "x", source: " " }),
    );
    assert.ok((short.searchParams.get("body") ?? "").includes("None given."));
    const long = new URL(
      correctionIssueUrl({ room: "Tala", pageUrl: "https://x.invalid/en/tala/", what: "y".repeat(9000), source: "" }),
    );
    assert.ok((long.searchParams.get("body") ?? "").length <= 3000);
  });
});
