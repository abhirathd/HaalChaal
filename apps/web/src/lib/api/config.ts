import { z } from "zod";

const ApiEnv = z.object({
  VITE_API_MODE: z.enum(["auto", "mock", "live"]).default("auto"),
  VITE_API_BASE_URL: z.url().default("http://localhost:8787/api"),
});

const env = ApiEnv.parse(import.meta.env);

export type ApiMode = z.infer<typeof ApiEnv>["VITE_API_MODE"];

export const apiConfig = {
  /** auto: real API for built endpoints, mocks for the rest. mock: mocks only. live: no mocks. */
  mode: env.VITE_API_MODE,
  baseUrl: env.VITE_API_BASE_URL.replace(/\/$/, ""),
} as const;
