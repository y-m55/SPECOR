# Backend

The backend is organized as a Django project with Django REST Framework.

- `config/`: project settings, root URLs, ASGI/WSGI entry points.
- `apps/accounts/`: custom email-based user model, addresses, session configuration, login audit, and account APIs.
- `apps/catalog/`: categories, brands, products, variants, images, search, and filtering.
- `apps/inventory/`: stock balances and auditable stock movements.
- `apps/carts/`: active carts and cart items.
- `apps/orders/`: checkout, order snapshots, and fulfillment state.
- `apps/payments/`: provider integration and payment attempts; never store raw card data.
- `apps/reviews/`: moderation and product reviews.
- `apps/assistant/`: product recommendations and shopping-assistant APIs.
- `apps/core/`: shared API utilities, health checks, and common error handling.

Set `AUTH_USER_MODEL = "accounts.User"` before the first migration. Use Django migrations
as the schema source of truth; `docs/database/schema.sql` is the complete PostgreSQL DDL
reference and must not be applied to a database that will also receive those initial migrations.
