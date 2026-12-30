# SPECOR - Administration Panel Audit

## Audit Scope

SPECOR has two administration surfaces:

1. A custom React staff dashboard at `/store-admin`.
2. Django admin at `/admin/`.

This audit assesses actual backend behavior, not interface presence alone.

## Custom React Admin Dashboard

**Status: PARTIAL**

- `/api/admin/summary/` requires authentication and staff permission.
- It returns product/category/order/stock counts, low-stock count and latest orders.
- The dashboard contains links to Django admin modules.
- It has no CRUD forms or direct API mutation operations.
- The React page depends on staff status; Django permissions/group permissions are not used for custom route content.
- The add-product link opens `/admin/catalog/product/add/`.

Relevant implementation:

- `backend/config/urls.py`
- `backend/apps/core/views.py`
- `frontend/src/App.tsx`

## Products

**Status: COMPLETE through Django admin, PARTIAL for API**

Completed:

- Add/edit/delete through Django admin.
- Name, slug, category, brand, descriptions and JSON specifications.
- Product status draft/active/archived.
- Inline variants and images.
- Primary image selection and sorting.
- Local image upload and external image URL.
- Upload extension and 8 MB checks.
- Search and filtering.

Limitations:

- There is no catalog mutation API for the custom React admin.
- No multi-product bulk editing UI outside Django admin.
- No dedicated draft preview or versioning workflow.
- Product image deletion is handled by Django inline forms.
- External image URLs are accepted and no image transformation or CDN pipeline is configured.

Evidence:

- `backend/apps/catalog/admin.py`
- `backend/apps/catalog/models.py`
- `backend/apps/catalog/views.py` is read-only.

## Images and Attachments

**Status: COMPLETE at basic Django admin level, PARTIAL operationally**

Completed:

- JPG, JPEG, PNG and WebP validation.
- 8 MB maximum.
- UUID-based local filenames.
- Multiple product images and primary image flag.
- Admin preview.

Missing or not verified:

- Antivirus/content-inspection pipeline.
- Public-object storage integration.
- Responsive image variants.
- Automatic image optimization.
- Production media serving.
- Image ownership/retention policy.
- MIME-sniff and actual raster validation beyond Django/Pillow behavior.

## Categories

**Status: COMPLETE**

Django admin supports list, search, activation, sorting and parent category fields. Public API exposes only active categories.

## Brands

**Status: COMPLETE at Django admin level**

Django admin supports name, slug, logo URL and active status. Public API exposes only active brands.

## Customers and Accounts

**Status: PARTIAL**

Completed:

- Django admin user list, role badges, active status and permission fields.
- Address administration.
- Login-history records.
- Customer profile and address API.

Missing:

- No customer-oriented analytics or account lifecycle report in the custom dashboard.
- No password reset or account recovery workflow.
- No email verification.
- No MFA or account lockout policy.
- No dedicated group-based React staff permissions.

## Orders

**Status: PARTIAL**

Completed:

- Django admin order list/search/filter/status actions.
- Valid status-transition form.
- Cancellation restocks and creates inventory movements.
- Customer order read API.
- Cash-on-delivery checkout.

Limitations:

- Bulk status actions use `.update()` and do not create audit events beyond Django's built-in LogEntry.
- No shipping labels, carrier/tracking integration or delivery proof.
- No refunds/returns workflow beyond manual cancellation stock return.
- No invoice/export workflow.
- No customer-facing order detail UI button or complete detail page in the React dashboard (the order card is non-functional).
- No API to update order status; staff status changes are limited to Django admin.

Evidence:

- `backend/apps/orders/admin.py`
- `backend/apps/orders/views.py`

## Inventory

**Status: PARTIAL**

Completed:

- Stock and reserved quantity fields.
- Low-stock count in summary.
- Read-only inventory movement history.
- Adjustment movements for variant/product admin edits.
- Sale and cancellation movements.

Limitations:

- Checkout does not reserve stock at cart stage.
- No restock/return UI outside changing stock in product admin.
- No reorder points/supplier data.
- No stock movement reason entry for direct administrative restock in a dedicated workflow.
- No inventory reconciliation report.
- Inventory summary is an aggregate and not a detailed stock alert page.

## Prices and Discounts

**Status: PARTIAL**

Completed:

- Price and compare-at-price per variant.
- Database constraint that compare-at-price is not lower than price.

Missing:

- No promo code model or API.
- No scheduled discount.
- No sale/discount approval workflow.
- No tax/shipping configuration.
- Shipping and tax are hard-coded to zero in checkout.

## Banners and Homepage Content

**Status: MISSING**

- Homepage text and hero images are hard-coded in `frontend/src/App.tsx`.
- Dashboard advertisements are local arrays in React.
- No banner model, API or Django admin management.
- No scheduling, placement, targeting or A/B testing.

## Users and Roles

**Status: PARTIAL**

Completed:

- Django built-in groups and permissions.
- `is_staff`, `is_superuser`, active status.
- Django admin customer/role list.

Missing:

- No SPECOR-specific role model or staff audit model.
- Custom React dashboard treats any `is_staff` account as admin-capable, even if it lacks granular Django permissions.
- No role assignment screen outside Django admin.
- No MFA or session revocation workflow.

## Reports and Statistics

**Status: PARTIAL**

Completed:

- Counts for products, categories, orders and available stock.
- Latest order table.
- Low-stock count.

Missing:

- Revenue/sales reports.
- Time-series data.
- Conversion or customer acquisition reports.
- Export/CSV/PDF.
- Refund/cancellation and margin reports.
- Date-range filtering.

## Audit Logs

**Status: PARTIAL**

Completed:

- Django built-in `LogEntry` for admin changes.
- Login history model.
- Inventory movement records.

Missing:

- No dedicated auditable application event for customer cart/order/profile actions.
- No custom audit event for product, category or price changes in React/API.
- No audit UI/search beyond Django admin entries and separate login/inventory models.
- Bulk status updates do not create inventory or explicit audit records.

## Store Settings

**Status: MISSING**

No model or admin exists for currency, tax, shipping, store name, contact details, footer links, notification settings or homepage configuration.
