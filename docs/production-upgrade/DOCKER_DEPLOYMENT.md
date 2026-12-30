# SPECOR Docker and Deployment

The maintained Windows/Docker Desktop instructions, development workflow,
health checks, persistence guidance and Docker Hub preparation are in
[`docs/DOCKER_GUIDE.md`](../DOCKER_GUIDE.md).

Production Compose expects a TLS-terminating reverse proxy on the same host.
It binds its HTTP listener to loopback and does not provide TLS certificates.
Never use `docker compose down -v` on an environment with data to preserve.
