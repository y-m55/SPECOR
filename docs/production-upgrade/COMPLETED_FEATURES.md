# SPECOR Production Upgrade - Completed Features

## Security and Settings

- `config.settings.production` exists and requires production secret and allowed hosts.
- WSGI and ASGI default to production settings.
- Development settings retain local HTTP behavior.
- CORS, CSRF credentials and cookie settings are configurable.
- Image uploads are checked for extension, size and valid Pillow image content.

## Authentication and Roles

- Staff role field with SUPER_ADMIN, ADMIN, PRODUCT_MANAGER, ORDER_MANAGER, INVENTORY_MANAGER and CUSTOMER_SUPPORT choices.
- Backend `HasSpecorPermission` permission class.
- Login scoped throttle.
- Email verification token request/confirm endpoints.
- Password reset request/confirm endpoints.
- Session list and logout-all endpoints.
- Login history for success, failure and logout events.

## Administration APIs

- Product, category, brand, variant and image CRUD endpoints with staff permissions.
- Order list and enforced status transition API.
- Customer list/detail/status API.
- Inventory movement list and safe stock adjustment API.
- Coupon CRUD API.
- Banner, content page and store-setting CRUD API.
- Read-only audit-log API.
- PostgreSQL summary data, 30-day revenue, sales buckets and top products.

## Customer Commerce

- COD checkout with idempotency key support.
- Coupon code validation and discount calculation.
- Catalog-grounded assistant recommendation endpoint.
- Verified-delivery review API.
- Existing cart and checkout safeguards remain.

## Operations

- Docker backend/frontend and nginx configuration.
- PostgreSQL and persistent media/postgres volumes in Compose.
- Backend migration and gunicorn startup.
- GitHub Actions backend/frontend validation.
- Production and review documentation.
