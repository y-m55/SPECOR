# SPECOR - Known Limitations

1. Docker and Compose could not be executed locally because Docker is not installed.
2. Full database tests could not run because the local PostgreSQL role cannot create test databases.
3. A real payment, shipping or SMTP provider is not configured.
4. MFA setup backend is implemented, but the React MFA enrollment/disable screen is not complete.
5. Review API is implemented, but the storefront review submission/display UI is not complete.
6. Product image API exists, but the React product editor does not yet upload and reorder all images.
7. Return/refund records and UI are not implemented.
8. Excel/PDF files are generated server-side; Arabic PDF glyphs require an available Unicode font in the runtime.
9. SEO metadata and sitemap are not complete.
10. Playwright and frontend component tests are not configured in this local environment.
11. Bulk Excel/PDF export UI is not added to every report page.
12. Audit log records backend CRUD actions in key areas but does not yet cover every cart/profile/customer action.
