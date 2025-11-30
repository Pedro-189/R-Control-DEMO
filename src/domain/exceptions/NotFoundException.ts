/**
 * NotFoundException - Entity Not Found Error
 * 
 * Thrown when a requested entity cannot be found in the repository.
 * The presentation layer can map this to HTTP 404.
 */

import { DomainException } from './DomainException';

export class NotFoundException extends DomainException {
    public readonly entityName: string;
    public readonly entityId: string | number;

    constructor(entityName: string, entityId: string | number) {
        super(`${entityName} with ID ${entityId} not found`);
        this.entityName = entityName;
        this.entityId = entityId;
    }
}
