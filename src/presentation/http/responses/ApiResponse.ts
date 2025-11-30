/**
 * ApiResponse - Standardized API Response Format
 * 
 * Provides consistent response structure across all endpoints.
 * This improves client-side error handling and response parsing.
 */

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        code?: string;
        details?: any;
    };
    metadata?: {
        timestamp: string;
        requestId?: string;
    };
}

export class ApiResponseBuilder {
    static success<T>(data: T): ApiResponse<T> {
        return {
            success: true,
            data,
            metadata: {
                timestamp: new Date().toISOString(),
            },
        };
    }

    static error(message: string, code?: string, details?: any): ApiResponse {
        return {
            success: false,
            error: {
                message,
                code,
                details,
            },
            metadata: {
                timestamp: new Date().toISOString(),
            },
        };
    }
}
