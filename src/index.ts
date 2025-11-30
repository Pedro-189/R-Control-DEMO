/**
 * Application Entry Point
 * 
 * Starts the HTTP server and initializes database connection.
 */

import { createApp } from './presentation/app';
import { DatabaseConfig } from './infrastructure/persistence/sequelize/config/database';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

async function bootstrap() {
    try {
        // Initialize database connection
        await DatabaseConfig.connect();

        // Create Express app
        const app = createApp();

        // Start server
        app.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║   SaaS Architecture Reference - Clean Architecture    ║
║                                                        ║
║   Server running on: http://localhost:${PORT}          ║
║   Environment: ${process.env.NODE_ENV || 'development'}                       ║
║                                                        ║
║   API Endpoints:                                       ║
║   - POST /api/tasks           Create new task          ║
║   - GET  /health              Health check             ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
      `);
        });

        // Graceful shutdown
        process.on('SIGTERM', async () => {
            console.log('SIGTERM received, shutting down gracefully...');
            await DatabaseConfig.disconnect();
            process.exit(0);
        });

        process.on('SIGINT', async () => {
            console.log('SIGINT received, shutting down gracefully...');
            await DatabaseConfig.disconnect();
            process.exit(0);
        });

    } catch (error) {
        console.error('Failed to start application:', error);
        process.exit(1);
    }
}

bootstrap();
