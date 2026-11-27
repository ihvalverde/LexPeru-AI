export class ApiError extends Error {
  constructor(status, message, code = 'REQUEST_ERROR', details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function asyncHandler(handler) {
  return function wrapped(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function parsePagination(query, defaults = {}) {
  const page = Math.max(1, Number.parseInt(query.page ?? defaults.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit ?? defaults.limit ?? '20', 10) || 20));
  return { page, limit, skip: (page - 1) * limit, take: limit };
}
