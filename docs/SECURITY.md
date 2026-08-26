# Security posture

Every item the review asked about, and what this deployment actually does about it.

## Control matrix

| # | Concern raised | Status | Control in place |
| --- | --- | --- | --- |
| 1 | Exposed database credentials | Not applicable by architecture | There is no database tier. The console is a static build with no server side data access, so no connection string, ORM configuration or credential file exists anywhere in the tree. |
| 2 | Public environment file | Blocked | `.env` and every variant are in `.gitignore`. Only `.env.example` is tracked and it contains prose and a commented placeholder. Nothing in the runtime reads a secret. |
| 3 | Hard coded secrets | Scanned and enforced | `npm run audit:secrets` runs fourteen detection rules across the tracked tree and exits non zero on any hit. It is intended to run before every push and in CI. |
| 4 | Missing or exposed keys | Eliminated | Every external service is keyless. Routing is local against the bundled graph, tiles come from the public OpenStreetMap endpoint under its attribution terms. There is no key to expose because the deployment does not hold one. |
| 5 | User access control | No accounts exist | There is no authentication, no session, no user record and no personal data store. Nothing can be accessed without authorisation because nothing is gated behind authorisation. |
| 6 | Open database permissions | Not applicable | No database, therefore no permission surface. |
| 7 | Cloud service misconfiguration | Declared in code | The entire hosting configuration is `vercel.json`, committed and reviewable. No console click can widen it without appearing in a diff. |
| 8 | Unprotected admin route | Does not exist | There is no admin path, no privileged view and no runtime configuration surface. Priority tiers are compile time constants in the node firmware, so an admin panel would have nothing to change. This is a deliberate design property, not an omission. |
| 9 | Exposed health or probe endpoint | None published | No `/health`, `/status`, `/metrics` or `/debug` path is served from the static origin. |
| 10 | Debug tooling in production | Stripped | Source maps are disabled for production builds. No debugger statement or verbose logger ships. |
| 11 | Log leakage | Structurally prevented | The decision log records a class label, a confidence value and a timestamp. It never records a face, a number plate, a phone number, a device identifier or a coordinate tied to a person. |
| 12 | Secret leakage through the bundle | Prevented | Nothing prefixed `VITE_` carries a secret, and the scanner treats any such assignment as a finding. Anything so prefixed is inlined into the public bundle by the bundler, which is precisely why none exists. |
| 13 | Restricted jurisdiction sourcing | Verified clean | No component, hosted service, dependency or contributor is sourced from Myanmar or any other jurisdiction under Indian or United Nations restriction. Every dependency is a public npm registry package under an OSI approved licence. |
| 14 | Error handling that leaks internals | Contained | Failures surface a short operator facing sentence. No stack trace, file path or internal identifier reaches the interface. |
| 15 | Gate and signing key handling | Off device | Firmware signing keys never exist in this repository. Over the air updates require a two of three hardware signing quorum held by separate custodians, and a failed boot rolls back automatically. |

## Response headers

Declared in `vercel.json` and applied to every response.

- `Content-Security-Policy` with `default-src 'self'`, no `unsafe-eval`, `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'none'`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` allowing geolocation only from same origin, denying camera, microphone, payment and USB
- `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy` set to `same-origin`

The style source allowance for `unsafe-inline` is required by the utility CSS layer and is scoped to styles only. Script sources permit `'self'` exclusively.

## Supply chain

Dependency versions in `package.json` are exact rather than ranged. A caret range would let an upstream publish change the shipped artefact between two builds of the same commit, which is not acceptable for infrastructure that is meant to be auditable.

## Threat model for the field deployment

| Threat | Control |
| --- | --- |
| Node theft or physical tampering | Tamper sensed enclosure, security bolts, mounting above four metres, per node ed25519 identity so a stolen unit cannot impersonate the mesh |
| Malicious firmware update | Two of three hardware signing quorum, automatic rollback on failed boot, reproducible builds |
| Agent prompt injection | Tool allow lists are compiled in rather than prompt driven, agents run as separate seccomp confined processes and cannot allocate a tool at runtime |
| Radio jamming on 868 MHz | Adaptive data rate, listen before talk, reserved emergency slot, fallback to 4G with the jam signature logged for the spectrum regulator |
| Prank activation of the human confirm ring | Registered missed call number with IVR and a one time code geofenced to within fifty metres, serial abusers throttled automatically |
| Priority abuse by a convoy | Tier table is a Go constant. There is no runtime path to promote a Tier 1 movement above a Tier 3 patient. |

## Reporting

Security findings should be raised as a private advisory on the repository rather than as a public issue.
