export class ApiError extends Error {
    public status: number;
    public errors?: Record<string, string[]>;
    public retryAfter?: number;

    constructor(
        message: string,
        status: number,
        errors?: Record<string, string[]>,
        retryAfter?: number,
    ) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
        this.retryAfter = retryAfter;
    }
}

function getCookie(name: string): string | null {
    const match = document.cookie.match(
        new RegExp(
            `(?:^|; )${name.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}=([^;]*)`,
        ),
    );
    return match ? decodeURIComponent(match[1]) : null;
}

export async function ensureCsrfCookie(): Promise<void> {
    if (!getCookie('XSRF-TOKEN')) {
        await fetch('/sanctum/csrf-cookie', {
            method: 'GET',
            credentials: 'include',
            headers: {
                Accept: 'application/json',
            },
        });
    }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
    body?: unknown;
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {},
): Promise<T> {
    const method = (options.method ?? 'GET').toUpperCase();
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);

    if (isMutating) {
        await ensureCsrfCookie();
    }

    const xsrfToken = getCookie('XSRF-TOKEN');

    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(options.body !== undefined
            ? { 'Content-Type': 'application/json' }
            : {}),
        ...(xsrfToken ? { 'X-XSRF-TOKEN': xsrfToken } : {}),
        ...(options.headers as Record<string, string> | undefined),
    };

    const response = await fetch(endpoint, {
        ...options,
        method,
        credentials: 'include',
        headers,
        body:
            options.body !== undefined
                ? JSON.stringify(options.body)
                : undefined,
    });

    const contentType = response.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
        const message =
            data?.message ??
            (response.status === 419
                ? 'Sesi kedaluwarsa, silakan muat ulang halaman.'
                : 'Terjadi kesalahan pada server.');
        const headerRetryAfter = response.headers.get('Retry-After');
        const retryAfter =
            typeof data?.retry_after === 'number'
                ? data.retry_after
                : headerRetryAfter && Number.isFinite(Number(headerRetryAfter))
                  ? Number(headerRetryAfter)
                  : undefined;
        throw new ApiError(message, response.status, data?.errors, retryAfter);
    }

    return data as T;
}
