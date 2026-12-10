# Solo-maintainer review and risk acceptance

## Authority and classification

This policy distinguishes technical review from owner authorization. It does not replace required checks, GitHub protection, production approvals or Factory authority. AI output is not independent human approval. An implementation agent must never approve its own work.

Classify the complete diff at the highest applicable risk tier; uncertainty escalates to R3.

| Tier | Scope                                                                                                                                                                              | Required review                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| R0   | Non-authoritative documentation and content                                                                                                                                        | Diff review and applicable checks                                                                                                  |
| R1   | Ordinary product changes and dependency maintenance                                                                                                                                | Exact-head required checks, regression evidence, technical review and owner authorization                                          |
| R2   | Bounded security dependency maintenance with unchanged security authority and enforcement semantics                                                                                | R1 plus separate technical audit, provenance, positive and negative security evidence, rollback and explicit owner risk acceptance |
| R3   | Changes to governance, security enforcement semantics, privileged CI/CD, production authority, public API contracts with critical impact, or Factory economic/authority boundaries | Appropriate independent review and owner authorization under existing protected rules                                              |

## R2 / R3 boundary

R2 eligibility is a **conjunction**, not a judgment based on the PR title:

1. Changes are limited to dependency versions, lockfile resolution, published package digests, pinned upstream source hashes, and matching expected-value constants in existing security tests or guards.
2. A full before/after diff proves that guard branches, trust anchors, accepted inputs, failure paths, permissions, workflow triggers, check requirements, and rejection behavior are unchanged. Replacing a pinned expected hash with a verified value does not itself permit an unverified source.
3. Independently fetched package provenance and installed-source digests match the exact lockfile and guard pins. Required positive and adversarial negative tests pass on the final HEAD.
4. No protection downgrade, unresolved dependency overlap, or unexplained source/callsite change remains.

If **any** condition fails or cannot be proven, classify as R3 and hold. Changes to executable security policy, guard algorithms, bypass/fallback behavior, CI job authority, workflow control flow, credential access, or who may approve a PR are R3, even when packaged as a dependency update. Tests and green CI do not automatically prove R2 eligibility.

## Independent review protocol for a solo maintainer

The implementer may prepare the evidence packet but **cannot be the independent reviewer**, including by starting another chat with the same model or relabeling its earlier analysis. Independence requires a separately operated, qualified reviewer (human or AI review agent) who did not author, direct, or edit the candidate, and who examines the exact final diff and its evidence without relying on the author's conclusions. Record the reviewer's identity or verifiable run, operator, conflict-of-interest declaration, review scope, limitations, and findings. An unidentifiable model response or an author-operated self-review does not qualify.

To obtain review, the owner shares a read-only exact-HEAD PR diff and evidence packet with a **separate** qualified reviewer or externally operated review agent, requests adversarial analysis against the R2/R3 criteria and existing repository rules, and attaches the resulting signed or attributable findings to the PR. The owner then records a separate exact-SHA decision. A reviewer's technical findings are not a GitHub `APPROVE` event unless submitted by an authorized GitHub reviewer; they do not satisfy branch-protection approvals where GitHub requires them. Never invent a reviewer identity or use the author's GitHub account to impersonate an independent reviewer.

For governance (R3), use the **rules already in force**, not this proposed policy, to determine the appropriate review. The owner can approve policy direction but cannot retroactively waive a required independent review by merging the policy itself. If no qualifying reviewer is available, mark the review requirement BLOCKED and retain the PR unmerged; opening or marking a PR Ready for review is not an exception.

An independent reviewer must explicitly test the negative cases: author self-review, green CI without reviewer, unknown source digest, changed failure path, missing negative tests, and stale HEAD authorization. Any of these must deny approval.

## Decision record

Before merge record the exact HEAD and base, tier and rationale, full diff review, applicable successful checks, positive and negative evidence, provenance, residual risks, rollback, cost or unknown cost, and the owner's explicit authorization for that SHA. R2 requires an explicit risk acceptance by the owner distinct from the technical audit. A changed HEAD invalidates authorization until reassessed. Missing evidence, failed or neutral required checks, unresolved overlap, or unavailable required reviewer blocks merge. No blanket exception or automatic merge for R2/R3.

R3 cannot use the R2 path. Governance changes remain R3 and must use the existing independent-review rule. Owner authorization is separate from review; this proposal cannot authorize its own adoption or retroactively approve another PR. Stricter repository or platform requirements prevail. After an authorized merge, verify main and applicable release admission and closure; production approval remains separate.

## Classification examples

- R1: ordinary dependency update with no security guard or authority changes.
- R2 candidate: source-pinned security dependency refresh with independently checked provenance and unchanged fail-closed behavior.
- R3: accepting an unknown source hash, disabling negative tests, allowing neutral CodeQL as success, changing reviewer requirements or granting deployment authority.
- Unproven R2 candidate: hold as R3 until evidence resolves the uncertainty.

These examples are decision criteria, not approvals of any existing PR.
