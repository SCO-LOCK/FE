interface ApiErrorDetail {
  field: string;
  reason: string;
}

interface ApiErrorBody {
  code?: string;
  message?: string;
  traceId?: string;
  error?: {
    details?: ApiErrorDetail[];
  } | null;
}

interface ApiResponse<T> extends ApiErrorBody {
  data: T | null;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | undefined;
  readonly traceId: string | undefined;
  readonly details: ApiErrorDetail[] | undefined;

  constructor(status: number, body: ApiErrorBody | null) {
    super(body?.message || `서버 요청에 실패했어요. (HTTP ${status})`);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code;
    this.traceId = body?.traceId;
    this.details = body?.error?.details;
  }
}

let guestSession: Promise<void> | null = null;

async function createGuestSession() {
  const response = await fetch('/api/guest', { method: 'POST' });

  if (!response.ok) {
    const body: ApiErrorBody | null = await response.json().catch(() => null);
    throw new ApiError(response.status, body);
  }
}

function startGuestSession() {
  if (!guestSession) {
    guestSession = createGuestSession().finally(() => {
      guestSession = null;
    });
  }

  return guestSession;
}

async function request<T>(path: string, options?: RequestInit, isRetry = false) {
  const response = await fetch(`/api${path}`, options);

  if (response.status === 401 && !isRetry) {
    await startGuestSession();
    return request<T>(path, options, true);
  }

  const body: ApiResponse<T> | null = await response.json().catch(() => null);
  options?.signal?.throwIfAborted();

  if (!response.ok) {
    throw new ApiError(response.status, body);
  }

  return body;
}

export async function fetchData<T>(path: string, options?: RequestInit): Promise<T> {
  const body = await request<T>(path, options);

  if (body?.data == null) {
    throw new Error('서버 응답에 데이터가 없어요.');
  }

  return body.data;
}

export async function sendRequest(path: string, options?: RequestInit): Promise<void> {
  await request(path, options);
}
