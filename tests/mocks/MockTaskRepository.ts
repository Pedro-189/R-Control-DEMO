/**
 * MockTaskRepository - In-Memory Repository for Testing
 * 
 * This demonstrates the POWER of Clean Architecture: because our use cases
 * depend on the ITaskRepository INTERFACE, we can easily swap in a mock
 * implementation for testing WITHOUT changing ANY application code.
 * 
 * This is the Dependency Inversion Principle in action.
 */

import { Task } from '../../src/domain/entities/Task';
import { ITaskRepository, FindTasksOptions } from '../../src/domain/repositories/ITaskRepository';

export class MockTaskRepository implements ITaskRepository {
    private tasks: Map<string, Task> = new Map();
    private idCounter = 1;

    async create(task: Task): Promise<Task> {
        // Simulate ID generation
        const id = `task_${this.idCounter++}`;
        const taskWithId = new Task({
            id,
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate,
            assigneeId: task.assigneeId,
            createdAt: task.createdAt,
            updatedAt: task.updatedAt,
        });
        this.tasks.set(id, taskWithId);
        return taskWithId;
    }

    async findById(id: string): Promise<Task | null> {
        return this.tasks.get(id) || null;
    }

    async findAll(options?: FindTasksOptions): Promise<Task[]> {
        let tasks = Array.from(this.tasks.values());

        // Apply filters
        if (options?.status) {
            tasks = tasks.filter(t => t.status === options.status);
        }
        if (options?.priority) {
            tasks = tasks.filter(t => t.priority === options.priority);
        }
        if (options?.assigneeId) {
            tasks = tasks.filter(t => t.assigneeId === options.assigneeId);
        }

        // Apply pagination
        if (options?.offset !== undefined) {
            tasks = tasks.slice(options.offset);
        }
        if (options?.limit !== undefined) {
            tasks = tasks.slice(0, options.limit);
        }

        return tasks;
    }

    async update(task: Task): Promise<Task> {
        if (!task.id) {
            throw new Error('Cannot update task without ID');
        }
        if (!this.tasks.has(task.id)) {
            throw new Error(`Task with ID ${task.id} not found`);
        }
        this.tasks.set(task.id, task);
        return task;
    }

    async delete(id: string): Promise<boolean> {
        return this.tasks.delete(id);
    }

    async count(options?: FindTasksOptions): Promise<number> {
        const tasks = await this.findAll(options);
        return tasks.length;
    }

    async exists(id: string): Promise<boolean> {
        return this.tasks.has(id);
    }

    // Test helper methods
    clear(): void {
        this.tasks.clear();
        this.idCounter = 1;
    }

    getAll(): Task[] {
        return Array.from(this.tasks.values());
    }
}
