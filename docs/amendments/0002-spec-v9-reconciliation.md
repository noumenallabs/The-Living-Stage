# Amendment 0002 — Reconcile SPEC.md with the v9 rules it is cited as

## Rule

Commit the v9 text of `SPEC.md` (including §0, §6.1–§6.3, §7A motion and §8) so that the sections cited by `CLAUDE.md`, `AGENTS.md`, `scripts/policy-check.ts`, `scripts/budget-check.ts`, `src/styles/motion.*` and `tests/*.spec.ts` exist in the repository. Until this lands, agents and reviewers should treat `src/styles/motion.css`, `src/styles/motion.ts`, `policy/moments.json` and the G6/G11–G13 checks as the operative definition of §7A.

## Reason

`CLAUDE.md` and `AGENTS.md` declare "SPEC.md (v9) is law" and require agents to read §0, §2, §3, §6 and §8 and to build motion "to the bar in SPEC.md §7A". The committed `SPEC.md` is titled "v8.0 Reference" and ends at §7 (Phased Roadmap). §0, §7A and §8 do not exist in the repo, so the motion bar and the publishing rules cannot be followed or reviewed as written. The gate scripts already enforce v9 behaviour (motion tokens, talaDelay, frame budgets), so the code and the spec disagree.

## Gates affected

- None directly. This is a documentation correction. It makes G6 (motion-token bans), G11/G12 (`tests/motion.spec.ts`) and G13 traceable to written spec sections.
- Owner action: replace `SPEC.md` with the v9 export (the README install step 6 asks for this) in the same PR as this amendment, so the G6 spec-drift check passes.
