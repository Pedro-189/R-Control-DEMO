/**
 * Domain Exception Hierarchy
 * 
 * Custom exceptions for domain-specific errors. This provides type-safe
 * error handling and allows the presentation layer to map domain errors
 * to appropriate HTTP status codes.
 * 
 * Principles Applied:
 * - Fail Fast: Domain validates and throws immediately
 * - Type Safety: Different exception types for different scenarios
 * - Separation of Concerns: Domain errors don't leak HTTP concepts
 */

export abstract class DomainException extends Error {
    constructor(message: string) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
