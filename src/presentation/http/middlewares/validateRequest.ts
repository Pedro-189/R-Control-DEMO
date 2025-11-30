/**
 * Request Validation Middleware
 * 
 * Validates incoming request body structure.
 * Works in conjunction with application-layer validators.
 */

import { Request, Response, NextFunction } from 'express';
import { ApiResponseBuilder } from '../responses/ApiResponse';

export function validateRequest(requiredFields: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const missingFields: string[] = [];

        for (const field of requiredFields) {
            if (req.body[field] === undefined) {
                missingFields.push(field);
            }
        }

        if (missingFields.length > 0) {
            res.status(400).json(
                ApiResponseBuilder.error(
                    'Missing required fields',
                    'VALIDATION_ERROR',
                    { missingFields }
                )
            );
            return;
        }

        next();
    };
}
