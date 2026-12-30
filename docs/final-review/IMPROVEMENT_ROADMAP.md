# SPECOR - Improvement Roadmap

## P0 - Production Safety

1. Add a production settings module with `DEBUG=False`, required secret configuration and strict allowed hosts.
2. Set secure session/CSRF cookies, HTTPS redirect and HSTS.
3. Make WSGI default to production-safe settings and development explicit.
4. Define a real media backend and production static/media serving plan.
5. Add deployment and environment validation to prevent insecure fallback configuration.

## P1 - Authentication and Security

1. Add login throttling and progressive lockout.
2. Add password reset and email verification.
3. Add session management and logout-all functionality.
4. Evaluate MFA for staff accounts.
5. Replace broad `is_staff` frontend behavior with granular permission checks.
6. Add security headers, CSP as appropriate and rate limits for auth/cart/checkout.

## P2 - Commerce Integrity

1. Add checkout idempotency and duplicate-submit protection.
2. Add cart stock reservation with expiry and release logic.
3. Define shipping, tax and discount rules.
4. Implement invoice and order confirmation documents.
5. Implement a real return/refund workflow.
6. Integrate an approved payment provider only after choosing the provider and defining the payment state machine.
7. Add customer order detail and shipment/tracking UI.

## P3 - Administration

1. Add banner and homepage content management.
2. Add store settings for currency, contact, delivery, tax, footer and notifications.
3. Add discount/promo code management.
4. Add customer search, 360-degree account view and account actions.
5. Add sales/revenue reports, date filters and exports.
6. Add a dedicated low-stock alerts page and restock workflow.
7. Add complete general audit logs for product, price, stock, order and role changes.
8. Expand the custom React dashboard or replace it with a dedicated data-driven admin interface.

## P4 - Catalog and Customer Experience

1. Add variant/option selectors.
2. Add sorting and server-side search suggestions.
3. Add review submission and verified-purchase eligibility.
4. Add product availability, delivery estimate and stock UI.
5. Remove external hero/catalog dependencies or migrate them to the CMS/media pipeline.
6. Replace stale demo labels and notifications with real states.
7. Add product SEO metadata and sitemap.

## P5 - Quality and Operations

1. Configure pytest/Django test discovery and collect the existing nine test modules.
2. Add integration tests for auth, CSRF, cart, checkout, cancellation and access control.
3. Add frontend unit and Playwright/E2E tests.
4. Add API schema/type improvements for drf-spectacular warnings.
5. Add Docker/Compose for reproducible local and production environments.
6. Add CI for build, Django checks, tests and security scans.
7. Add structured logging, health checks and production monitoring.
8. Split `frontend/src/App.tsx` into routes/features/components.

## P6 - AI

1. Decide whether to integrate an external provider or use local recommendation logic.
2. Build a catalog-grounded recommendation endpoint.
3. Preserve user privacy and redact sensitive fields.
4. Add prompt/input limits and provider error handling.
5. Add evaluation for recommendation relevance and no-data fallback.
