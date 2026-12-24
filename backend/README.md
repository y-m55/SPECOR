# Backend

Django REST Framework API backed by PostgreSQL. Django migrations are the schema source of
truth; do not apply `docs/database/schema.sql` to this database.

- `config/`: environment-based settings, URL routing, and ASGI/WSGI entry points.
- `apps/accounts/`: email-based user model, addresses, and login history.
- `apps/catalog/`: bilingual categories, brands, products, variants, images, filters, and read API.
- `apps/inventory/`, `apps/carts/`, `apps/orders/`, `apps/payments/`, `apps/reviews/`: domain models.
- `apps/core/`: PostgreSQL health endpoint.
- `apps/catalog/management/commands/seed_catalog.py`: idempotently adds the 12 starter products.

Configure `C:\SPECOR\.env`, then run:

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_catalog
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

The admin is available at `/admin/`; create an administrator with `manage.py createsuperuser`.
API documentation is available at `/api/docs/`. Account registration/login, cart, and
cash-on-delivery order endpoints are under `/api/auth/`, `/api/cart/`, and `/api/orders/`.
Session-changing API requests require a CSRF token from `/api/auth/csrf/`.

The focused Django tests use a separate PostgreSQL test database. The database role used
to run tests needs permission to create databases (`CREATEDB`); runtime migrations do not.
