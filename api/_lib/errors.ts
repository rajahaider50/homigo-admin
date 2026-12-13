// Small typed error helper shared by the Phase 4 API routes.
export class AppError extends Error {
  status: number;
  code: string;
  details?: Record<string, unknown>;

  constructor(code: string, message: string, status = 400, details?: Record<string, unknown>) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function appError(code: string, message: string, status = 400, details?: Record<string, unknown>) {
  return new AppError(code, message, status, details);
}
