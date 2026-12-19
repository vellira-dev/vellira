# Solo-maintainer review and risk acceptance

## Authority and classification

This policy distinguishes technical review from owner authorization. It does not replace required checks, GitHub protection, production approvals or Factory authority. Independent qualified AI technical review is eligible for R1, R2 and R3 under this policy. AI review does not constitute human approval where human approval is explicitly required. An implementation agent must never approve its own work.

Classify the complete diff at the highest applicable risk tier; uncertainty escalates to R3.

| Tier | Scope                                                                                                                                                                              | Required review                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| R0   | Non-authoritative documentation and content                                                                                                                                        | Diff review and applicable checks                                                                                                  |
| R1   | Ordinary product changes and dependency maintenance                                                                                                                                | Exact-head required checks, regression evidence, independent technical review and owner authorization                              |
| R2   | Bounded security dependency maintenance with unchanged security authority and enforcement semantics                                                                                | R1 plus separate technical audit, provenance, positive and negative security evidence, rollback and explicit owner risk acceptance |
| R3   | Changes to governance, security enforcement semantics, privileged CI/CD, production authority, public API contracts with critical impact, or Factory economic/authority boundaries | Independent technical review, full risk and authority audit, and explicit owner authorization                                      |

## R2 / R3 boundary

R2 eligibility is a **conjunction**, not a judgment based on the PR title:

1. Changes are limited to dependency versions, lockfile resolution, published package digests, upstream source-identity pins, and matching expected-value constants in existing security tests or guards. A changed pin is an identification update, not permission to change the source of trust.
2. A full before/after diff proves that the **trust authority and verification mechanism** (approved publisher or registry, package identity, integrity verification, and fail-closed enforcement), guard branches, accepted-input policy, failure paths, permissions, workflow triggers, required checks, and rejection behavior are unchanged. A source-identity SHA or published digest may change **only** to identify the independently verified bytes of the newly approved exact version. Changing a trusted publisher, registry, verification method, accepted source class, or fail-open behavior is R3.
3. The audit records the old and new exact versions, independently obtained registry or upstream provenance, archive integrity, source location and byte digest; all must agree with the exact lockfile, installed files, and new guard pins. Required positive tests and adversarial negative tests (including wrong package, wrong digest, and modified pinned source) must reject invalid inputs on the final HEAD.
4. No protection downgrade, unresolved dependency overlap, or unexplained source/callsite change remains.

If **any** condition fails or cannot be proven, classify as R3 and hold. Changes to executable security policy, guard algorithms, bypass/fallback behavior, CI job authority, workflow control flow, credential access, or who may approve a PR are R3, even when packaged as a dependency update. Tests and green CI do not automatically prove R2 eligibility.

## Independent review protocol for a solo maintainer

For R1, eligible R2 and R3 changes, after this policy has been validly adopted, a separately executed qualified AI review may satisfy the independent technical-review requirement, subject to stricter repository and platform rules. Eligible reviewers include ChatGPT, Codex, Claude, DeepSeek and other qualified AI agents. A second human reviewer is not required by this policy unless a stricter applicable rule explicitly requires one. The owner may initiate the review, including with the same model family, but the reviewer must not have authored, directed, or edited the candidate, must not inherit implementation conclusions as authority, and must independently inspect the exact final diff and supporting evidence. A separate session is necessary but not sufficient. Record reviewer or verifiable run identity, operator, conflict-of-interest declaration, exact base and HEAD, independently inspected evidence, findings, and limitations. Unverifiable independence blocks acceptance.

The owner supplies a read-only exact-HEAD evidence packet and requests adversarial review. R1 requires separate technical review, applicable checks, regression evidence, and explicit owner authorization. R2 additionally retains every existing eligibility condition, independent provenance verification, positive and negative security evidence, rollback, and explicit owner risk acceptance. AI findings do not replace explicitly required human or GitHub approvals. Never invent or impersonate a reviewer identity or submit independent approval as the author. R3 requires independent technical review, full security and authority impact analysis, applicable positive and negative evidence, rollback, cost assessment and explicit owner risk acceptance. Independent AI review may satisfy this requirement after valid adoption of this policy. This proposal cannot authorize its own adoption.

For initial adoption of this policy, use the **rules already in force**, not this proposed policy, to determine the appropriate review. After valid adoption, subsequent governance changes remain R3 and may use qualified independent AI technical review. The owner can approve policy direction but cannot retroactively waive a required independent review by merging the policy itself. If no qualifying reviewer is available, mark the review requirement BLOCKED and retain the PR unmerged; opening or marking a PR Ready for review is not an exception.

An independent reviewer must explicitly test the negative cases: author self-review, green CI without reviewer, unknown source digest, changed failure path, missing negative tests, stale HEAD authorization, unverifiable reviewer independence, and missing required human or platform approval. Any of these must deny approval.

## Decision record

Before merge record the exact HEAD and base, tier and rationale, full diff review, applicable successful checks, positive and negative evidence, provenance, residual risks, rollback, cost or unknown cost, and the owner's explicit authorization for that SHA. R2 and R3 require explicit risk acceptance by the owner distinct from the independent technical audit. A changed HEAD invalidates authorization until reassessed. Missing evidence, failed or neutral required checks, unresolved overlap, or unavailable required reviewer blocks merge. Record permitted path-based check skips separately; unexplained skipped critical checks block merge. R0 also requires explicit owner authorization. No blanket exception or automatic merge for R2/R3.

R3 cannot use the R2 path. Governance changes remain R3 and require qualified independent technical review, which may be performed by an eligible AI agent after valid adoption of this policy. Owner authorization is separate from review; this proposal cannot authorize its own adoption or retroactively approve another PR. Stricter repository or platform requirements prevail. After an authorized merge, verify main and applicable release admission and closure; production approval remains separate.

## Classification examples

- R1: ordinary dependency update with no security guard or authority changes.
- R2 candidate: source-pinned security dependency refresh with independently checked provenance and unchanged fail-closed behavior.
- R3: accepting an unknown source hash, disabling negative tests, allowing neutral CodeQL as success, changing reviewer requirements or granting deployment authority.
- Unproven R2 candidate: hold as R3 until evidence resolves the uncertainty.

These examples are decision criteria, not approvals of any existing PR.
