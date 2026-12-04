# Security policy

## Supported versions

Security fixes go to the latest minor release of the current major version, published under the `latest` tag on npm. The majors of ExhaustiveUI follow Angular's.

| Version | Supported                   |
| ------- | --------------------------- |
| 22.x    | Yes, latest minor           |
| < 22    | No (Optimus UI and PrimeNG) |

## Reporting a vulnerability

Please do not open a public issue for a vulnerability. Report it privately on GitHub instead: open the [Security tab](https://github.com/e-xiste/exhaustive-ui/security) of the repository and choose **Report a vulnerability**. Describe the affected package and version, the impact, and the steps or the code that reproduce it.

The report stays private between you and the maintainers until a fix is released. A confirmed vulnerability gets a patch release and a GitHub security advisory, crediting you unless you prefer otherwise.

## How releases are protected

- Every package is built and published from the public [Release workflow](https://github.com/e-xiste/exhaustive-ui/actions/workflows/release.yml) through npm trusted publishing, with a signed [provenance attestation](https://docs.npmjs.com/generating-provenance-statements) that links each version to the commit and the workflow run that built it.
- The `main` branch cannot be force-pushed or deleted.
- Dependencies are audited on every change (`pnpm run security:check` in CI), and the repository is reviewed weekly by [OpenSSF Scorecard](https://scorecard.dev/viewer/?uri=github.com/e-xiste/exhaustive-ui).
- The library has no runtime dependency beyond Angular and its own packages; the optional peers (Tiptap, Chart.js, Leaflet, pdf.js, libphonenumber-js) are loaded only when their component is used.
