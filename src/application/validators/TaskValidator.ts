/**
 * TaskValidator - Input Validation
 * 
 * This handles INPUT validation (format, required fields, etc.)
 * Different from BUSINESS validation (which lives in domain entities).
 * 
 * Principles Applied:
 * - Separation of Concerns: Input validation vs business validation
 * - Fail Fast: Validate early before creating domain entities
 * - Single Responsibility: Only validates input shape/format
 */

import { CreateTaskDTO } from '../dtos/CreateTaskDTO';
import { TaskPriority } from '../../domain/entities/Task';
import { ValidationException } from '../../domain/exceptions/ValidationException';

export class TaskValidator {
    /**
     * Validate CreateTaskDTO input
     * Throws ValidationException if invalid
     */
    static validateCreateTask(dto: CreateTaskDTO): void {
        const errors: Record<string, string[]> = {};

        // Title validation (input format)
        if (dto.title === undefined || dto.title === null) {
            errors.title = ['Title is required'];
        } else if (typeof dto.title !== 'string') {
            errors.title = ['Title must be a string'];
        } else if (dto.title.trim().length === 0) {
            errors.title = ['Title cannot be empty'];
        }

        // Description validation
        if (dto.description !== undefined && typeof dto.description !== 'string') {
            errors.description = ['Description must be a string'];
        }

        // Priority validation
        if (dto.priority !== undefined) {
            const validPriorities = Object.values(TaskPriority);
            if (!validPriorities.includes(dto.priority)) {
                errors.priority = [`Priority must be one of: ${validPriorities.join(', ')}`];
            }
        }

        // Due date validation (format)
        if (dto.dueDate !== undefined) {
            if (typeof dto.dueDate !== 'string') {
                errors.dueDate = ['Due date must be an ISO string'];
            } else {
                const date = new Date(dto.dueDate);
                if (isNaN(date.getTime())) {
                    errors.dueDate = ['Due date must be a valid ISO date string'];
                }
            }
        }

        // Assignee ID validation
        if (dto.assigneeId !== undefined) {
            if (typeof dto.assigneeId !== 'string') {
                errors.assigneeId = ['Assignee ID must be a string'];
            } else if (dto.assigneeId.trim().length === 0) {
                errors.assigneeId = ['Assignee ID cannot be empty'];
            }
        }

        if (Object.keys(errors).length > 0) {
            throw ValidationException.fromMultipleErrors(errors);
        }
    }

    /**
     * Sanitize and normalize input
     */
    static sanitizeCreateTask(dto: CreateTaskDTO): CreateTaskDTO {
        return {
            title: dto.title?.trim(),
            description: dto.description?.trim() || undefined,
            priority: dto.priority,
            dueDate: dto.dueDate,
            assigneeId: dto.assigneeId?.trim() || undefined,
        };
    }
}
