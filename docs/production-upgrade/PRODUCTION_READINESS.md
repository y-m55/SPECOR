# SPECOR - Production Readiness

## Current Readiness

The repository is substantially complete for local commercial operations, but is not fully production-ready until external infrastructure and remaining UI/test work are completed.

## Ready

- PostgreSQL domain models and migrations.
- Django authentication and session security foundations.
- Real React admin list and CRUD surfaces for core entities.
- Catalog, cart, COD checkout and inventory movement flows.
- Coupon validation and idempotency key support.
- CMS banners, pages and settings APIs.
- Reports and invoice endpoints.
- Staff role permission backend.
- Password reset and email verification tokens.
- TOTP MFA backend.
- React admin CRUD and image/CMS/coupon forms.
- PDF/Excel reporting.
- Desktop/mobile Playwright storefront verification.
- Docker assets and CI configuration.

## Production Blockers

1. Real SMTP provider credentials.
2. Real payment provider if cards/online payments are required.
3. Real shipping/carrier provider if shipping automation is required.
4. TLS and HSTS validation behind a production domain.
5. Production media/object storage.
6. Full database test suite with CREATEDB permission.
7. Docker runtime verification.
8. Playwright E2E verification.
9. Complete React image management UI.
10. Complete return/refund workflow.

## Deployment Requirements

- Set `DJANGO_SECRET_KEY` to a strong random value.
- Set `DJANGO_ALLOWED_HOSTS` to exact production hosts.
- Set `FRONTEND_ORIGIN` to exact HTTPS origins.
- Enable secure cookies and SSL redirect only when HTTPS is available.
- Configure production email backend.
- Configure PostgreSQL credentials outside Git.
- Configure persistent media storage.
- Run migrations before or safely during backend startup.
- Restrict admin API permissions and staff roles.
