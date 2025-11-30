/**
 * Express Application Setup
 * 
 * Configures Express middleware, routes, and error handling.
 */

import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import taskRoutes from './routes/task.routes';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(): Application {
    const app = express();

    // Security middleware
    app.use(helmet());

    // CORS configuration
    app.use(cors({
        origin: process.env.CORS_ORIGIN || '*',
        credentials: true,
    }));

    // Body parsing middleware
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Request logging (in production, use proper logger like Winston)
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.path}`);
        next();
    });

    // Health check endpoint
    app.get('/health', (req, res) => {
        res.json({ status: 'healthy', timestamp: new Date().toISOString() });
    });

    // API routes
    app.use('/api/tasks', taskRoutes);

    // 404 handler
    app.use((req, res) => {
        res.status(404).json({
            success: false,
            error: {
                message: 'Endpoint not found',
                code: 'NOT_FOUND',
            },
        });
    });

    // Centralized error handling (must be last)
    app.use(errorHandler);

    return app;
}
