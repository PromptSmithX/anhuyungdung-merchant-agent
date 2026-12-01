import type { ApiError } from './dto';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
};

export function jsonOk(body: unknown, status = 200, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(NO_STORE_HEADERS);
  if (extraHeaders) {
    new Headers(extraHeaders).forEach((value, key) => headers.set(key, value));
  }
  return Response.json(body, { status, headers });
}

export function jsonError(
  status: number,
  errorCode: string,
  message: string,
  retryable: boolean,
  requestId: string,
  extraHeaders?: HeadersInit,
): Response {
  const payload: ApiError = {
    errorCode,
    message,
    retryable,
    requestId,
  };
  return jsonOk(payload, status, extraHeaders);
}

export function withNoStore(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export class ApiHttpError extends Error {
  constructor(
    readonly httpStatus: number,
    readonly errorCode: string,
    message: string,
    readonly retryable = false,
  ) {
    super(message);
  }
}
