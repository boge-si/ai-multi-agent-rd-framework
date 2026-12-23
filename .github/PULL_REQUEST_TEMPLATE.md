## Summary

<!-- Briefly describe the scope of this PR and link the related Issue / Spec directory. -->

- **Spec / Task ID**: `REQ-YYYY-NNN` (or `BUG-YYYY-NNN` / `DOCS`)
- **Related Spec Artifacts**:
  - `spec.md`:
  - `plan.md`:
  - `verification.md`:
  - `delivery-pack.md`:
- **Related Business Rules (`BR-xxx`)**:

---

## Stage B Independent Review Checklist (`B-01` – `B-08`)

> Aligned with [`docs/governance/standards/review.md`](../docs/governance/standards/review.md). Reviewers verify every applicable item with objective evidence.

- [ ] **B-01 Spec & Rule Alignment**: Implementation matches all `AC-xxx` and referenced `BR-xxx` rules.
- [ ] **B-02 Security, Permissions & Isolation**: Zero secret/credential leaks; user assets protected (`BR-CORE-004`).
- [ ] **B-03 Idempotency & Determinism**: CLI operations (`init`/`upgrade`/`--dry-run`) and Harness exit codes (`0/1/2`) are deterministic and idempotent.
- [ ] **B-04 Zero External Dependencies (`BR-CORE-003`)**: `package.json` contains zero `dependencies` / `devDependencies`; Harness engine remains strictly read-only with zero `child_process`.
- [ ] **B-05 Single Source of Truth (`BR-CORE-005`)**: IDE bridges and Skills remain thin layers without duplicating rule bodies.
- [ ] **B-06 Documentation & Changelog Sync**: README(s), `CHANGELOG.md`, PM boards, and rule indexes updated as needed.
- [ ] **B-07 Zero Out-of-Scope Refactoring**: Diff stays strictly within `plan.md` scope; no untouched risk areas altered.
- [ ] **B-08 Test & Assertion Quality**: `node:test` positive and negative tests assert concrete outputs/exit codes (no shallow fake-green assertions).

---

## Local Verification Evidence

| Check | Command | Status (`🟢` / `🔴` / `🟡` / `⚪`) | Result Summary |
| --- | --- | :---: | --- |
| 4-Gate Harness | `npm run verify` | | |
| Regression Tests | `npm test` | | |
| Health Doctor | `npm run doctor` | | |

---

## Independent Sign-Off Status

- **Stage B Independent Reviewer**: Pending / Approved
- **Independent QA Verification**: Pending / Recommended for Release
- **Owner Final Merge Authorization**: Pending
