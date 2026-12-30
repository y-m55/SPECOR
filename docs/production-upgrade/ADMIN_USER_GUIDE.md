# SPECOR Administration User Guide

## Access

Staff users open `/store-admin` after logging in. Django backend permissions determine whether management operations are allowed. Presence of the React panel alone does not grant permission.

## Roles

- SUPER_ADMIN: all permissions.
- ADMIN: commerce, customers, inventory, catalog, CMS, reports and audit.
- PRODUCT_MANAGER: catalog, inventory, promotions, CMS and reports.
- ORDER_MANAGER: orders, inventory, customers and reports.
- INVENTORY_MANAGER: inventory and catalog.
- CUSTOMER_SUPPORT: orders, customers and reports.

Existing `is_staff` users without a staff role receive the legacy ADMIN permission set. Existing superusers receive all permissions.

## Available React Sections

- Dashboard: live summary, 30-day revenue and top products.
- Products: live catalog records.
- Orders: list and status changes.
- Customers: list and account activation.
- Inventory: movement history.
- Coupons: coupon list.
- Content: banner list.
- Settings: store-setting list.
- Audit: read-only audit records.

## Backend-Managed Operations

Product variants, images, categories and brands are managed through dedicated APIs and remain available to Django admin. Django admin can also manage full model records until corresponding React CRUD forms are completed.
