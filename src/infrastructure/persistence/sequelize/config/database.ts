/**
 * Database Configuration (Infrastructure Layer)
 * 
 * Configures Sequelize connection and models.
 * This is framework-specific code isolated in the infrastructure layer.
 */

import { Sequelize } from 'sequelize-typescript';
import { TaskModel } from '../models/TaskModel';
import * as path from 'path';

export class DatabaseConfig {
    private static instance: Sequelize;

    static getInstance(): Sequelize {
        if (!DatabaseConfig.instance) {
            DatabaseConfig.instance = new Sequelize({
                dialect: 'postgres',
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '5432'),
                username: process.env.DB_USER || 'postgres',
                password: process.env.DB_PASSWORD || 'postgres',
                database: process.env.DB_NAME || 'saas_architecture_demo',
                models: [TaskModel],
                logging: process.env.NODE_ENV === 'development' ? console.log : false,
                pool: {
                    max: 10,
                    min: 0,
                    acquire: 30000,
                    idle: 10000,
                },
            });
        }
        return DatabaseConfig.instance;
    }

    static async connect(): Promise<void> {
        const sequelize = DatabaseConfig.getInstance();
        try {
            await sequelize.authenticate();
            console.log('✓ Database connection established successfully');

            // Sync models in development only
            if (process.env.NODE_ENV === 'development') {
                await sequelize.sync({ alter: true });
                console.log('✓ Database models synchronized');
            }
        } catch (error) {
            console.error('✗ Unable to connect to database:', error);
            throw error;
        }
    }

    static async disconnect(): Promise<void> {
        if (DatabaseConfig.instance) {
            await DatabaseConfig.instance.close();
            console.log('✓ Database connection closed');
        }
    }
}
