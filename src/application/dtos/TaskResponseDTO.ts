/**
 * TaskResponseDTO - Response Data Transfer Object
 * 
 * Defines the shape of task data returned to clients.
 * Prevents leaking internal domain structure to the API.
 */

import { TaskStatus, TaskPriority } from '../../domain/entities/Task';

export interface TaskResponseDTO {
    readonly id: string;
    readonly title: string;
    readonly description?: string;
    readonly status: TaskStatus;
    readonly priority: TaskPriority;
    readonly dueDate?: string; // ISO string
    readonly assigneeId?: string;
    readonly isOverdue: boolean;
    readonly createdAt: string; // ISO string
    readonly updatedAt: string; // ISO string
}
