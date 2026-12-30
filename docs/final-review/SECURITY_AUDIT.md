# SPECOR - Security Audit

## Executive Summary

The existing application has several strong foundational controls: Django ORM usage, CSRF middleware, session authentication, owner-scoped cart/address/order queries and staff checks for summary APIs. The main high-risk gap is production security configuration: the WSGI entry point defaults to development settings and secure transport/cookie settings are not enabled. Additional gaps include login throttling, MFA, password recovery, audit coverage and media hardening.

## Confirmed Findings

| Severity | Area | File / Lines | Finding | Evidence |
|---|---|---|---|---|
| 🟠 HIGH | Production configuration | `backend/config/wsgi.py:5`; `backend/config/settings/development.py:3` | WSGI defaults to development settings. | WSGI uses `DJANGO_SETTINGS_MODULE=config.settings.development`, and development enables `DEBUG=True`. |
| 🟠 HIGH | Session/cookie security | `backend/config/settings/base.py:101-104` and deployment check | Secure cookies and HTTPS redirect are not enabled. | Django check reports W008, W012 and W016. |
| 🟠 HIGH | Authentication throttling | `backend/apps/accounts/views.py:54-77` | Login has no rate limiting or account lockout. | Login endpoint validates credentials and records failures, but no throttle/lockout exists in settings/views. |
| 🟡 MEDIUM | Secret configuration | `backend/config/settings/base.py:10` | Secret key can fall back to a development-only string. | Production should require a strong environment secret rather than fallback. |
| 🟡 MEDIUM | Authentication recovery | Accounts app | No password reset, verification or MFA. | No routes/controllers or templates implement recovery/MFA. |
| 🟡 MEDIUM | File uploads | `backend/apps/catalog/models.py:9-14`; `backend/apps/catalog/admin.py:18-25` | Basic extension/size checks exist, but no malware or media pipeline hardening is present. | Validation accepts JPG/JPEG/PNG/WebP and limits 8 MB; no antivirus, image reprocessing or private storage. |
| 🟡 MEDIUM | Audit coverage | Admin/status/cart/order flows | Admin built-in LogEntry plus separate login/inventory logs are not a complete application audit trail. | No generalized audit model for cart/profile/product/order events; bulk status actions use `.update()`. |
| 🟡 MEDIUM | API documentation | `backend/apps/accounts/views.py`; `backend/apps/orders/views.py`; `backend/apps/carts/views.py` | Schema generation warnings show customer-bound views missing explicit schema/queryset handling. | `manage.py check --deploy` reports drf-spectacular W001/W002 warnings. |
| 🟡 MEDIUM | Error handling and logging | Frontend and backend | Frontend uses console logs and UI notices; no centralized structured logging or monitoring. | No logging configuration or external telemetry implementation found. |
| ⚪ LOW | XSS surface | `frontend/src/App.tsx:2347,2516,2546,1055` | `dangerouslySetInnerHTML` uses static copy/advertisement constants, not live API input. | Static constants currently reduce exploitability, but continued use of HTML rendering remains a risk if copy becomes dynamic. |

## Additional Positive Controls

### SQL Injection

No raw SQL application query was found in traced routes. Catalog, account, cart and order operations use Django ORM/querysets. `health_check()` executes parameter-free `SELECT 1`. SQL injection risk is therefore low for the inspected code.

### CSRF

- CSRF middleware is enabled.
- Registration, login, logout, cart mutations and profile/address mutations send or require Django CSRF tokens.
- DRF session authentication requires the CSRF token for unsafe methods.

### Broken Access Control

Verified positive examples:

- `CartView` and `CartItemView`: `IsAuthenticated` and owner-filtered cart/item lookup.
- `OrderViewSet`: filters by `self.request.user`.
- `AddressListCreateView` / `AddressDetailView`: filter addresses by `request.user`.
- `MeView`: uses `IsAuthenticated`.
- `AdminSummaryView`: `IsAdminUser`.

No IDOR was found in the traced cart/address/order owner queries.

### Password Security

- `set_password()` is used.
- Registration has minimum length and Django password validation.
- Login uses Django `authenticate`.
- Password fields are write-only in serializers.

Missing controls:

- Login throttling.
- MFA.
- Password reset.
- Breach-password or external compromise checking beyond Django validators.

### Sessions

Session login uses Django's authenticated session mechanism. Secure cookie settings and HTTPS redirect are missing from settings. SameSite/Secure behavior should be hardened in production.

### File Uploads

The Django admin upload validator checks extension and size. Django `ImageField` also provides Pillow image validation in normal model/form handling, but this was not a full security test. No malware scanning or quarantine storage exists.

### Database Integrity

Positive constraints include:

- Unique email and case-insensitive email uniqueness.
- Active cart uniqueness per user.
- Default address uniqueness per user.
- Stock/reserved quantity constraint.
- Non-negative price/stock and valid status constraints.
- Positive quantities and review ratings.
- Unique SKU and cart-item variants.

Potential integrity issue:

- `OrderAdmin.save_model()` restocks cancelled orders, but it is form-driven and could be bypassed by direct ORM/admin bulk update outside the cancellation guard.
- Cart-to-checkout stock operations are atomic and locked.

### Error Handling

- API endpoints generally return DRF validation responses.
- Frontend catch blocks display user-safe messages, although many network failures fall back to local preview data.
- No centralized structured logging, correlation IDs or monitoring was found.
- The health endpoint hides database details and returns a generic unavailable status.

### Sensitive Information

- `.env` is excluded by `.gitignore`.
- `.env.example` contains placeholders only.
- API serializers do not expose password fields.
- Login history stores IP and user agent.
- Django debug mode and WSGI defaults are the primary information-disclosure risk.

## Not Verified

- Live exploit testing against authenticated sessions.
- Real malicious file upload and MIME/polyglot testing.
- External-provider security configuration.
- TLS/HSTS behavior behind a production reverse proxy.
- Password reset and MFA because they do not exist.
- Rate-limit effectiveness because no throttle exists.

## SQL Injection

**Verified low for the inspected application paths.** Traced code uses ORM and DRF filter parameters. No dynamic SQL or raw cursor execution outside the parameter-free health query was found.
