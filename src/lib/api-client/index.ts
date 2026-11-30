import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { customFetch, type BodyType, type ErrorType } from "./custom-fetch";
import type { LeadResponse } from "./generated/api.schemas";

export * from "./generated/api";
export * from "./generated/api.schemas";
export { setBaseUrl, setAuthTokenGetter } from "./custom-fetch";
export type { AuthTokenGetter } from "./custom-fetch";

export interface OemInput {
  name: string;
  email: string;
  phone: string;
  company: string;
  product: string;
  material?: string | null;
  quantity?: string | null;
  industry?: string | null;
  nda_required?: string | null;
  requirements?: string | null;
}

export const submitOem = async (
  oemInput: BodyType<OemInput>,
  options?: RequestInit,
): Promise<LeadResponse> => {
  return customFetch<LeadResponse>("/api/leads/oem", {
    ...options,
    method: "POST",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: JSON.stringify(oemInput),
  });
};

export function useSubmitOem<TError = ErrorType<unknown>, TContext = unknown>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof submitOem>>,
    TError,
    { data: BodyType<OemInput> },
    TContext
  >;
}) {
  return useMutation({
    mutationKey: ["submitOem"],
    mutationFn: ({ data }: { data: BodyType<OemInput> }) => submitOem(data),
    ...options?.mutation,
  });
}
