# Security Policy

## Supported Versions

| Version | Supported |
| --- | :---: |
| `1.1.x` | Supported |
| `1.0.x` | Security fixes only |

---

## Framework Security & Supply-Chain Guarantees

Because this framework is designed for **enterprise production repositories**, its tooling enforces strict security boundaries by design (`BR-CORE-003` & `BR-CORE-004`):

1. **Zero Third-Party Dependencies**: Both runtime execution and the `node:test` test suite use **Node.js >= 18 standard library modules only** (zero `dependencies` and zero `devDependencies` in [`package.json`](package.json)), eliminating transitive npm supply-chain risk.
2. **Zero Network Access**: Neither [`scripts/harness/check-governance-and-specs.mjs`](scripts/harness/check-governance-and-specs.mjs) nor [`bin/ai-rd.mjs`](bin/ai-rd.mjs) makes outbound HTTP requests, collects telemetry, or contacts external servers.
3. **Strictly Read-Only Harness**: `check-governance-and-specs.mjs` performs zero filesystem writes and spawns zero child processes (`node:child_process` is explicitly forbidden in the Harness engine).
4. **Secret Redaction**: When Gate 1B detects a potential plaintext private key, API key, token, webhook secret, or hardcoded JDBC password, it reports only the file path and line number and **never echoes the matched credential value**.
5. **User Asset Protection**: `ai-rd init` and `ai-rd upgrade` never silently overwrite user-owned business rules (`docs/business-rules/modules/*`), PM boards (`docs/pm/*`), or formal Specs (`specs/REQ-*`, `specs/BUG-*`), and `--dry-run` performs zero disk writes.

For known technical scanning boundaries of Gate 1B (such as files > 2MB or binary/UTF-16 files), see [`scripts/harness/README.md`](scripts/harness/README.md#51-gate-1b-凭据扫描技术边界说明).

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report suspected vulnerabilities privately via one of the following channels:

1. **GitHub Security Advisories (Preferred)**: Open a private vulnerability report in the repository's **Security -> Advisories -> Report a vulnerability** page on [GitHub](https://github.com/boge-si/ai-multi-agent-rd-framework/security/advisories/new).
2. **Include in Your Report**:
   - Affected file(s), CLI command, or Harness gate
   - Minimal reproduction steps (without real production secrets)
   - Security impact assessment and suggested remediation (if known)

### Response Timeline

- **Acknowledgement**: Within **48 hours** of receipt.
- **Triage & Assessment**: Within **5 business days**.
- **Coordinated Fix & Disclosure**: Confirmed vulnerabilities are patched on an isolated branch, verified with regression tests in `tests/`, and disclosed alongside a release note in [`CHANGELOG.md`](CHANGELOG.md).
