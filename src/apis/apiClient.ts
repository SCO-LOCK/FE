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

async function request<T>(path: string, options?: RequestInit) {
  const response = await fetch(`/api${path}`, options);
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
