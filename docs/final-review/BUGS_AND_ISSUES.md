# SPECOR - Bugs and Issues

## Confirmed Issues

| Severity | State | File / Lines | Issue | Verification |
|---|---|---|---|---|
| Critical | CONFIRMED | `backend/config/wsgi.py:5`; `backend/config/settings/development.py:3` | WSGI deploy defaults to DEBUG development settings. | Static trace and Django deployment check. |
| High | CONFIRMED | `backend/config/settings/base.py:101-104` | HTTPS redirect, secure session cookie and secure CSRF cookie are disabled. | `manage.py check --deploy` W008/W012/W016. |
| High | CONFIRMED | `frontend/src/App.tsx:385,428,480,523` | Stale demo copy remains while real account/cart/checkout is implemented. | Static source review. |
| High | CONFIRMED | `frontend/src/App.tsx:593-629` | API failure silently uses hard-coded fallback catalog/categories. | Static fallback implementation. |
| High | CONFIRMED | `backend/apps/accounts/views.py:54-77`; settings | Login endpoint has no throttle/rate limit/lockout. | Static route/settings trace. |
| Medium | CONFIRMED | `frontend/src/App.tsx:1127` and dashboard assistant state | Dashboard AI is static local state. | No backend route/provider call. |
| Medium | CONFIRMED | `frontend/src/App.tsx:2578-2585` | Storefront AI is static fixed reply. | Static submit behavior. |
| Medium | CONFIRMED | `frontend/src/App.tsx:2623-2629` | Footer contact, FAQ and privacy are notifications, not pages. | Static button handlers. |
| Medium | CONFIRMED | `frontend/src/App.tsx:907` | Dashboard order chevron has no action. | Button is present without handler. |
| Medium | CONFIRMED | `frontend/src/App.tsx:2031-2042` | Checkout has no idempotency key or duplicate-submit protection. | Static fetch flow. |
| Medium | CONFIRMED | `backend/apps/orders/views.py:78-88` | Shipping cost, tax and discount are forced to zero. | Static checkout implementation. |
| Medium | CONFIRMED | `backend/apps/orders/serializers.py:30-40` | COD is enforced, but no online provider lifecycle exists. | Choice only contains COD. |
| Medium | CONFIRMED | `backend/apps/orders/admin.py:123-142` | Bulk status actions bypass model status validation. | Direct `.update()` calls. |
| Medium | CONFIRMED | `frontend/src/App.tsx:1000-1003` | Address deletion checks only HTTP success and does not show API error. | Static UI handler. |
| Medium | CONFIRMED | `backend/apps/catalog/views.py:27-47` | Catalog API includes variant stock fields and no field-level filtering of inactive variants. | Serializer includes variants; viewset prefetches all variants. |
| Medium | CONFIRMED | `backend/apps/catalog/models.py:129-125` | `reserved_quantity` constraint is valid, but checkout subtracts stock directly rather than reserving. | Static checkout/cart flow. |
| Medium | CONFIRMED | `backend/apps/catalog/management/commands/seed_catalog.py:232-237` | Seed command can create local mock image files instead of real CMS-managed images. | Static command behavior. |
| Medium | CONFIRMED | `frontend/src/App.tsx:2347,2516,2546,1055` | `dangerouslySetInnerHTML` increases XSS risk if copy becomes API/database driven. | Static data today, but unsafe pattern. |
| Medium | CONFIRMED | No pytest config | `pytest --collect-only` collected zero tests. | Shell verification. |
| Low | CONFIRMED | No frontend test files | No frontend unit/e2e test suite found. | Glob/static search. |
| Low | CONFIRMED | No Docker/Compose | No containerized deployment. | Repository glob. |
| Low | CONFIRMED | No CI workflow | No `.github/workflows` found. | Repository glob. |
| Low | CONFIRMED | `frontend/src/App.tsx` | Application logic is concentrated in a very large component file. | 2799 lines observed in the main file. |

## Missing Features and Stated Gaps

| Area | Gap |
|---|---|
| Administration | Homepage banners, store settings, discounts/promo codes, customer 360 view and dedicated reports. |
| Payments | Payment provider integration, records for COD, refund/refund UI and webhook handling. |
| Reviews | Customer API for creation and moderation workflow in React. |
| Shipping | Rates, free-shipping rules, zones and carrier/tracking integration. |
| Users | Password reset, email verification, MFA and session management. |
| Audit | General application audit trail and API-level change log UI. |
| AI | Provider-independent backend route, grounded catalog recommendations and usage safeguards. |
| SEO | Metadata, sitemap, canonical URLs and structured product schema. |
| Deployment | Production settings, Docker/Compose, CI/CD, TLS, media/object storage and monitoring. |

## Functional Verification Results

- Health endpoint: `200`, PostgreSQL status `connected`.
- Catalog endpoint: `200`, 32 products returned.
- Cart endpoint unauthenticated: `403`.
- Admin summary endpoint unauthenticated: `403`.
- Frontend production build: successful.
- Django system check: application no general issues, but deployment warnings and DRF schema warnings remain.
- Backend pytest collection: zero tests collected.
