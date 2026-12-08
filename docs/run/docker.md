---
title: Run Optics in Docker
nav: Docker
summary: Build the REST and MCP server images, or use a local wheel while you develop.
level: Intermediate
time: 15 min
---

The framework repository includes Docker images for the REST API and MCP server. You need Docker with the Compose plugin. Run these commands from the root of an [optics-framework checkout](https://github.com/mozarkai/optics-framework).

## Start the REST API

Build and start the published-package image, then check its health endpoint:

```bash
docker compose -f Docker/docker-compose.yml up --build -d app
curl --fail http://localhost:8000/health
```

The `app` service publishes port 8000 on `127.0.0.1`. Open `http://localhost:8000/docs` for the API. See [Run through HTTP](/docs/reference/http-api) for session creation and authentication.

## Start the MCP server

```bash
docker compose -f Docker/docker-compose.yml up --build -d mcp
```

Connect your client to `http://localhost:8090/mcp` with HTTP transport. The compose file publishes that port on `127.0.0.1`. See [Run the MCP server in Docker](/docs/reference/mcp#run-the-server-in-docker) for client settings and credential mounts.

The production images install the release selected by their `OPTICS_FRAMEWORK_VERSION` build argument. To select a release yourself, build from the repository root, replacing `1.11.7` with the version you need:

```bash
docker build -f Docker/prod/Dockerfile --build-arg OPTICS_FRAMEWORK_VERSION=1.11.7 -t optics-api .
```

`VISION_BACKEND` selects `easyocr` (the default), `google-vision` or `pytesseract`. Keep credentials in your deployment's environment or mounted secret files. The [deployment guide](https://github.com/mozarkai/optics-framework/blob/main/Docker/deployment.md) lists the image options.

## Test a local wheel

The `dev` and `mcp-dev` services install a wheel from `dist/`. Build the wheel first, then pass its file name:

```bash
poetry build
docker compose -f Docker/docker-compose.yml build --build-arg WHL_FILE="<filename-from-dist>" dev
docker compose -f Docker/docker-compose.yml up -d dev
```

The REST `dev` service listens on host port 8001. For MCP, replace `dev` with `mcp-dev` in both commands and connect to port 8091. Rebuild the wheel and image when you change the framework. For an interactive source-code environment, use the [dev container](/docs/contribute/setup#use-a-dev-container).

## Connect to Appium and stop the services

Connect Appium-based sessions to a reachable Appium server. Inside a container, `localhost` names the container itself. On Docker Desktop, an Appium server running on your computer is usually reachable at `http://host.docker.internal:4723`; include its configured base path. On Linux, configure a host-gateway mapping or use a network address the container can reach.

Stop the compose project's services when you finish:

```bash
docker compose -f Docker/docker-compose.yml down
```

The [compose file](https://github.com/mozarkai/optics-framework/blob/main/Docker/docker-compose.yml) defines all four services and their ports. For a suite running directly in a CI job, see [Run tests in CI](/docs/run/ci).
