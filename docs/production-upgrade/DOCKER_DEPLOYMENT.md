# SPECOR Docker and Deployment

## Available Assets

- `Dockerfile.backend`
- `Dockerfile.frontend`
- `docker-compose.yml`
- `docker/nginx.conf`
- `.github/workflows/ci.yml`

## Services

- PostgreSQL 16 with persistent volume.
- Django/Gunicorn backend with persistent media volume.
- nginx frontend with `/api`, `/admin` and `/media` proxying.

## Required Environment Variables

- `DJANGO_SECRET_KEY`
- `DJANGO_ALLOWED_HOSTS`
- `DATABASE_URL`
- `FRONTEND_ORIGIN`
- `POSTGRES_PASSWORD`
- `DJANGO_SECURE_SSL_REDIRECT`
- `DJANGO_SESSION_COOKIE_SECURE`
- `DJANGO_CSRF_COOKIE_SECURE`
- `EMAIL_BACKEND`
- `DEFAULT_FROM_EMAIL`

No secret should be committed to Git or a Docker image.

## Local Start

```powershell
docker compose up --build
```

## Verification Status

Docker is not installed in the current execution environment, so image build and Compose startup were not executed.
