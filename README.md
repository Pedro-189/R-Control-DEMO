# SaaS Architecture Reference

> **A demonstration of enterprise-grade Clean Architecture principles in Node.js/TypeScript**
>
> This repository serves as a technical showcase of my approach to designing scalable, maintainable, and testable backend systems. While the domain is intentionally generic (task management), the architectural patterns and engineering practices demonstrated here are production-ready and enterprise-proven.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Architectural Decisions](#architectural-decisions)
  - [Why This Architecture?](#why-this-architecture)
  - [Alternatives Considered](#alternatives-considered)
  - [Principles Applied](#principles-applied)
- [Project Structure](#project-structure)
- [Code Showcase](#code-showcase)
- [Testing Strategy](#testing-strategy)
- [Extensibility & Evolution](#extensibility--evolution)

---

## Architecture Overview

This project implements **Clean Architecture** (also known as Hexagonal Architecture or Ports & Adapters) with strict layer separation and dependency inversion.

```mermaid
graph TB
    subgraph "Presentation Layer"
        HTTP[HTTP Controllers]
        Routes[Express Routes]
        Middleware[Middleware]
    end
    
    subgraph "Application Layer"
        UseCases[Use Cases]
        DTOs[DTOs]
        Validators[Input Validators]
    end
    
    subgraph "Domain Layer"
        Entities[Domain Entities]
        RepoInterface[Repository Interfaces]
        Exceptions[Domain Exceptions]
    end
    
    subgraph "Infrastructure Layer"
        RepoImpl[Sequelize Repository]
        Database[(PostgreSQL)]
        DI[DI Container]
    end
    
    HTTP --> UseCases
    UseCases --> Entities
    UseCases --> RepoInterface
    RepoInterface -.implements.-> RepoImpl
    RepoImpl --> Database
    DI -.wires.-> HTTP
    DI -.wires.-> UseCases
    DI -.wires.-> RepoImpl
    
    style Entities fill:#4CAF50,color:#fff
    style RepoInterface fill:#4CAF50,color:#fff
    style UseCases fill:#2196F3,color:#fff
    style RepoImpl fill:#FF9800,color:#fff
    style HTTP fill:#9C27B0,color:#fff
```

**Dependency Flow**: Presentation → Application → Domain ← Infrastructure

The key insight: **all dependencies point inward**. The domain layer has zero dependencies on frameworks, databases, or external systems. This is achieved through Dependency Inversion.

---

## Architectural Decisions

### Why This Architecture?

**Problem**: Traditional layered architectures (MVC, N-tier) tightly couple business logic to frameworks and databases. This leads to:
- Difficult testing (need full database for unit tests)
- Hard to change persistence mechanisms
- Business logic scattered across layers
- Slow development cycles

**Solution**: Clean Architecture inverts dependencies, making the **business logic the center** of the application, not the framework.

#### Key Benefits Demonstrated

**1. Testability**
```typescript
// Traditional approach: Need database running for unit tests
it('should create user', async () => {
  await setupTestDatabase();  // ❌ Slow, fragile
  const service = new UserService(realDatabase);
  // ...
});

// Clean Architecture: Test with mocks, no infrastructure
it('should create task', async () => {
  const mockRepo = new MockTaskRepository();  // ✓ Fast, isolated
  const useCase = new CreateTaskUseCase(mockRepo);
  // ...
});
```

**2. Maintainability**
- Business rules live in one place (domain entities)
- Changes to frameworks don't affect business logic
- Each layer has a single responsibility

**3. Scalability**
- Easy to swap implementations (Sequelize → MongoDB → DynamoDB)
- Microservices extraction is straightforward
- Parallel team development on different layers

---

### Alternatives Considered

| Architecture | Pros | Cons | Why Not Chosen |
|-------------|------|------|----------------|
| **Traditional MVC** | Simple, familiar | Business logic in controllers, tight coupling | Doesn't scale well for complex domains |
| **Transaction Script** | Fast to build initially | No encapsulation, procedural | Not maintainable at scale |
| **Anemic Domain Model** | Clear separation | Business logic in services, not entities | Violates OOP principles, hard to reason about |
| **Clean Architecture** ✓ | Highly testable, maintainable, scalable | More initial setup, requires discipline | **Chosen for enterprise-grade systems** |

**Decision Rationale**: For SaaS products that evolve over years with multiple teams, the upfront investment in Clean Architecture pays massive dividends in reduced coupling, improved testability, and easier onboarding.

---

### Principles Applied

This codebase demonstrates practical application of software engineering best practices:

#### SOLID Principles

**S - Single Responsibility**
```typescript
// Each class has ONE reason to change
class CreateTaskUseCase {
  // Only responsible for task creation use case
}
class TaskValidator {
  // Only responsible for input validation
}
class SequelizeTaskRepository {
  // Only responsible for Sequelize persistence
}
```

**O - Open/Closed**
```typescript
// Open for extension (new repositories), closed for modification
interface ITaskRepository { ... }
class SequelizeTaskRepository implements ITaskRepository { }
class MongoTaskRepository implements ITaskRepository { }  // Easy to add!
```

**L - Liskov Substitution**
```typescript
// Any ITaskRepository implementation can be substituted
let repo: ITaskRepository;
repo = new SequelizeTaskRepository();  // Production
repo = new MockTaskRepository();        // Testing
repo = new MongoTaskRepository();       // Future migration
```

**I - Interface Segregation**
```typescript
// Interfaces are client-specific, not fat interfaces
interface ITaskRepository {
  create(task: Task): Promise<Task>;
  // Only methods actually needed
}
```

**D - Dependency Inversion**
```typescript
// High-level modules depend on abstractions, not concretions
class CreateTaskUseCase {
  constructor(
    private readonly repository: ITaskRepository  // ← Interface, not class
  ) {}
}
```

#### Domain-Driven Design (DDD)

**Rich Domain Entities**
```typescript
class Task {
  // Business behavior, not anemic data bags
  public complete(): void { ... }
  public isOverdue(): boolean { ... }
}
```

**Value Objects**
```typescript
enum TaskStatus { PENDING, IN_PROGRESS, COMPLETED }
enum TaskPriority { LOW, MEDIUM, HIGH, CRITICAL }
```

**Repository Pattern**
```typescript
// Abstraction over data access
interface ITaskRepository {
  create(task: Task): Promise<Task>;
}
```

**Domain Exceptions**
```typescript
// Business validation failures expressed in domain language
throw new ValidationException("Title must be at least 3 characters");
```

#### Additional Patterns

- ✓ **Dependency Injection**: Constructor injection throughout
- ✓ **DTO Pattern**: Decouples API contracts from domain models
- ✓ **Adapter Pattern**: `SequelizeTaskRepository` adapts ORM to domain interface
- ✓ **Strategy Pattern**: Swap repository implementations
- ✓ **Factory Pattern**: DI Container creates instances

---

## Project Structure

```
src/
├── domain/                      # Enterprise Business Rules (Core)
│   ├── entities/
│   │   └── Task.ts             # Rich domain entity with business logic
│   ├── repositories/
│   │   └── ITaskRepository.ts  # Repository contract (Port)
│   └── exceptions/
│       ├── DomainException.ts
│       ├── ValidationException.ts
│       └── NotFoundException.ts
│
├── application/                 # Application Business Rules
│   ├── use-cases/
│   │   └── CreateTaskUseCase.ts # ⭐ Showcase: Full DI, validation, error handling
│   ├── dtos/
│   │   ├── CreateTaskDTO.ts    # Input contract
│   │   └── TaskResponseDTO.ts  # Output contract
│   └── validators/
│       └── TaskValidator.ts    # Input validation (format, required fields)
│
├── infrastructure/             # Frameworks & Drivers (Adapters)
│   ├── persistence/
│   │   └── sequelize/
│   │       ├── config/
│   │       │   └── database.ts
│   │       ├── models/
│   │       │   └── TaskModel.ts        # ORM model (separate from domain)
│   │       └── repositories/
│   │           └── SequelizeTaskRepository.ts  # Concrete implementation
│   └── di/
│       └── container.ts        # Dependency injection wiring
│
├── presentation/               # Interface Adapters
│   ├── http/
│   │   ├── controllers/
│   │   │   └── TaskController.ts       # Thin controller, delegates to use cases
│   │   ├── routes/
│   │   │   └── task.routes.ts
│   │   ├── middlewares/
│   │   │   ├── errorHandler.ts         # Maps domain exceptions to HTTP
│   │   │   └── validateRequest.ts
│   │   └── responses/
│   │       └── ApiResponse.ts          # Standardized response format
│   └── app.ts
│
└── index.ts                    # Application entry point

tests/
├── unit/
│   └── use-cases/
│       └── CreateTaskUseCase.test.ts   # Comprehensive unit tests
└── mocks/
    └── MockTaskRepository.ts           # In-memory implementation for testing
```

**Layer Dependency Rules**:
- `domain/` → No dependencies (pure business logic)
- `application/` → Only depends on `domain/`
- `infrastructure/` → Implements interfaces from `domain/`
- `presentation/` → Depends on `application/` and `infrastructure/` (composition root)

---

## Code Showcase

### The CreateTask Endpoint - Full Stack Flow

**1. HTTP Request** (Presentation Layer)
```typescript
// TaskController.ts
async createTask(req: Request, res: Response, next: NextFunction) {
  const dto: CreateTaskDTO = req.body;
  const result = await this.createTaskUseCase.execute(dto);
  res.status(201).json(ApiResponseBuilder.success(result));
}
```

**2. Use Case Orchestration** (Application Layer)
```typescript
// CreateTaskUseCase.ts
class CreateTaskUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}
  
  async execute(dto: CreateTaskDTO): Promise<TaskResponseDTO> {
    TaskValidator.validateCreateTask(dto);
    const task = new Task({ title: dto.title, ... });
    const savedTask = await this.taskRepository.create(task);
    return this.toResponseDTO(savedTask);
  }
}
```

**3. Domain Logic** (Domain Layer)
```typescript
// Task.ts
class Task {
  constructor(props: TaskProps) {
    this.validate();  // Business rules enforced
  }
  
  private validate(): void {
    if (this._title.length < 3) {
      throw new Error('Title must be at least 3 characters');
    }
  }
}
```

**4. Persistence** (Infrastructure Layer)
```typescript
// SequelizeTaskRepository.ts
class SequelizeTaskRepository implements ITaskRepository {
  async create(task: Task): Promise<Task> {
    const model = await TaskModel.create({ ... });
    return this.toDomain(model);  // Translate ORM → Domain
  }
}
```

**5. Dependency Injection** (Infrastructure Layer)
```typescript
// container.ts
static getCreateTaskUseCase(): CreateTaskUseCase {
  const repository = Container.getTaskRepository();
  return new CreateTaskUseCase(repository);
}
```

---

## Testing Strategy

### Unit Testing Without Infrastructure

The architecture enables **true unit testing** - testing business logic in isolation without databases, HTTP servers, or external dependencies.

```typescript
describe('CreateTaskUseCase', () => {
  let useCase: CreateTaskUseCase;
  let mockRepository: MockTaskRepository;

  beforeEach(() => {
    mockRepository = new MockTaskRepository();  // In-memory mock
    useCase = new CreateTaskUseCase(mockRepository);  // Inject mock
  });

  it('should create task with valid data', async () => {
    const dto = { title: 'Implement feature' };
    const result = await useCase.execute(dto);
    
    expect(result.title).toBe('Implement feature');
    expect(mockRepository.getAll()).toHaveLength(1);
  });
});
```

**Test Coverage**: 
- ✓ Success scenarios
- ✓ Validation failures (empty title, too short, too long)
- ✓ Business rule violations (past due dates)
- ✓ Edge cases (whitespace handling, optional fields)

**Run Tests**:
```bash
npm test              # Run all tests
npm run test:coverage # Coverage report
```

### Testing Pyramid

```
        /\
       /  \    E2E (Integration tests with real DB)
      /____\   
     /      \  Integration (Use case + real repository)
    /________\ 
   /          \ Unit (Use case + mock repository) ← **Focus here**
  /____________\
```

This architecture makes the **base of the pyramid wide** - lots of fast, reliable unit tests.

---

## Extensibility & Evolution

### Adding a New Feature (e.g., "Complete Task")

**1. Domain** - Add business method
```typescript
class Task {
  complete(): void {
    if (this._status === TaskStatus.COMPLETED) {
      throw new Error('Already completed');
    }
    this._status = TaskStatus.COMPLETED;
  }
}
```

**2. Application** - Create use case
```typescript
class CompleteTaskUseCase {
  constructor(private readonly repo: ITaskRepository) {}
  async execute(id: string): Promise<TaskResponseDTO> {
    const task = await this.repo.findById(id);
    if (!task) throw new NotFoundException('Task', id);
    task.complete();
    await this.repo.update(task);
    return this.toDTO(task);
  }
}
```

**3. Presentation** - Add endpoint
```typescript
router.post('/:id/complete', taskController.completeTask);
```

**No changes needed** to repository, database, or existing code!

### Swapping Persistence (Sequelize → MongoDB)

**1. Create new repository**
```typescript
class MongoTaskRepository implements ITaskRepository {
  async create(task: Task): Promise<Task> {
    // MongoDB-specific implementation
  }
  // ... implement other methods
}
```

**2. Update DI container**
```typescript
static getTaskRepository(): ITaskRepository {
  return new MongoTaskRepository();  // One line change!
}
```

**No changes needed** to domain, use cases, or controllers!

### Microservices Extraction

The domain and application layers can be extracted as-is into a microservice:
- Copy `domain/` and `application/` folders
- Implement new infrastructure (gRPC, message queues, etc.)
- Business logic remains unchanged

---

## Why This Matters for Your Organization

This architecture demonstrates:

✓ **Maintainability** - New developers can understand and extend the system quickly  
✓ **Testability** - Fast test suites enable confident refactoring  
✓ **Scalability** - Easy to evolve architecture as business grows  
✓ **Team Velocity** - Parallel development on different layers without conflicts  
✓ **Risk Mitigation** - Technology choices (ORM, framework) can be changed without rewriting business logic  

**Bottom Line**: This approach reduces total cost of ownership for long-lived products while enabling rapid iteration.

---

## Technologies Used

- **Runtime**: Node.js 18+ / TypeScript 5
- **Framework**: Express
- **ORM**: Sequelize + PostgreSQL
- **Testing**: Jest
- **Patterns**: Clean Architecture, DDD, SOLID

---

## Author's Note

This repository represents my philosophy on software architecture: **start with the domain, protect the business logic, and let infrastructure be a detail**.

While simpler approaches work for MVPs or simple CRUD apps, I've seen firsthand how technical debt compounds in successful SaaS products. This architecture is my answer to building systems that scale with business complexity, not against it.

For questions or discussion about these patterns, I'm always happy to talk architecture.

---

**Pedro Ruiz** | Senior/Chief Engineer Candidate  
Portfolio demonstrating enterprise-grade architecture patterns
