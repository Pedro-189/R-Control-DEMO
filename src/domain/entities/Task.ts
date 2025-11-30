/**
 * Task Entity - Domain Layer
 * 
 * This is a pure domain entity representing the core business concept of a Task.
 * It contains business rules and validation logic, with NO framework dependencies.
 * 
 * Principles Applied:
 * - Single Responsibility: Only handles Task business logic
 * - Encapsulation: Private state with controlled access
 * - Value Objects: Status and Priority are value objects
 */

export enum TaskStatus {
    PENDING = 'PENDING',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

export enum TaskPriority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    CRITICAL = 'CRITICAL'
}

export interface TaskProps {
    id?: string;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: Date;
    assigneeId?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export class Task {
    private readonly _id?: string;
    private _title: string;
    private _description?: string;
    private _status: TaskStatus;
    private _priority: TaskPriority;
    private _dueDate?: Date;
    private _assigneeId?: string;
    private readonly _createdAt: Date;
    private _updatedAt: Date;

    constructor(props: TaskProps) {
        this._id = props.id;
        this._title = props.title;
        this._description = props.description;
        this._status = props.status || TaskStatus.PENDING;
        this._priority = props.priority || TaskPriority.MEDIUM;
        this._dueDate = props.dueDate;
        this._assigneeId = props.assigneeId;
        this._createdAt = props.createdAt || new Date();
        this._updatedAt = props.updatedAt || new Date();

        this.validate();
    }

    /**
     * Business Rule: Title must be between 3 and 200 characters
     * This is domain logic, not just input validation
     */
    private validate(): void {
        if (!this._title || this._title.trim().length < 3) {
            throw new Error('Task title must be at least 3 characters long');
        }
        if (this._title.length > 200) {
            throw new Error('Task title cannot exceed 200 characters');
        }

        // Business Rule: Due date cannot be in the past for new tasks
        if (this._dueDate && !this._id && this._dueDate < new Date()) {
            throw new Error('Due date cannot be in the past');
        }
    }

    /**
     * Business Method: Mark task as completed
     * Encapsulates the business rule for task completion
     */
    public complete(): void {
        if (this._status === TaskStatus.COMPLETED) {
            throw new Error('Task is already completed');
        }
        if (this._status === TaskStatus.CANCELLED) {
            throw new Error('Cannot complete a cancelled task');
        }
        this._status = TaskStatus.COMPLETED;
        this._updatedAt = new Date();
    }

    /**
     * Business Method: Start working on task
     */
    public start(): void {
        if (this._status !== TaskStatus.PENDING) {
            throw new Error('Only pending tasks can be started');
        }
        this._status = TaskStatus.IN_PROGRESS;
        this._updatedAt = new Date();
    }

    /**
     * Business Method: Cancel task
     */
    public cancel(): void {
        if (this._status === TaskStatus.COMPLETED) {
            throw new Error('Cannot cancel a completed task');
        }
        this._status = TaskStatus.CANCELLED;
        this._updatedAt = new Date();
    }

    /**
     * Business Method: Assign task to a user
     */
    public assignTo(userId: string): void {
        if (!userId || userId.trim().length === 0) {
            throw new Error('Invalid user ID');
        }
        this._assigneeId = userId;
        this._updatedAt = new Date();
    }

    /**
     * Business Query: Check if task is overdue
     */
    public isOverdue(): boolean {
        if (!this._dueDate) return false;
        return this._status !== TaskStatus.COMPLETED && this._dueDate < new Date();
    }

    // Getters - Read-only access to internal state
    get id(): string | undefined { return this._id; }
    get title(): string { return this._title; }
    get description(): string | undefined { return this._description; }
    get status(): TaskStatus { return this._status; }
    get priority(): TaskPriority { return this._priority; }
    get dueDate(): Date | undefined { return this._dueDate; }
    get assigneeId(): string | undefined { return this._assigneeId; }
    get createdAt(): Date { return this._createdAt; }
    get updatedAt(): Date { return this._updatedAt; }

    // Controlled setters with business validation
    set title(value: string) {
        if (!value || value.trim().length < 3) {
            throw new Error('Task title must be at least 3 characters long');
        }
        if (value.length > 200) {
            throw new Error('Task title cannot exceed 200 characters');
        }
        this._title = value;
        this._updatedAt = new Date();
    }

    set description(value: string | undefined) {
        this._description = value;
        this._updatedAt = new Date();
    }

    set priority(value: TaskPriority) {
        this._priority = value;
        this._updatedAt = new Date();
    }

    set dueDate(value: Date | undefined) {
        this._dueDate = value;
        this._updatedAt = new Date();
    }
}
