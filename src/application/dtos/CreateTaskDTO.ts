/**
 * CreateTaskDTO - Data Transfer Object
 * 
 * DTOs serve as a contract between the presentation layer and application layer.
 * They decouple the API shape from the domain model, allowing independent evolution.
 * 
 * Principles Applied:
 * - Single Responsibility: Only responsible for data transfer
 * - Immutability: Readonly properties ensure data integrity
 * - Interface Segregation: Only contains data needed for creation
 */

import { TaskPriority } from '../../domain/entities/Task';

export interface CreateTaskDTO {
    readonly title: string;
    readonly description?: string;
    readonly priority?: TaskPriority;
    readonly dueDate?: string; // ISO string from API
    readonly assigneeId?: string;
}
