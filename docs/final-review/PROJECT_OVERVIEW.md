# SPECOR - Project Overview

## Review Basis

This report is based on a read-only inspection of the repository, a production Django system check, a frontend production build, endpoint probes, and static route/data-flow tracing. It does not use assumptions from UI appearance as proof of backend functionality. No database migration was executed and no application source was modified.

## Repository Structure

- `frontend/`: React 19 + TypeScript + Vite storefront and authenticated dashboard.
- `backend/`: Django 5.2 + Django REST Framework API.
- `backend/apps/accounts/`: custom email user, addresses, login history, authentication endpoints.
- `backend/apps/catalog/`: categories, brands, products, variants, images, catalog filtering and Django admin.
- `backend/apps/carts/`: active cart and cart-item operations.
- `backend/apps/orders/`: checkout and read-only customer order API.
- `backend/apps/inventory/`: inventory movement records.
- `backend/apps/payments/`: payment model and Django admin only.
- `backend/apps/reviews/`: review model and moderation in Django admin.
- `backend/apps/assistant/`: placeholder app with no implementation.
- `backend/apps/core/`: health check and custom admin summary API.
- `backend/config/`: Django settings, URLs and WSGI/ASGI entry points.
- `docs/`: setup, architecture and database documentation.
- `scripts/`: local PowerShell launch scripts.

Generated dependency directories and build output exist locally (`backend/.venv`, `frontend/node_modules`, `frontend/dist`) but are not application architecture.

## Backend

The backend is a modular Django project using PostgreSQL. The URL configuration exposes Django admin and DRF routes:

- `/admin/`
- `/api/health/`
- `/api/admin/summary/`
- `/api/auth/*`
- `/api/catalog/*`
- `/api/cart/*`
- `/api/orders/*`
- `/api/schema/`, `/api/docs/`, `/api/redoc/`

The main custom paths are session authentication, read-only catalog retrieval, authenticated cart operations, authenticated checkout, and authenticated order retrieval. Catalog and customer operations use Django ORM with DRF serializers and database constraints.

## Frontend

The frontend is a large single-component application in `frontend/src/App.tsx` plus global styles in `frontend/src/styles.css`. It includes:

- Storefront and category browsing.
- Product detail route and modal.
- Search and local category filtering.
- Comparison for up to two products.
- Login and registration modal.
- Customer dashboard, profile, addresses and orders.
- Cart drawer and cash-on-delivery checkout modal.
- Custom React dashboard for staff.
- Light/dark themes persisted in `localStorage`.

`frontend/src/main.tsx` mounts the React application. Vite proxies `/api`, `/admin`, `/media` and `/static` to Django on port 8000.

## Database

PostgreSQL is required by `backend/config/settings/base.py`; SQLite fallback is not implemented. Core entities and relationships include:

- `User` 1:N `Address`, `Cart`, `Order`, `Review`, `LoginHistory`
- `Category` 1:N `Product`; optional category parent relationship
- `Brand` 1:N `Product`
- `Product` 1:N `ProductVariant`, `ProductImage`, `Review`
- `Cart` 1:N `CartItem`
- `Order` 1:N `OrderItem`
- `ProductVariant` 1:N `CartItem`, `OrderItem`, `InventoryMovement`

Django migrations exist for accounts, catalog, carts, inventory, orders, payments and reviews. Database constraints cover status values, prices, stock reservation, quantities, ratings and unique active cart/default address rules.

## Authentication

The project uses a custom email-based Django `User` model and DRF session authentication. Registration and login use CSRF-protected POST endpoints. Passwords use Django's password setters and password validation. Login, logout and failed login attempts can create `LoginHistory` records.

## Catalog and Inventory

Catalog read endpoints expose active products only. Product variants contain price and stock values. Cart and checkout operations lock cart and variant rows and re-check availability. Checkout decrements stock, creates order items and inventory movements, converts the cart and creates a new active cart. Admin actions can adjust inventory and create adjustment movements.

## Payments

The checkout accepts only `cash_on_delivery`. The `Payment` model and Django admin exist, but no provider integration or payment lifecycle endpoint exists.

## Reviews

The review model and Django admin moderation exist. The customer API does not expose review creation or moderation endpoints. Catalog rating values are calculated only from approved reviews.

## Assistant

`apps.assistant` exists but has no route, view or model implementation. The storefront assistant is a static frontend demo that returns a fixed response. The dashboard assistant is also static.

## Admin Panel

The custom React admin page is a summary/shortcut page backed by `/api/admin/summary/`. Actual CRUD is provided through Django admin at `/admin/`. Django admin covers products, variants, images, categories, brands, orders, users, addresses, inventory movements, reviews and payments.

## Testing and Build

- Nine backend test modules exist (`apps/*/tests.py`) plus existing test classes in them.
- No pytest configuration is present, and the observed `pytest --collect-only` collection found zero tests because files are named `tests.py` rather than `test_*.py`.
- Django test discovery is available but was not executed because it creates a test database and would conflict with the instruction not to execute migrations.
- The frontend production build completed successfully.
- No frontend test suite or test configuration was found.

## Deployment Assets

No Dockerfile, Docker Compose file or CI workflow is present. One local PowerShell launcher starts the backend and frontend. The WSGI entry point defaults to development settings, and no production settings module was found.
