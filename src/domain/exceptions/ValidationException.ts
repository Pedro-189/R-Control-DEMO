/**
 * ValidationException - Domain Validation Error
 * 
 * Thrown when business rules are violated during entity creation or modification.
 * Different from input validation (which happens in presentation layer).
 * This is BUSINESS validation.
 */

import { DomainException } from './DomainException';

export class ValidationException extends DomainException {
    public readonly field?: string;
    public readonly validationErrors: Record<string, string[]>;

    constructor(message: string, field?: string, validationErrors?: Record<string, string[]>) {
        super(message);
        this.field = field;
        this.validationErrors = validationErrors || {};
    }

    static fromFieldError(field: string, message: string): ValidationException {
        return new ValidationException(
            `Validation failed for field: ${field}`,
            field,
            { [field]: [message] }
        );
    }

    static fromMultipleErrors(errors: Record<string, string[]>): ValidationException {
        const message = Object.entries(errors)
            .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
            .join('; ');
        return new ValidationException(`Validation failed: ${message}`, undefined, errors);
    }
}
