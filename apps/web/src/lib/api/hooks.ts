import type { EndpointId, RequestOf, ResponseOf } from "@haalchaal/contracts";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { apiRequest, type ApiRequestError } from "./client";

/** Query key for an endpoint call. Invalidate with `[id]` to refresh every call of it. */
export const apiKey = <Id extends EndpointId>(id: Id, request?: RequestOf<Id>) =>
  request === undefined ? ([id] as const) : ([id, request] as const);

type QueryOptions<Id extends EndpointId> = Omit<
  UseQueryOptions<ResponseOf<Id>, ApiRequestError>,
  "queryKey" | "queryFn"
>;

/** Reads from a GET endpoint. Example: useApiQuery("today.get", { params: { parentId } }) */
export function useApiQuery<Id extends EndpointId>(
  id: Id,
  request: RequestOf<Id>,
  options?: QueryOptions<Id>,
) {
  return useQuery<ResponseOf<Id>, ApiRequestError>({
    queryKey: apiKey(id, request),
    queryFn: () =>
      (apiRequest as (id: Id, request: RequestOf<Id>) => Promise<ResponseOf<Id>>)(id, request),
    ...options,
  });
}

type MutationOptions<Id extends EndpointId> = Omit<
  UseMutationOptions<ResponseOf<Id>, ApiRequestError, RequestOf<Id>>,
  "mutationFn"
> & {
  /** Endpoints whose cached data this change makes stale. */
  invalidates?: EndpointId[];
};

/** Writes through a POST/PATCH/PUT/DELETE endpoint and refreshes what it touched. */
export function useApiMutation<Id extends EndpointId>(
  id: Id,
  { invalidates = [], onSuccess, ...options }: MutationOptions<Id> = {},
) {
  const queryClient = useQueryClient();
  return useMutation<ResponseOf<Id>, ApiRequestError, RequestOf<Id>>({
    mutationFn: (request) =>
      (apiRequest as (id: Id, request: RequestOf<Id>) => Promise<ResponseOf<Id>>)(id, request),
    onSuccess: async (...args) => {
      await Promise.all(
        invalidates.map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      );
      await onSuccess?.(...args);
    },
    ...options,
  });
}
