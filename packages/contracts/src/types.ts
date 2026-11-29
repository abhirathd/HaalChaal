import type { z } from "zod";
import type { endpoints } from "./endpoints";

export type Endpoints = typeof endpoints;
export type EndpointId = keyof Endpoints;
export type Endpoint<Id extends EndpointId> = Endpoints[Id];

type Simplify<T> = { [K in keyof T]: T[K] } & {};

type InputPart<E, Key extends "params" | "query" | "body"> =
  E extends Record<Key, infer S extends z.ZodType> ? Record<Key, z.input<S>> : unknown;

type OutputPart<E, Key extends "params" | "query" | "body"> =
  E extends Record<Key, infer S extends z.ZodType> ? Record<Key, z.output<S>> : unknown;

/** What a caller sends: only the parts this endpoint declares. */
export type RequestOf<Id extends EndpointId> = Simplify<
  InputPart<Endpoint<Id>, "params"> &
    InputPart<Endpoint<Id>, "query"> &
    InputPart<Endpoint<Id>, "body">
>;

/** What a handler receives after validation and defaults. */
export type ParsedRequestOf<Id extends EndpointId> = Simplify<
  OutputPart<Endpoint<Id>, "params"> &
    OutputPart<Endpoint<Id>, "query"> &
    OutputPart<Endpoint<Id>, "body">
>;

/** The JSON body of a successful response. */
export type ResponseOf<Id extends EndpointId> = z.output<Endpoint<Id>["response"]>;

/** Endpoints that need no input at all, so callers may omit the request argument. */
export type EndpointWithoutInput = {
  [Id in EndpointId]: keyof RequestOf<Id> extends never ? Id : never;
}[EndpointId];
