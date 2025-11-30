/**
 * Error Handler Middleware
 * 
 * Centralized error handling that maps domain exceptions to HTTP responses.
 * This demonstrates how domain concerns are translated to HTTP concerns
 * at the presentation layer boundary.
 * 
 * Principles Applied:
 * - Separation of Concerns: Domain doesn't know about HTTP status codes
 * - Single Responsibility: Only handles error translation
 * - DRY: Centralized error handling logic
 */

import { Request, Response, NextFunction } from 'express';
import { ValidationException } from '../../../domain/exceptions/ValidationException';
import { NotFoundException } from '../../../domain/exceptions/NotFoundException';
import { DomainException } from '../../../domain/exceptions/DomainException';
import { ApiResponseBuilder } from '../responses/ApiResponse';

export function errorHandler(
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    // Log error for monitoring (in production, use proper logging service)
    console.error('Error:', error);

    // Map domain exceptions to HTTP status codes
    if (error instanceof ValidationException) {
        res.status(400).json(
            ApiResponseBuilder.error(
                error.message,
                'VALIDATION_ERROR',
                error.validationErrors
            )
        );
        return;
    }

    if (error instanceof NotFoundException) {
        res.status(404).json(
            ApiResponseBuilder.error(
                error.message,
                'NOT_FOUND',
                {
                    entityName: error.entityName,
                    entityId: error.entityId,
                }
            )
        );
        return;
    }

    if (error instanceof DomainException) {
        res.status(400).json(
            ApiResponseBuilder.error(error.message, 'DOMAIN_ERROR')
        );
        return;
    }

    // Generic server error for unexpected exceptions
    res.status(500).json(
        ApiResponseBuilder.error(
            'An unexpected error occurred',
            'INTERNAL_SERVER_ERROR',
            process.env.NODE_ENV === 'development' ? { stack: error.stack } : undefined
        )
    );
}
