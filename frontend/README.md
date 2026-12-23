# Frontend

React + TypeScript + Tailwind CSS storefront. During local development, requests under
`/api` are proxied to Django at `http://127.0.0.1:8000`; the storefront reads products
from the PostgreSQL-backed catalog API and keeps preview data available if the API is offline.

- `src/app/`: application entry point and global providers.
- `src/features/`: feature-owned pages, API hooks, and components for authentication,
  catalog, comparison, assistant, cart, checkout, orders, and administration.
- `src/components/ui/`: reusable design-system components.
- `src/i18n/`: Arabic/English messages, locale selection, and RTL/LTR direction.
- `src/services/`: typed REST API client and request configuration.
- `src/routes/` and `src/layouts/`: route definitions and shared page layouts.
- `src/lib/`, `src/hooks/`, and `src/types/`: shared helpers, hooks, and TypeScript types.
- `src/styles/` and `src/assets/`: global styles and local assets.

Keep prices and stock authoritative on the backend. The browser may display recommendations
and comparison data, but checkout must revalidate price and availability through the API.
