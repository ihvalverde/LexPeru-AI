const BASE = import.meta.env.VITE_API_URL || '/api';

class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let refreshPromise = null;

async function tryRefresh() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE}/auth/refresh`, { method: 'POST', credentials: 'include' })
      .then((response) => response.ok)
      .catch(() => false);
    refreshPromise.finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function request(path, { method = 'GET', body, headers = {}, retry = true, signal } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    signal,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const canRefresh =
    response.status === 401 &&
    retry &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh') &&
    !path.startsWith('/auth/logout');

  if (canRefresh) {
    const refreshed = await tryRefresh();
    if (refreshed) return request(path, { method, body, headers, retry: false, signal });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('lexperu:session-expired'));
    }
  }

  if (response.status === 204) return null;

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    throw new ApiError(
      data?.message || 'No se pudo completar la solicitud.',
      response.status,
      data?.code || 'REQUEST_ERROR',
      data?.details,
    );
  }

  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};

export async function downloadDocumentPdf(documentId, filename = 'documento') {
  let response = await fetch(`${BASE}/documents/${documentId}/pdf`, { credentials: 'include' });
  if (response.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      response = await fetch(`${BASE}/documents/${documentId}/pdf`, { credentials: 'include' });
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('lexperu:session-expired'));
    }
  }
  if (!response.ok) {
    let message = 'No se pudo descargar el PDF.';
    try {
      const data = await response.json();
      message = data?.message || message;
    } catch (error) {
      /* ignore */
    }
    throw new ApiError(message, response.status, 'PDF_ERROR');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = String(filename).replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'documento';
  link.href = url;
  link.download = `${safeName}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
