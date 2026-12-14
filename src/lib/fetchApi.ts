export type ApiResult =
  | { ok: true; response: Response }
  /** `status` is 0 when the server could not be reached. */
  | { ok: false; message: string; status: number };

const UNREACHABLE = "Couldn't reach the server. Check your connection and try again.";

/**
 * `fetch` for our own API. A network failure or an error response becomes `{ ok: false, message }`
 * (the API's own message when there is one), so callers never need a try/catch to stay usable.
 */
export async function fetchApi(
  input: string,
  init: RequestInit | undefined,
  fallbackMessage: string,
): Promise<ApiResult> {
  const response = await fetch(input, init).catch(() => null);
  if (!response) return { ok: false, message: UNREACHABLE, status: 0 };
  if (response.ok) return { ok: true, response };

  const body = await response.json().catch(() => null);
  return { ok: false, message: body?.error?.message ?? fallbackMessage, status: response.status };
}
