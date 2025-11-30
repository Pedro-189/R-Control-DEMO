/**
 * SequelizeTaskRepository - Concrete Repository Implementation
 * 
 * This is the ADAPTER that implements the domain's ITaskRepository interface
 * using Sequelize as the persistence mechanism.
 * 
 * Principles Applied:
 * - Dependency Inversion: Implements the interface defined in the domain
 * - Adapter Pattern: Adapts Sequelize to our repository interface
 * - Single Responsibility: Only handles task persistence
 * 
 * KEY INSIGHT: This class can be completely replaced with a MongoDB, DynamoDB,
 * or even in-memory implementation WITHOUT changing ANY domain or application code.
 * That's the power of Clean Architecture.
 */

import { Task, TaskStatus, TaskPriority } from '../../../../domain/entities/Task';
import { ITaskRepository, FindTasksOptions } from '../../../../domain/repositories/ITaskRepository';
import { TaskModel } from '../models/TaskModel';
import { Op } from 'sequelize';

export class SequelizeTaskRepository implements ITaskRepository {

    async create(task: Task): Promise<Task> {
        const taskModel = await TaskModel.create({
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate,
            assigneeId: task.assigneeId,
        });

        return this.toDomain(taskModel);
    }

    async findById(id: string): Promise<Task | null> {
        const taskModel = await TaskModel.findByPk(id);
        if (!taskModel) return null;
        return this.toDomain(taskModel);
    }

    async findAll(options?: FindTasksOptions): Promise<Task[]> {
        const where: any = {};

        if (options?.status) {
            where.status = options.status;
        }
        if (options?.priority) {
            where.priority = options.priority;
        }
        if (options?.assigneeId) {
            where.assigneeId = options.assigneeId;
        }
        if (options?.dueBefore) {
            where.dueDate = { ...where.dueDate, [Op.lte]: options.dueBefore };
        }
        if (options?.dueAfter) {
            where.dueDate = { ...where.dueDate, [Op.gte]: options.dueAfter };
        }

        const taskModels = await TaskModel.findAll({
            where,
            limit: options?.limit,
            offset: options?.offset,
            order: [['createdAt', 'DESC']],
        });

        return taskModels.map(model => this.toDomain(model));
    }

    async update(task: Task): Promise<Task> {
        if (!task.id) {
            throw new Error('Cannot update task without ID');
        }

        const taskModel = await TaskModel.findByPk(task.id);
        if (!taskModel) {
            throw new Error(`Task with ID ${task.id} not found`);
        }

        await taskModel.update({
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate,
            assigneeId: task.assigneeId,
        });

        return this.toDomain(taskModel);
    }

    async delete(id: string): Promise<boolean> {
        const deleted = await TaskModel.destroy({ where: { id } });
        return deleted > 0;
    }

    async count(options?: FindTasksOptions): Promise<number> {
        const where: any = {};

        if (options?.status) where.status = options.status;
        if (options?.priority) where.priority = options.priority;
        if (options?.assigneeId) where.assigneeId = options.assigneeId;

        return await TaskModel.count({ where });
    }

    async exists(id: string): Promise<boolean> {
        const count = await TaskModel.count({ where: { id } });
        return count > 0;
    }

    /**
     * Map Sequelize Model to Domain Entity
     * This translation prevents infrastructure concerns from leaking into the domain
     */
    private toDomain(model: TaskModel): Task {
        return new Task({
            id: model.id,
            title: model.title,
            description: model.description,
            status: model.status as TaskStatus,
            priority: model.priority as TaskPriority,
            dueDate: model.dueDate,
            assigneeId: model.assigneeId,
            createdAt: model.createdAt,
            updatedAt: model.updatedAt,
        });
    }
}
