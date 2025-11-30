/**
 * CreateTaskUseCase - Application Use Case
 * 
 * THIS IS THE SHOWCASE IMPLEMENTATION demonstrating:
 * ✓ Dependency Injection (constructor injection)
 * ✓ Dependency Inversion (depends on ITaskRepository interface, not implementation)
 * ✓ Single Responsibility (only creates tasks)
 * ✓ Error Handling (custom domain exceptions)
 * ✓ DTO Pattern (decoupled from domain entities)
 * ✓ Testability (all dependencies are injected)
 * 
 * Use Cases orchestrate the flow of data between entities and repositories.
 * They contain APPLICATION-specific business rules, while entities contain
 * ENTERPRISE business rules.
 * 
 * Architecture Flow:
 * Controller → UseCase → Domain Entity → Repository Interface
 *                                              ↓
 *                                     Repository Implementation
 */

import { Task, TaskPriority } from '../../domain/entities/Task';
import { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { CreateTaskDTO } from '../dtos/CreateTaskDTO';
import { TaskResponseDTO } from '../dtos/TaskResponseDTO';
import { TaskValidator } from '../validators/TaskValidator';
import { ValidationException } from '../../domain/exceptions/ValidationException';

export class CreateTaskUseCase {
    /**
     * Dependency Injection via Constructor
     * 
     * The use case depends on the ABSTRACTION (ITaskRepository), not the
     * concrete implementation. This is Dependency Inversion Principle in action.
     * 
     * Benefits:
     * - Easy to test (inject mock repository)
     * - Easy to swap implementations (Sequelize → MongoDB → DynamoDB)
     * - No coupling to infrastructure
     */
    constructor(private readonly taskRepository: ITaskRepository) { }

    /**
     * Execute the use case
     * 
     * @param dto - Input data from presentation layer
     * @returns Task response DTO
     * @throws ValidationException - When input or business validation fails
     */
    async execute(dto: CreateTaskDTO): Promise<TaskResponseDTO> {
        try {
            // Step 1: Input Validation (format, required fields)
            TaskValidator.validateCreateTask(dto);
            const sanitizedDto = TaskValidator.sanitizeCreateTask(dto);

            // Step 2: Map DTO to Domain Entity
            // The domain entity will perform its own business validation
            const task = new Task({
                title: sanitizedDto.title,
                description: sanitizedDto.description,
                priority: sanitizedDto.priority || TaskPriority.MEDIUM,
                dueDate: sanitizedDto.dueDate ? new Date(sanitizedDto.dueDate) : undefined,
                assigneeId: sanitizedDto.assigneeId,
            });

            // Step 3: Persist via Repository (using the abstraction)
            const savedTask = await this.taskRepository.create(task);

            // Step 4: Map Domain Entity to Response DTO
            return this.toResponseDTO(savedTask);
        } catch (error) {
            // Re-throw domain exceptions as-is
            if (error instanceof ValidationException) {
                throw error;
            }

            // Wrap unexpected errors in domain exception
            throw new ValidationException(
                `Failed to create task: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }

    /**
     * Map Domain Entity to Response DTO
     * 
     * This prevents leaking domain structure to the API.
     * We can change the domain without affecting API contracts.
     */
    private toResponseDTO(task: Task): TaskResponseDTO {
        return {
            id: task.id!,
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate?.toISOString(),
            assigneeId: task.assigneeId,
            isOverdue: task.isOverdue(),
            createdAt: task.createdAt.toISOString(),
            updatedAt: task.updatedAt.toISOString(),
        };
    }
}
