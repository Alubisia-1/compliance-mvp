export type ComplianceErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'COMPANY_NOT_FOUND'
  | 'COMPANIES_HOUSE_ERROR'
  | 'AI_GENERATION_ERROR'
  | 'DOCUMENT_GENERATION_ERROR'
  | 'EMAIL_SEND_ERROR'
  | 'DATABASE_ERROR'
  | 'INTERNAL_ERROR';

export class ComplianceError extends Error {
  constructor(
    message: string,
    public code: ComplianceErrorCode,
    public statusCode: number = 500,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ComplianceError';
  }

  static unauthorized(message: string = 'Unauthorized'): ComplianceError {
    return new ComplianceError(message, 'UNAUTHORIZED', 401);
  }

  static forbidden(message: string = 'Forbidden'): ComplianceError {
    return new ComplianceError(message, 'FORBIDDEN', 403);
  }

  static notFound(resource: string): ComplianceError {
    return new ComplianceError(`${resource} not found`, 'NOT_FOUND', 404);
  }

  static validation(message: string, details?: Record<string, unknown>): ComplianceError {
    return new ComplianceError(message, 'VALIDATION_ERROR', 400, details);
  }

  static companyNotFound(companyNumber: string): ComplianceError {
    return new ComplianceError(
      `Company ${companyNumber} not found on Companies House`,
      'COMPANY_NOT_FOUND',
      404
    );
  }

  static companiesHouseError(message: string): ComplianceError {
    return new ComplianceError(message, 'COMPANIES_HOUSE_ERROR', 502);
  }

  static aiGenerationError(message: string): ComplianceError {
    return new ComplianceError(message, 'AI_GENERATION_ERROR', 500);
  }

  static documentGenerationError(message: string): ComplianceError {
    return new ComplianceError(message, 'DOCUMENT_GENERATION_ERROR', 500);
  }

  static emailSendError(message: string): ComplianceError {
    return new ComplianceError(message, 'EMAIL_SEND_ERROR', 500);
  }

  static databaseError(message: string): ComplianceError {
    return new ComplianceError(message, 'DATABASE_ERROR', 500);
  }

  static internal(message: string = 'Internal server error'): ComplianceError {
    return new ComplianceError(message, 'INTERNAL_ERROR', 500);
  }

  toJSON() {
    return {
      error: {
        message: this.message,
        code: this.code,
        ...(this.details && { details: this.details }),
      },
    };
  }
}

export function isComplianceError(error: unknown): error is ComplianceError {
  return error instanceof ComplianceError;
}

export function handleError(error: unknown): ComplianceError {
  if (isComplianceError(error)) {
    return error;
  }

  if (error instanceof Error) {
    return ComplianceError.internal(error.message);
  }

  return ComplianceError.internal('An unexpected error occurred');
}
