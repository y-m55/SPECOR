# SPECOR Production Upgrade - Remaining Tasks

## Requires External Credentials or Decisions

- Configure a real SMTP provider and credentials.
- Choose and integrate an approved payment provider.
- Choose an approved shipping and carrier provider.
- Configure a production object-storage media backend.
- Configure TLS termination and HSTS domain policy.
- Configure production AI provider if a generative provider is required.

## Functional Gaps
 - Complete React product multiple-image upload and ordering UI.
 - Complete review submission/display UI.
 - Add React MFA enrollment/disable screen.
 - Complete PDF export coverage for every report.

- Add full React create/edit/delete forms for every admin entity.
- Add category/brand image and icon upload UI.
- Add product multiple-image upload and ordering UI.
- Add invoice PDF generation.
- Add customer 360 order/address UI with full detail.
- Add report export UI for Excel/PDF.
- Add banner and CMS live storefront rendering for managed content.
- Add review UI to the storefront and approved review display.
- Add product variant selector UI.
- Add server-side sorting UI and advanced filters.
- Add password-change UI and email-verification UI.
- Add MFA for staff accounts.
- Add inventory reservation/expiration management.
- Add refund/return workflow and payment lifecycle.

## Testing and Verification

- Run full pytest suite with a PostgreSQL test database role that can create test databases.
- Run frontend component and Playwright E2E tests.
- Run Docker builds and Compose startup in an environment with Docker.
- Run production deployment checks with a real secret and HTTPS domain.
- Test malicious files and real upload MIME content.
- Test each role against every management API.
