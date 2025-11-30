/**
 * Task Routes
 * 
 * Express route definitions for task operations.
 * Dependencies are resolved from the DI container.
 */

import { Router } from 'express';
import { Container } from '../../../infrastructure/di/container';
import { validateRequest } from '../middlewares/validateRequest';

const router = Router();

// Get controller instance from DI container
const taskController = Container.getTaskController();

/**
 * POST /api/tasks
 * Create a new task
 */
router.post(
    '/',
    validateRequest(['title']), // Middleware: validate required fields
    taskController.createTask     // Controller method
);

/**
 * Additional routes would be defined here:
 * 
 * router.get('/:id', taskController.getTaskById);
 * router.get('/', taskController.listTasks);
 * router.put('/:id', validateRequest(['title']), taskController.updateTask);
 * router.delete('/:id', taskController.deleteTask);
 * router.post('/:id/complete', taskController.completeTask);
 * router.post('/:id/start', taskController.startTask);
 * router.post('/:id/cancel', taskController.cancelTask);
 */

export default router;
