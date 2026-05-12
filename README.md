# backendtest

This project was created with, a modern TypeScript stack that combines Nestjs, TRPC, and more.

## Features

- **TypeScript** - For type safety and improved developer experience
- **tRPC** - End-to-end type-safe APIs
- **Bun** - Runtime environment
- **ORM** - TypeScript-first ORM
- **PostgreSQL** - Database engine
- **Turborepo** - Optimized monorepo build system
- **Docker** - Containerized development and deployment

## Getting Started

### Option 1: Docker (Recommended)

The easiest way to run the entire application with Docker:

1. **Make sure Docker and Docker Compose are installed**

2. **Build and start all services:**
   ```bash
   bun run docker:up
   ```
   
   Or run in detached mode:
   ```bash
   bun run docker:up:detached
   ```

3. **The application will be available at:**
   - API Server: http://localhost:3000
   - Database: localhost:5432

4. **View logs:**
   ```bash
   bun run docker:logs
   ```

5. **Stop all services:**
   ```bash
   bun run docker:down
   ```

### Option 2: Local Development

If you prefer to run without Docker:

1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Start PostgreSQL** (either locally installed or via Docker):
   ```bash
   bun run db:start  # Uses Docker for DB only
   ```

3. **Start the development server:**
   ```bash
   bun run dev:server
   ```

## Database Setup

This project uses PostgreSQL with typeorm.

1. Make sure you have a PostgreSQL database set up.
2. Update your `apps/server/.env` file with your PostgreSQL connection details.

3. Apply the schema to your database:

```bash
bun run db:push
```

## Running the Application

### Development Mode

To start all applications in development mode:

```bash
bun run dev
```

To start only the server:

```bash
bun run dev:server
```

The API server will be running at [http://localhost:3000](http://localhost:3000).

### Production Build

To build all applications:

```bash
bun run build
```

## API Endpoints

This e-commerce API provides the following endpoints via tRPC:

### Users
- **Create User**: `POST /trpc/createUser`
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "address": "123 Main St" // optional
  }
  ```

### Products
- **Create Product**: `POST /trpc/createProduct`
  ```json
  {
    "name": "Product Name",
    "price": 29.99,
    "description": "Product description", // optional
    "category": "electronics",
    "stock": 100
  }
  ```

- **Adjust Product**: `POST /trpc/adjustProduct`
  ```json
  {
    "id": "product-id",
    "price": 24.99, // optional
    "stock": 50, // optional
    "name": "Updated Name", // optional
    "description": "Updated description" // optional
  }
  ```

- **Get Product Status**: `GET /trpc/getProductStatus?input={"productId":"product-id"}`

### Transactions
- **Get Transactions**: `GET /trpc/getTransactions?input={"limit":10,"offset":0,"status":"completed","userId":"user-id"}`

- **Create Transaction (Purchase)**: `POST /trpc/createTransaction`
  ```json
  {
    "userId": "user-id",
    "productId": "product-id",
    "quantity": 2
  }
  ```

### Health Check
- **Health Check**: `GET /trpc/healthCheck`

## Project Structure

```
backendtest/
├── apps/
│   └── server/      # Backend API (Nestjs, TRPC)
├── packages/
│   ├── api/         # API layer / business logic
│   ├── config/      # Shared TypeScript configuration
│   ├── db/          # Database schema & queries
│   └── env/         # Environment variables
```

## Available Scripts

### Docker Scripts
- `bun run docker:build`: Build Docker images
- `bun run docker:up`: Start all services (database + API)
- `bun run docker:up:detached`: Start all services in background
- `bun run docker:down`: Stop all services
- `bun run docker:logs`: View logs from all services
- `bun run docker:restart`: Restart all services
- `bun run docker:clean`: Stop and remove all containers, volumes, and images

### Development Scripts
- `bun run dev`: Start all applications in development mode
- `bun run build`: Build all applications
- `bun run dev:server`: Start only the server
- `bun run check-types`: Check TypeScript types across all apps

### Database Scripts (Local PostgreSQL)
- `bun run db:push`: Push schema changes to database
- `bun run db:studio`: Open database studio UI
- `bun run db:start`: Start database container only
- `bun run db:stop`: Stop database container
- `bun run db:down`: Stop and remove database container

## Environment Variables

Create a `.env` file in `apps/server/` with the following variables:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/backendtest"

# CORS
CORS_ORIGIN="http://localhost:3000"
```

## Database Models

The application includes the following database entities:

### User Entity
- `id` (UUID, Primary Key)
- `name` (String, Required)
- `email` (String, Required, Unique)
- `address` (String, Optional)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Product Entity
- `id` (UUID, Primary Key)
- `name` (String, Required)
- `price` (Decimal, Required)
- `description` (Text, Optional)
- `category` (String, Required)
- `stock` (Integer, Default: 0)
- `status` (Enum: active, inactive, out_of_stock, discontinued)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Transaction Entity
- `id` (UUID, Primary Key)
- `amount` (Decimal, Required)
- `quantity` (Integer, Default: 1)
- `status` (Enum: pending, completed, failed, cancelled, refunded)
- `type` (Enum: purchase, refund, adjustment)
- `notes` (Text, Optional)
- `userId` (UUID, Foreign Key to User)
- `productId` (UUID, Foreign Key to Product)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Database Setup Steps

1. **Start the PostgreSQL database:**
   ```bash
   bun run db:start
   ```

2. **The database will automatically create tables** when you start the server (TypeORM synchronize is enabled for development).

3. **Optional: View database in a GUI:**
   ```bash
   bun run db:studio
   ```
