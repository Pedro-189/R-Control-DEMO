/**
 * CreateTaskUseCase Unit Tests
 * 
 * These tests demonstrate:
 * ✓ Testability of Clean Architecture (no database needed!)
 * ✓ Proper mocking using the repository interface
 * ✓ Testing both success and failure scenarios
 * ✓ Testing business validation
 * 
 * Notice: We can test the entire use case WITHOUT starting a database,
 * WITHOUT HTTP server, and WITHOUT any infrastructure. This is because
 * of proper dependency injection and separation of concerns.
 */

import { CreateTaskUseCase } from '../../../src/application/use-cases/CreateTaskUseCase';
import { MockTaskRepository } from '../../mocks/MockTaskRepository';
import { CreateTaskDTO } from '../../../src/application/dtos/CreateTaskDTO';
import { TaskPriority, TaskStatus } from '../../../src/domain/entities/Task';
import { ValidationException } from '../../../src/domain/exceptions/ValidationException';

describe('CreateTaskUseCase', () => {
    let useCase: CreateTaskUseCase;
    let mockRepository: MockTaskRepository;

    beforeEach(() => {
        // Setup: Create fresh instances for each test
        mockRepository = new MockTaskRepository();
        useCase = new CreateTaskUseCase(mockRepository);
    });

    afterEach(() => {
        // Cleanup: Clear repository after each test
        mockRepository.clear();
    });

    describe('Successful Task Creation', () => {
        it('should create a task with minimal required fields', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'Implement authentication module',
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result).toBeDefined();
            expect(result.id).toBeDefined();
            expect(result.title).toBe('Implement authentication module');
            expect(result.status).toBe(TaskStatus.PENDING);
            expect(result.priority).toBe(TaskPriority.MEDIUM); // Default priority
            expect(result.description).toBeUndefined();
            expect(result.createdAt).toBeDefined();
            expect(result.updatedAt).toBeDefined();
        });

        it('should create a task with all fields populated', async () => {
            // Arrange
            const dueDate = new Date('2025-12-31');
            const dto: CreateTaskDTO = {
                title: 'Refactor payment processing',
                description: 'Modernize payment flow with new gateway',
                priority: TaskPriority.HIGH,
                dueDate: dueDate.toISOString(),
                assigneeId: 'user_123',
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result.title).toBe('Refactor payment processing');
            expect(result.description).toBe('Modernize payment flow with new gateway');
            expect(result.priority).toBe(TaskPriority.HIGH);
            expect(result.dueDate).toBe(dueDate.toISOString());
            expect(result.assigneeId).toBe('user_123');
            expect(result.status).toBe(TaskStatus.PENDING);
        });

        it('should persist the task in the repository', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'Write documentation',
            };

            // Act
            await useCase.execute(dto);

            // Assert
            const allTasks = mockRepository.getAll();
            expect(allTasks).toHaveLength(1);
            expect(allTasks[0].title).toBe('Write documentation');
        });

        it('should trim whitespace from title', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: '  Setup CI/CD pipeline  ',
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result.title).toBe('Setup CI/CD pipeline');
        });
    });

    describe('Validation Failures', () => {
        it('should throw ValidationException when title is missing', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: undefined as any,
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow(ValidationException);
        });

        it('should throw ValidationException when title is empty string', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: '',
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow(ValidationException);
        });

        it('should throw ValidationException when title is only whitespace', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: '   ',
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow(ValidationException);
        });

        it('should throw ValidationException when title is too short (< 3 chars)', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'ab',
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow('at least 3 characters');
        });

        it('should throw ValidationException when title is too long (> 200 chars)', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'a'.repeat(201),
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow('cannot exceed 200 characters');
        });

        it('should throw ValidationException for invalid priority', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'Valid title',
                priority: 'INVALID' as any,
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow(ValidationException);
        });

        it('should throw ValidationException for invalid date format', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'Valid title',
                dueDate: 'not-a-date',
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow(ValidationException);
        });

        it('should throw error when due date is in the past', async () => {
            // Arrange
            const pastDate = new Date('2020-01-01');
            const dto: CreateTaskDTO = {
                title: 'Valid title',
                dueDate: pastDate.toISOString(),
            };

            // Act & Assert
            await expect(useCase.execute(dto)).rejects.toThrow('cannot be in the past');
        });
    });

    describe('Edge Cases', () => {
        it('should handle undefined optional fields gracefully', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'Task with minimal data',
                description: undefined,
                priority: undefined,
                dueDate: undefined,
                assigneeId: undefined,
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result).toBeDefined();
            expect(result.description).toBeUndefined();
            expect(result.priority).toBe(TaskPriority.MEDIUM);
            expect(result.dueDate).toBeUndefined();
            expect(result.assigneeId).toBeUndefined();
        });

        it('should handle empty string description correctly', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'Task title',
                description: '   ',
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result.description).toBeUndefined(); // Trimmed to empty becomes undefined
        });
    });

    describe('Business Rules', () => {
        it('should create task with PENDING status by default', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'New task',
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result.status).toBe(TaskStatus.PENDING);
        });

        it('should create task with MEDIUM priority by default', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'New task',
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result.priority).toBe(TaskPriority.MEDIUM);
        });

        it('should set isOverdue to false for tasks without due date', async () => {
            // Arrange
            const dto: CreateTaskDTO = {
                title: 'No deadline task',
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result.isOverdue).toBe(false);
        });

        it('should set isOverdue to false for tasks with future due date', async () => {
            // Arrange
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 7); // 7 days from now

            const dto: CreateTaskDTO = {
                title: 'Future task',
                dueDate: futureDate.toISOString(),
            };

            // Act
            const result = await useCase.execute(dto);

            // Assert
            expect(result.isOverdue).toBe(false);
        });
    });
});
