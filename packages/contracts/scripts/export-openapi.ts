/**
 * Writes docs/api/openapi.json from the endpoint registry.
 * Lanes that do not use TypeScript (for example a Python voice layer) read this file.
 *
 * Run: pnpm contracts:openapi
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import { ApiError, endpoints } from "../src/index";

type JsonSchema = Record<string, unknown>;

const toSchema = (schema: z.ZodType, io: "input" | "output"): JsonSchema =>
  z.toJSONSchema(schema, { io, unrepresentable: "any" }) as JsonSchema;

const toOpenApiPath = (path: string) => `/api${path.replace(/:(\w+)/g, "{$1}")}`;

function parameters(schema: z.ZodObject | undefined, location: "path" | "query") {
  if (!schema) return [];
  return Object.entries(schema.shape).map(([name, field]) => ({
    name,
    in: location,
    required: location === "path" || !(field as z.ZodType).safeParse(undefined).success,
    schema: toSchema(field as z.ZodType, "input"),
  }));
}

/** The registry has no protection field, so the sign-in routes are named here. */
const ANONYMOUS_ENDPOINTS = new Set(["auth.signUp", "auth.signIn"]);
const BEARER_ENDPOINTS = new Set(["auth.me"]);

const securityFor = (id: string) => {
  if (ANONYMOUS_ENDPOINTS.has(id)) return { security: [] };
  if (BEARER_ENDPOINTS.has(id)) return { security: [{ bearerAuth: [] }] };
  return {};
};

const paths: Record<string, Record<string, unknown>> = {};

for (const [id, endpoint] of Object.entries(endpoints)) {
  const path = toOpenApiPath(endpoint.path);
  const params = "params" in endpoint ? endpoint.params : undefined;
  const query = "query" in endpoint ? endpoint.query : undefined;
  const body = "body" in endpoint ? endpoint.body : undefined;

  paths[path] ??= {};
  paths[path][endpoint.method.toLowerCase()] = {
    operationId: id,
    summary: endpoint.summary,
    tags: [endpoint.owner],
    "x-requested-by": endpoint.requestedBy,
    ...securityFor(id),
    parameters: [...parameters(params, "path"), ...parameters(query, "query")],
    ...(body && {
      requestBody: {
        required: true,
        content: { "application/json": { schema: toSchema(body, "input") } },
      },
    }),
    responses: {
      "200": {
        description: "Success",
        content: { "application/json": { schema: toSchema(endpoint.response, "output") } },
      },
      default: {
        description: "Error",
        content: { "application/json": { schema: toSchema(ApiError, "output") } },
      },
    },
  };
}

const document = {
  openapi: "3.1.0",
  info: {
    title: "HaalChaal API",
    version: "0.1.0",
    description: "Generated from packages/contracts. Do not edit by hand.",
  },
  servers: [{ url: "http://localhost:8787" }],
  paths,
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer" } },
  },
};

const outFile = resolve(import.meta.dirname, "../../../docs/api/openapi.json");
writeFileSync(outFile, `${JSON.stringify(document, null, 2)}\n`);
console.info(`Wrote ${Object.keys(endpoints).length} endpoints to ${outFile}`);
