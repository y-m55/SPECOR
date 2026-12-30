# SPECOR Production Upgrade - Database Changes

## Applied Migrations

- `accounts.0002_user_is_email_verified_user_staff_role_accounttoken`
- `accounts.0003_auditlog`
- `core.0001_initial`
- `orders.0004_coupon_order_idempotency_key_couponcategory_and_more`

## Existing Data Preservation

The migrations are additive:

- Existing users receive blank `staff_role` and `is_email_verified=False`.
- Existing superusers remain protected by `is_superuser` and permission mapping.
- Existing staff accounts fall back to the ADMIN permission set when `staff_role` is blank.
- Existing orders receive nullable `idempotency_key`.
- Existing catalog, cart, order and account rows are not deleted or rewritten.

## New Tables

- `account_tokens`
- `audit_logs`
- `store_settings`
- `hero_banners`
- `content_pages`
- `coupons`
- `coupon_products`
- `coupon_categories`

## Integrity Controls

- Audit entity and actor indexes.
- Coupon uniqueness on code.
- Coupon-product and coupon-category unique pairs.
- Unique nullable order idempotency key.
- Existing stock, price and order constraints remain.

No migration was destructive and no migration deletes existing data.
