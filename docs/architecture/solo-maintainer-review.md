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

R2 may include exact version, digest and source pin updates only if evidence demonstrates unchanged enforcement, trust boundaries, rejection behavior and coverage. Any changed or unproven enforcement semantics, new trusted source, bypass, weakened check, or unresolved security concern escalates to R3. A separate technical audit must be performed by a reviewer or review session that did not implement the candidate, using the full exact-head diff and source evidence; disclose its identity and limitations. An AI audit is technical evidence only, not human approval.

## Decision record

Before merge record the exact HEAD and base, tier and rationale, full diff review, applicable successful checks, positive and negative evidence, provenance, residual risks, rollback, cost or unknown cost, and the owner's explicit authorization for that SHA. R2 requires an explicit risk acceptance by the owner distinct from the technical audit. A changed HEAD invalidates authorization until reassessed. Missing evidence, failed or neutral required checks, unresolved overlap, or unavailable required reviewer blocks merge. No blanket exception or automatic merge for R2/R3.

R3 cannot use the R2 path. If independent review is unavailable, retain the hold. Governance changes remain R3. The repository owner may decide policy direction and authorize adoption after an appropriate independent technical review under the currently effective rules. Independent review need not be a second human unless an applicable protected rule explicitly requires one; a genuinely separate qualified reviewer or review agent may provide technical findings, with identity, scope and limitations recorded. The author cannot act as that reviewer. Owner authorization is not independent review. This proposal cannot authorize its own adoption, override existing requirements, or retroactively approve another PR. Existing stricter repository or platform requirements prevail. After authorized merge verify main, applicable release admission and closure; production approval remains separate.

## Classification examples

- R1: ordinary dependency update with no security guard or authority changes.
- R2 candidate: source-pinned security dependency refresh with independently checked provenance and unchanged fail-closed behavior.
- R3: accepting an unknown source hash, disabling negative tests, allowing neutral CodeQL as success, changing reviewer requirements or granting deployment authority.
- Unproven R2 candidate: hold as R3 until evidence resolves the uncertainty.

These examples are decision criteria, not approvals of any existing PR.
