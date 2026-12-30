# SPECOR - Feature Matrix

Legend: **COMPLETE** = verified implementation and usable path; **PARTIAL** = some implementation but missing behavior or admin coverage; **MISSING** = no implementation found; **BROKEN** = implementation conflicts or cannot complete the described function.

| Area | Feature | State | Evidence and note |
|---|---|---|---|
| Storefront | Product listing | COMPLETE | `/api/catalog/products/` and React catalog rendering; 32 results verified. |
| Storefront | Category listing | COMPLETE | Category API and React category pages. |
| Storefront | Brand listing | COMPLETE | Brand read API exists; no prominent React brand experience. |
| Storefront | Product search | PARTIAL | Backend `search_fields`, frontend client filtering and category search. No dedicated search result API UX or query highlighting. |
| Storefront | Product detail | COMPLETE | Direct `/product/:slug`, modal and database-backed images/specifications. |
| Storefront | Multiple product images | COMPLETE | Product image model/API/admin and React galleries; 3 image records existed in verified data snapshot. |
| Storefront | Comparison | COMPLETE | Local two-product selection and comparison table/page. |
| Storefront | Dark/light theme | COMPLETE | `data-theme`, `localStorage` persistence and system fallback; frontend build succeeds. |
| Storefront | Localization | PARTIAL | Arabic/English UI exists, but several values are user-entered or fallback names and not fully localized. |
| Storefront | Static assistant | PARTIAL | React UI returns a fixed response and label states it is demo. |
| Storefront | Dashboard assistant | PARTIAL | Static suggestions/replies, no backend assistant route or provider. |
| Storefront | Announcements | PARTIAL | Rotating static frontend copy; no banner management. |
| Account | Registration | COMPLETE | DRF session registration, password validation and authenticated session. CSRF required. |
| Account | Login | COMPLETE | DRF email login and session establishment. |
| Account | Logout | COMPLETE | CSRF-protected logout clears Django session. |
| Account | Profile update | COMPLETE | First name, last name and phone API. Email remains read-only. |
| Account | Addresses | COMPLETE | Authenticated add/list/update/delete, default-address handling. |
| Account | Password reset | MISSING | No endpoint or UI. |
| Account | Email verification | MISSING | No verification workflow. |
| Account | MFA | MISSING | No MFA or recovery codes. |
| Account | Login throttling | MISSING | No DRF throttle or lockout middleware found. |
| Account | Session revocation | MISSING | No device/session management UI or endpoint. |
| Cart | Add item | COMPLETE | Authenticated, stock-checked, locked variant operation. |
| Cart | Update quantity | COMPLETE | Authenticated owner scoping and stock limit. |
| Cart | Remove item | COMPLETE | Authenticated owner scoping. |
| Cart | Empty cart | PARTIAL | Backend delete endpoint exists; frontend clearing is via item removal. |
| Cart | Persistent cart | COMPLETE | Active cart stored per user in database. |
| Cart | Stock reservation | MISSING | Cart checks availability but does not reserve stock. |
| Checkout | Cash-on-delivery | COMPLETE | Atomic order creation and stock decrement verified in existing tests. |
| Checkout | Online payment | MISSING | Only COD choice; no payment provider. |
| Checkout | Shipping cost/tax/discount | PARTIAL | Fields exist but checkout hard-codes shipping/tax/discount to zero. |
| Checkout | Idempotency | MISSING | No checkout idempotency key or duplicate-submit protection. |
| Checkout | Order confirmation | PARTIAL | Frontend toast and customer order API; no email/SMS confirmation. |
| Orders | Customer order history | COMPLETE | Authenticated order list for the logged-in user. |
| Orders | Customer order detail | PARTIAL | Order data exists in API but dashboard cards have no detail action. |
| Orders | Admin status workflow | COMPLETE | Django admin valid transitions and bulk actions. |
| Orders | Cancellation restock | COMPLETE | Django admin cancellation restocks and creates movements. |
| Orders | Refund/return management | MISSING | No refund workflow, payment connection or return API. |
| Orders | Invoice/export | MISSING | No invoice or export workflow. |
| Inventory | Variant stock | COMPLETE | Stock/reserved fields and database constraints. |
| Inventory | Stock adjustment | COMPLETE | Django admin creates inventory movements for stock changes. |
| Inventory | Inventory movement log | COMPLETE | Read-only Django admin log. |
| Inventory | Sale decrement | COMPLETE | Checkout creates negative sale movements. |
| Inventory | Cancellation restock | COMPLETE | Django admin creates positive return movements. |
| Inventory | Dedicated restock workflow | MISSING | Stock is changed through variant fields. |
| Inventory | Low-stock alerts | PARTIAL | Summary count exists, but no notification workflow. |
| Catalog admin | Product CRUD | COMPLETE | Django admin CRUD and inline variants/images. |
| Catalog admin | Category CRUD | COMPLETE | Django admin CRUD/list editable flags. |
| Catalog admin | Brand CRUD | COMPLETE | Django admin CRUD. |
| Catalog admin | Custom React catalog CRUD | MISSING | React dashboard only links to Django admin. |
| Reviews | Review storage | COMPLETE | Database model and constraints. |
| Reviews | Review creation API | MISSING | No customer review endpoint. |
| Reviews | Review moderation | COMPLETE | Django admin approve/reject actions. |
| Reviews | Approved rating calculation | COMPLETE | Catalog annotates approved reviews. |
| Payments | Payment model/admin | PARTIAL | Model and read-only admin exist; no lifecycle integration. |
| Payments | Payment provider | MISSING | Environment placeholders only. |
| Admin | Custom summary | COMPLETE | Staff-only counts and latest orders. |
| Admin | Statistics | PARTIAL | Basic counts only, no report ranges or revenue analysis. |
| Admin | User/role management | PARTIAL | Django built-in user/group permission administration. |
| Admin | Store settings | MISSING | No settings model or UI. |
| Admin | Homepage banner management | MISSING | No model/API/admin. |
| Admin | Promo/discount management | MISSING | No model/API/admin. |
| Admin | General audit log | PARTIAL | Django LogEntry plus login and inventory logs. |
| Security | CSRF protection | COMPLETE | Session-changing endpoints use CSRF middleware/decorators. |
| Security | Access control | COMPLETE at existing endpoints | Cart, orders, addresses, profile and summary are properly scoped/guarded. |
| Security | SQL injection protection | COMPLETE | No raw SQL in application path; ORM used. |
| Security | XSS protection | PARTIAL | React escapes normal values; static `dangerouslySetInnerHTML` is limited to constants, but should remain reviewed. |
| Security | Production settings | BROKEN | WSGI defaults to development, and secure cookie/HTTPS/HSTS settings are not enabled. |
| Security | File upload | PARTIAL | Extension/size validators exist; no malware scan or hardened media pipeline. |
| Deployment | Docker/Compose | MISSING | No container assets. |
| Deployment | CI/CD | MISSING | No workflow configuration found. |
| Deployment | One-command local startup | COMPLETE | Local PowerShell launcher starts backend and frontend. |
| Testing | Backend tests | PARTIAL | Test modules exist; pytest observed zero collected tests. |
| Testing | Frontend tests | MISSING | No test framework or test files found. |
| Testing | Production build | COMPLETE | `npm run build` succeeded. |
