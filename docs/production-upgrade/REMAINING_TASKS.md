# SPECOR Production Upgrade - Remaining Tasks

## Requires External Credentials or Decisions

- Configure a real SMTP provider and credentials.
- Choose and integrate an approved payment provider.
- Choose an approved shipping and carrier provider.
- Configure a production object-storage media backend.
- Configure TLS termination and HSTS domain policy.
- Configure production AI provider if a generative provider is required.

## Functional Gaps
- Complete QR-code MFA renderer.
- Complete review moderation UI in React.
- Complete PDF export coverage for every additional report.
- Add server-side storefront sort controls.
- Add category/brand image and icon upload UI.
- Add customer 360 order/address UI with full detail.
- Add inventory reservation expiration job.
- Complete payment refund-provider integration.

## Testing and Verification

- Run full pytest suite with a PostgreSQL test database role that can create test databases.
- Run frontend component and Playwright E2E tests.
- Run Docker builds and Compose startup in an environment with Docker.
- Run production deployment checks with a real secret and HTTPS domain.
- Test malicious files and real upload MIME content.
- Test each role against every management API.
