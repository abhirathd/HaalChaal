# 0001: Contract-first API with shared Zod schemas

- Status: accepted
- Date: 2026-11-29

## Context

Three people build three parts at once: the dashboard, the API and the voice layer, mostly with
AI coding agents. Without a shared, checked definition of each endpoint, the frontend and backend
drift, and the drift shows up during the demo.

## Decision

All endpoints are declared in `packages/contracts` as Zod schemas in one registry. The web app
uses a typed client generated from it and MSW mocks that TypeScript forces to cover every
endpoint. The API mounts routes from the same registry and validates input and output against it.
An OpenAPI file is exported for any non-TypeScript lane.

We wrote a small registry (about 100 lines) instead of adopting ts-rest or oRPC so that the
behaviour is easy for every agent to read, and so that "which endpoints are built" can drive the
mock-or-live switch in the web app.

## Consequences

- The web lane never waits for the backend.
- Breaking changes are visible in one file and in review.
- The API must keep schemas JSON-native (no transforms), which is a small constraint.
