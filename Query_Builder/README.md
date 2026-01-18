# Query Builder Platform

A secure, production-ready web application that enables users to build, execute, and manage database queries through a visual interface with role-based access control, audit logging, and export capabilities.

## Architecture

- **Frontend**: React 18 + TypeScript + Redux Toolkit + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Databases**: PostgreSQL (System & Client databases)
- **Testing**: Jest + fast-check (property-based testing) + React Testing Library

## Project Structure

```
query-builder-platform/
├── packages/
│   ├── backend/          # Express.js API server
│   └── frontend/         # React application
├── docker/               # Database initialization scripts
├── docker-compose.yml    # Database containers
└── package.json          # Monorepo configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- npm 9+

### Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Start the databases:
```bash
docker-compose up -d
```

3. Copy environment files:
```bash
cp .env.example .env
cp packages/backend/.env.example packages/backend/.env
cp packages/frontend/.env.example packages/frontend/.env
```

4. Update the environment variables with your database credentials.

### Development

Start both frontend and backend in development mode:
```bash
npm run dev
```

Or start them individually:
```bash
# Backend only
npm run dev:backend

# Frontend only  
npm run dev:frontend
```

### Testing

Run all tests:
```bash
npm test
```

Run tests for specific workspace:
```bash
npm run test:backend
npm run test:frontend
```

### Building

Build both applications:
```bash
npm run build
```

## Database Setup

The application uses two separate PostgreSQL databases:

1. **System Database** (Port 5432): Stores application metadata, users, roles, and audit logs
2. **Client Database** (Port 5433): Contains business data that users query against

### Test Databases

For testing, additional database containers are available:
```bash
docker-compose --profile test up -d
```

## Features

- **Visual Query Builder**: Drag-and-drop interface for building complex queries
- **Role-Based Access Control**: Hierarchical permissions for tables and columns
- **Secure Query Execution**: Prisma ORM prevents SQL injection attacks
- **Export Capabilities**: CSV and Excel export with role-based limits
- **Audit Logging**: Comprehensive logging of all system activities
- **Property-Based Testing**: Extensive test coverage using fast-check library

## Development Guidelines

### Code Quality

- TypeScript strict mode enabled
- ESLint and Prettier configured
- Comprehensive test coverage required
- Property-based testing for core logic

### Testing Strategy

- **Unit Tests**: Specific examples and edge cases
- **Property-Based Tests**: Universal properties across all inputs
- **Integration Tests**: End-to-end workflows
- **Performance Tests**: Large dataset handling

### Security

- JWT authentication with refresh tokens
- Rate limiting on all endpoints
- Input validation with Zod schemas
- No raw SQL execution (Prisma only)
- Comprehensive audit logging

## Contributing

1. Follow the existing code style and conventions
2. Write tests for all new functionality
3. Update documentation as needed
4. Ensure all tests pass before submitting

## License

This project is proprietary software. All rights reserved.