/**
 * TaskModel - Sequelize Model (Infrastructure Layer)
 * 
 * This is the ORM model for database persistence.
 * It lives in the INFRASTRUCTURE layer, NOT the domain layer.
 * 
 * This demonstrates the ADAPTER pattern: it adapts our domain entities
 * to the Sequelize ORM structure.
 */

import { Table, Column, Model, DataType, PrimaryKey, Default } from 'sequelize-typescript';

@Table({
    tableName: 'tasks',
    timestamps: true,
})
export class TaskModel extends Model {
    @PrimaryKey
    @Default(DataType.UUIDV4)
    @Column(DataType.UUID)
    id!: string;

    @Column({
        type: DataType.STRING(200),
        allowNull: false,
    })
    title!: string;

    @Column({
        type: DataType.TEXT,
        allowNull: true,
    })
    description?: string;

    @Column({
        type: DataType.STRING(20),
        allowNull: false,
        defaultValue: 'PENDING',
    })
    status!: string;

    @Column({
        type: DataType.STRING(20),
        allowNull: false,
        defaultValue: 'MEDIUM',
    })
    priority!: string;

    @Column({
        type: DataType.DATE,
        allowNull: true,
    })
    dueDate?: Date;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    assigneeId?: string;

    @Column({
        type: DataType.DATE,
        allowNull: false,
        field: 'created_at',
    })
    createdAt!: Date;

    @Column({
        type: DataType.DATE,
        allowNull: false,
        field: 'updated_at',
    })
    updatedAt!: Date;
}
