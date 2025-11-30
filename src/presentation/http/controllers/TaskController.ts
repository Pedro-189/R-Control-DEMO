/**
 * TaskController - HTTP Controller (Presentation Layer)
 * 
 * The controller is responsible for:
 * - Receiving HTTP requests
 * - Delegating to use cases
 * - Returning HTTP responses
 * 
 * It does NOT contain business logic - that's in the use cases and entities.
 * 
 * Principles Applied:
 * - Dependency Injection: Use case is injected
 * - Single Responsibility: Only handles HTTP concerns
 * - Thin Controllers: Business logic delegated to use cases
 */

import { Request, Response, NextFunction } from 'express';
import { CreateTaskUseCase } from '../../../application/use-cases/CreateTaskUseCase';
import { CreateTaskDTO } from '../../../application/dtos/CreateTaskDTO';
import { ApiResponseBuilder } from '../responses/ApiResponse';

export class TaskController {
    /**
     * Dependency Injection: Use case is injected via constructor
     */
    constructor(private readonly createTaskUseCase: CreateTaskUseCase) { }

    /**
     * POST /tasks - Create a new task
     * 
     * This is the showcase endpoint demonstrating the full flow:
     * HTTP Request → Controller → Use Case → Domain Entity → Repository
     */
    createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            // Map HTTP request to DTO
            const dto: CreateTaskDTO = {
                title: req.body.title,
                description: req.body.description,
                priority: req.body.priority,
                dueDate: req.body.dueDate,
                assigneeId: req.body.assigneeId,
            };

            // Delegate to use case (the application layer)
            const result = await this.createTaskUseCase.execute(dto);

            // Return standardized HTTP response
            res.status(201).json(ApiResponseBuilder.success(result));
        } catch (error) {
            // Pass errors to centralized error handler
            next(error);
        }
    };

    /**
     * Additional endpoints would follow the same pattern:
     * - GET /tasks/:id - Get task by ID (would use GetTaskByIdUseCase)
     * - GET /tasks - List tasks (would use ListTasksUseCase)
     * - PUT /tasks/:id - Update task (would use UpdateTaskUseCase)
     * - DELETE /tasks/:id - Delete task (would use DeleteTaskUseCase)
     * - POST /tasks/:id/complete - Complete task (would use CompleteTaskUseCase)
     */
}
