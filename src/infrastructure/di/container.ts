/**
 * Dependency Injection Container
 * 
 * This is a simple manual DI container. In production, you might use
 * libraries like InversifyJS, Awilix, or TSyringe.
 * 
 * The container wires up all dependencies at application startup,
 * making it easy to swap implementations (e.g., for testing).
 * 
 * Principles Applied:
 * - Dependency Inversion: High-level modules get their dependencies injected
 * - Single Responsibility: Container only responsible for creating instances
 * - Open/Closed: Easy to add new dependencies without modifying existing code
 */

import { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { SequelizeTaskRepository } from '../persistence/sequelize/repositories/SequelizeTaskRepository';
import { CreateTaskUseCase } from '../../application/use-cases/CreateTaskUseCase';
import { TaskController } from '../../presentation/http/controllers/TaskController';

export class Container {
    private static taskRepository: ITaskRepository;
    private static createTaskUseCase: CreateTaskUseCase;
    private static taskController: TaskController;

    /**
     * Get Task Repository instance
     * In production, you might inject different implementations based on config
     */
    static getTaskRepository(): ITaskRepository {
        if (!Container.taskRepository) {
            // Wire up the concrete implementation
            Container.taskRepository = new SequelizeTaskRepository();
        }
        return Container.taskRepository;
    }

    /**
     * Get CreateTaskUseCase instance with injected dependencies
     */
    static getCreateTaskUseCase(): CreateTaskUseCase {
        if (!Container.createTaskUseCase) {
            const repository = Container.getTaskRepository();
            Container.createTaskUseCase = new CreateTaskUseCase(repository);
        }
        return Container.createTaskUseCase;
    }

    /**
     * Get TaskController instance with injected use cases
     */
    static getTaskController(): TaskController {
        if (!Container.taskController) {
            const createTaskUseCase = Container.getCreateTaskUseCase();
            Container.taskController = new TaskController(createTaskUseCase);
        }
        return Container.taskController;
    }

    /**
     * Reset container (useful for testing)
     */
    static reset(): void {
        Container.taskRepository = null as any;
        Container.createTaskUseCase = null as any;
        Container.taskController = null as any;
    }

    /**
     * Override repository (useful for testing with mocks)
     */
    static setTaskRepository(repository: ITaskRepository): void {
        Container.taskRepository = repository;
        // Reset dependent instances
        Container.createTaskUseCase = null as any;
        Container.taskController = null as any;
    }
}
