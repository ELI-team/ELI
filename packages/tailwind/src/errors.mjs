export class IntegrationError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

export function ensure(condition, code, message, details) {
  if (!condition) throw new IntegrationError(code, message, details);
}

export function review(message, details) {
  throw new IntegrationError('NEEDS_REVIEW', message, details);
}
