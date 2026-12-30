# SPECOR - Commercial Readiness Report

## Executive Status

**NOT READY for external commercial launch**

Core commerce and administration are implemented, and key focused/build/E2E checks pass. External launch remains blocked by real provider credentials, TLS infrastructure, test-database privileges, Docker runtime verification and complete authenticated E2E checkout coverage.

## Implemented

- Professional MFA setup UI with real QR, manual secret, TOTP verification and recovery codes.
- Product multiple-image upload, reorder and primary-image controls.
- Customer review submission for delivered purchases and approved-review storefront display.
- React review moderation with approve/reject and rejection reason.
- Review edits reset customer edits to pending.
- Return/refund model, customer request, staff status workflow and inventory restocking.
- Client-side server-ready storefront sorting for price and rating.
- SEO metadata, robots.txt and Django sitemap.
- Excel/PDF and invoice report endpoints.
- Enhanced customer profile, addresses and recent orders.
- Production CMS, coupons, inventory, roles and audit APIs.
- Production and local Docker Compose configurations.

## Tested

- 8 focused Django tests passed.
- 21 pytest tests collected.
- Full pytest suite: 10 tests passed before setup; 11 database tests failed at setup because PostgreSQL denied creation of `test_specor`.
- Frontend `npm run build`: passed.
- Django `manage.py check`: passed.
- Migration consistency: passed.
- Playwright Desktop: 3/3 passed.
- Playwright Mobile: 3/3 passed.
- Docker availability: not found.

## PostgreSQL Test State

The current `specor_user` role is not a superuser and has `rolcreatedb=false`. It cannot create the Django test database `test_specor`.

A dedicated test role is not created because the session cannot create/alter roles without a superuser/administrative PostgreSQL credential. The required safe role pattern is:

- Dedicated login role.
- `CREATEDB` privilege only.
- No `SUPERUSER`.
- Test database grants for the test role.
- Production database access revoked.
- Django test database variables kept separate from production.

## Docker State

**BLOCKED**

Docker and Docker Compose are not available in the execution environment. Build, health, migration, media-persistence and container restart tests were not executed.

## External Integrations

| Integration | State | Evidence |
|---|---|---|
| Payment provider | NOT_IMPLEMENTED/blocked | COD works; no provider credentials or provider SDK transaction flow |
| SMTP | NOT_IMPLEMENTED/blocked | Console/email backend configurable; no real SMTP credentials/test |
| Shipping | NOT_IMPLEMENTED/blocked | Shipping fields exist, no carrier integration |
| Object storage | NOT_IMPLEMENTED/blocked | Local/media volume only |
| AI provider | IMPLEMENTED safely | Catalog-grounded local recommendation endpoint; no external provider |

## Security Summary

### Security Findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | docker-compose.prod.yml | 51-52 | Production Compose still requires external TLS termination and should not publish untrusted HTTP alone | 9/10 |
| 2 | 🟡 MEDIUM | backend/apps/accounts/views.py | password reset | Password reset revokes matching Django sessions | 9/10 |
| 3 | 🟡 MEDIUM | backend/apps/core/views.py | CMS viewsets | Public CMS reads hide inactive content | 9/10 |
| 4 | 🟡 MEDIUM | backend/apps/reviews/views.py | update/create | Customer edits reset review status to pending | 9/10 |

### Security Controls Verified

- CSRF middleware and unsafe-method protections exist.
- Cart, address, order and review owner filtering is present.
- Staff permissions are enforced at backend API level.
- MFA TOTP and recovery codes are implemented.
- Password reset invalidates sessions.
- Upload extension, size and Pillow validation are present.
- Raw SQL and SQL-injection patterns were not found in the traced application routes.

## Production Settings Required

- Strong `DJANGO_SECRET_KEY`.
- Exact `DJANGO_ALLOWED_HOSTS`.
- Exact HTTPS `FRONTEND_ORIGIN`.
- Reverse proxy/TLS certificates.
- `DJANGO_SECURE_SSL_REDIRECT=true`.
- Secure session/CSRF cookies.
- SMTP backend and credentials.
- Production media storage.
- PostgreSQL backup schedule and restore procedure.
- Separate test database role.

## Deployment Steps

1. Configure DNS and a trusted HTTPS reverse proxy.
2. Set production environment variables without secrets in Git.
3. Restore or migrate PostgreSQL.
4. Build and start backend/frontend containers.
5. Run migrations and health checks.
6. Configure SMTP and external providers through the integration settings.
7. Seed or create the first super administrator.
8. Configure MFA for administrative accounts.
9. Run smoke/E2E tests against a staging environment.
10. Verify backup and restore before launch.

## Remaining Maintenance Risks

- Complete a real PostgreSQL test role and full suite.
- Complete Docker runtime verification.
- Complete real external provider integration tests.
- Complete QR-code MFA disable UI and QR display; basic setup UI is implemented.
- Complete Playwright authenticated checkout/admin flows.
- Complete report archive/backup automation.
- Complete category/brand image/icon UI.
- Complete review moderation audit notifications.
