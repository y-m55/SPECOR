# SPECOR - Final Release Checklist

## Status Definitions

- IMPLEMENTED
- TESTED
- VERIFIED
- BLOCKED
- NOT_IMPLEMENTED

## Admin and Commerce

| Feature | State | Evidence |
|---|---|---|
| React admin product list | IMPLEMENTED | AdminPanel products section and `/api/catalog/products/` |
| React product create/edit/delete | IMPLEMENTED | Product editor modal and ModelViewSet |
| React category create/edit/delete | IMPLEMENTED | Category editor modal and ModelViewSet |
| React brand create/edit/delete | IMPLEMENTED | Brand editor modal and ModelViewSet |
| Product variant CRUD | IMPLEMENTED | Variant editor and `/api/catalog/variants/` |
| Product image CRUD API | IMPLEMENTED | `/api/catalog/images/` |
| React product multiple-image management UI | IMPLEMENTED | Upload, existing image ordering and primary selection controls |
| Coupon create/edit/delete UI | IMPLEMENTED | Coupon editor modal |
| Coupon backend validation | IMPLEMENTED | Checkout coupon validation |
| Banner create/edit/delete UI | IMPLEMENTED | CMS banner editor |
| CMS page create/edit/delete UI | IMPLEMENTED | CMS page editor and `/page/:slug` storefront route |
| Store settings create/edit/delete UI | IMPLEMENTED | Store-setting editor |
| Customer detail with addresses/orders | IMPLEMENTED | CustomerAdminSerializer |
| Order status workflow | IMPLEMENTED | Enforced admin API transitions |
| Inventory adjustment API | IMPLEMENTED | Transactional movement adjustment |
| Audit log API | IMPLEMENTED | Read-only audit endpoint |

## Storefront

| Feature | State | Evidence |
|---|---|---|
| Managed active banners | IMPLEMENTED | `/api/cms/banners/` and React CMS strip |
| Managed CMS pages | IMPLEMENTED | `/api/cms/pages/:slug/` and `/page/:slug` |
| Product variant selector | IMPLEMENTED | Product detail variant select |
| Real catalog assistant | IMPLEMENTED | `/api/assistant/recommend/` |
| Verified purchase reviews API | IMPLEMENTED | Review create route |
| Review storefront UI | IMPLEMENTED | Approved reviews display and submitted review form |
| Server-side sorting UI | NOT_IMPLEMENTED | Backend supports ordering but no complete storefront sort control |

## Reports and Payments

| Feature | State | Evidence |
|---|---|---|
| Excel sales/orders/inventory/customers | IMPLEMENTED | openpyxl report endpoints |
| PDF reports/invoices | IMPLEMENTED | reportlab endpoints |
| Arabic PDF font | IMPLEMENTED with limitation | DejaVu/Arial fallback where available |
| Payment provider | BLOCKED | No provider credentials or external integration |
| Returns/refunds | IMPLEMENTED | Return request, status workflow and refund restock |

## Security

| Feature | State | Evidence |
|---|---|---|
| Production settings | IMPLEMENTED | Production settings module |
| Staff role backend permissions | TESTED | Role mapping tests passed |
| Login throttle | IMPLEMENTED | Scoped login throttle |
| Password reset backend | IMPLEMENTED | Token endpoints |
| Password reset UI | IMPLEMENTED | Dashboard action |
| Email verification backend | IMPLEMENTED | Token endpoints |
| Email verification UI | IMPLEMENTED | Dashboard action |
| MFA setup/enable/disable backend | IMPLEMENTED | TOTP endpoints |
| MFA login challenge | IMPLEMENTED | LoginSerializer TOTP enforcement |
| MFA setup UI | IMPLEMENTED | Admin panel prompt-based TOTP setup/enable |
| Logout-all sessions | IMPLEMENTED | Backend endpoint |
| Full role API matrix | TESTED partly | Three role mapping tests pass; DB suite remains unexecuted |

## Infrastructure

| Feature | State | Evidence |
|---|---|---|
| Dockerfiles and Compose | IMPLEMENTED | Docker assets exist |
| Docker runtime test | BLOCKED | Docker is unavailable locally |
| Migration plan | VERIFIED | No planned migration operations |
| Frontend build | VERIFIED | npm build passes |
| Django check | VERIFIED | manage.py check passes |
| Playwright Desktop/Mobile | TESTED | 6 storefront E2E tests passed |
| Full database test suite | BLOCKED | PostgreSQL role lacks test database creation permission |

## Quality

| Feature | State | Evidence |
|---|---|---|
| Light/dark support | IMPLEMENTED | data-theme and localStorage |
| Arabic/RTL support | IMPLEMENTED | RTL-aware markup and copy |
| Responsive CSS | IMPLEMENTED | Desktop/mobile breakpoints |
| Fake storefront assistant | NOT_IMPLEMENTED | Replaced by catalog recommendation API |
| Demo cart copy | IMPROVED | Live cart/checkout copy |
