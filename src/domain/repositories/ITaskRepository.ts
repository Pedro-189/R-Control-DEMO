/**
 * ITaskRepository - Repository Interface (Port)
 * 
 * This interface defines the contract for task persistence operations.
 * It lives in the DOMAIN layer but is IMPLEMENTED in the INFRASTRUCTURE layer.
 * 
 * Principles Applied:
 * - Dependency Inversion: High-level modules depend on abstractions
 * - Interface Segregation: Clean, focused interface
 * - Open/Closed: New persistence mechanisms can be added without changing domain
 * 
 * This is the KEY to Clean Architecture: the domain doesn't know about databases,
 * ORMs, or any infrastructure concerns. We can swap Sequelize for MongoDB,
 * DynamoDB, or even in-memory storage without touching domain code.
 */

import { Task } from '../entities/Task';

export interface FindTasksOptions {
    status?: string;
    priority?: string;
    assigneeId?: string;
    dueBefore?: Date;
    dueAfter?: Date;
    limit?: number;
    offset?: number;
}

export interface ITaskRepository {
    /**
     * Create a new task
     * @param task - The task entity to persist
     * @returns The persisted task with generated ID
     */
    create(task: Task): Promise<Task>;

    /**
     * Find a task by its unique identifier
     * @param id - The task ID
     * @returns The task if found, null otherwise
     */
    findById(id: string): Promise<Task | null>;

    /**
     * Find all tasks matching the given criteria
     * @param options - Filter and pagination options
     * @returns Array of tasks matching criteria
     */
    findAll(options?: FindTasksOptions): Promise<Task[]>;

    /**
     * Update an existing task
     * @param task - The task entity with updated values
     * @returns The updated task
     */
    update(task: Task): Promise<Task>;

    /**
     * Delete a task by ID
     * @param id - The task ID to delete
     * @returns True if deleted, false if not found
     */
    delete(id: string): Promise<boolean>;

    /**
     * Count tasks matching the given criteria
     * @param options - Filter options
     * @returns Number of tasks matching criteria
     */
    count(options?: FindTasksOptions): Promise<number>;

    /**
     * Check if a task exists
     * @param id - The task ID
     * @returns True if exists, false otherwise
     */
    exists(id: string): Promise<boolean>;
}
