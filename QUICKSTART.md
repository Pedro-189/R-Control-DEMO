# Quick Start Guide

## Prerequisites

- Node.js 18+ 
- npm 9+
- PostgreSQL 12+ (optional for running the server, not needed for tests)

## Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your database credentials (optional)
# vim .env
```

## Running Tests (No Database Required!)

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

**Note**: Tests use in-memory mock repository - no database needed. This is the power of Clean Architecture!

## Running the Server (Optional)

```bash
# Make sure PostgreSQL is running and credentials are in .env
npm run dev
```

Server will start on `http://localhost:3000`

### Test the API

```bash
# Health check
curl http://localhost:3000/health

# Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement authentication",
    "description": "Add JWT-based auth",
    "priority": "HIGH",
    "dueDate": "2025-12-31T00:00:00Z"
  }'
```

## Code Tour

### 1. Start with the Domain

**[src/domain/entities/Task.ts](file:///Users/pedroruiz/Projects/R-control/saas-architecture-reference/src/domain/entities/Task.ts)**
- See rich domain entity with business methods
- Notice: NO framework dependencies

### 2. Understand the Use Case

**[src/application/use-cases/CreateTaskUseCase.ts](file:///Users/pedroruiz/Projects/R-control/saas-architecture-reference/src/application/use-cases/CreateTaskUseCase.ts)**
- This is the showcase implementation
- See dependency injection in action
- Notice how it orchestrates domain logic

### 3. Check the Tests

**[tests/unit/use-cases/CreateTaskUseCase.test.ts](file:///Users/pedroruiz/Projects/R-control/saas-architecture-reference/tests/unit/use-cases/CreateTaskUseCase.test.ts)**
- 17 test cases, all passing
- Tests run WITHOUT database using mock repository
- This is why Clean Architecture matters!

### 4. See the Adapter Pattern

**[src/infrastructure/persistence/sequelize/repositories/SequelizeTaskRepository.ts](file:///Users/pedroruiz/Projects/R-control/saas-architecture-reference/src/infrastructure/persistence/sequelize/repositories/SequelizeTaskRepository.ts)**
- Implements the domain's `ITaskRepository` interface
- Can be swapped for MongoDB, DynamoDB, etc.
- Domain layer doesn't care!

## Architecture at a Glance

```
HTTP Request
    ↓
📊 Controller (Presentation)
    ↓
⚙️ Use Case (Application)
    ↓
💎 Domain Entity (Domain)
    ↓
🔧 Repository Implementation (Infrastructure)
    ↓
Database
```

Dependencies point **inward** toward the domain.

## Key Files to Review

| File | Purpose | What to Notice |
|------|---------|---------------|
| `README.md` | Full documentation | Architectural decisions section |
| `src/application/use-cases/CreateTaskUseCase.ts` | Showcase endpoint | DI, validation, error handling |
| `tests/unit/use-cases/CreateTaskUseCase.test.ts` | Unit tests | No database needed! |
| `src/domain/entities/Task.ts` | Domain entity | Rich business logic |
| `src/infrastructure/di/container.ts` | DI container | Dependency wiring |

## Common Commands

```bash
npm run dev          # Start development server
npm test             # Run tests
npm run build        # Compile TypeScript
npm run lint         # Run ESLint
npm run format       # Format with Prettier
```

## Questions to Ask Yourself

1. Can I add a new repository implementation (e.g., MongoDB) without changing domain code?
2. Can I test business logic without starting a database?
3. Can I understand what the code does by reading the domain layer?
4. Is it easy to add new features (e.g., "CompleteTask" use case)?

If you answered "yes" to all, you understand Clean Architecture! 🎉

## Learn More

See [README.md](README.md) for:
- Complete architectural decisions
- SOLID principles explained
- DDD concepts demonstrated  
- Extensibility examples
