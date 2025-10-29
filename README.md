# Fabric Roll Categorization & Allocation System

A full-stack web application for managing fabric rolls, categorization rules, and allocation with consumption tracking.

## 🚀 Tech Stack

### Frontend
- React.js with TypeScript
- Vite
- Tailwind CSS
- Lucide React Icons

### Backend
- Node.js with Express.js
- TypeScript
- Prisma ORM
- MySQL Database
- Zod Validation
- JWT Authentication

## 📋 Features

1. **Fabric Roll Management**
   - Create, read, update, and delete fabric rolls
   - Search and filter rolls by style
   - Unique roll ID validation

2. **Rule Management**
   - Create categorization rules with tolerance ranges
   - Multiple rules per style
   - Auto-generated rule IDs

3. **Categorization**
   - 3-step filtering process:
     - Step 1: Separate by positive/negative shrinkage
     - Step 2: Filter by width tolerance
     - Step 3: Filter by shrinkage tolerance
   - View categorized rolls per rule

4. **Allocation & Consumption**
   - Find available rolls for requirements
   - Balance roll prioritization
   - Roll consumption with length tracking
   - Automatic deletion when length reaches 0

5. **Authentication**
   - User registration and login
   - JWT token-based authentication
   - Protected routes

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- MySQL (v8+)
- npm

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:
```env
DATABASE_URL="mysql://username:password@localhost:3306/fabric_roll_db"
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=your-secret-key
```

Initialize database:
```bash
# Create database in MySQL
CREATE DATABASE fabric_roll_db;

# Generate Prisma client
npm run db:generate

# Run migrations or import SQL
npm run db:migrate
# OR import backend/prisma/fabric_roll_db.sql in HeidiSQL
```

Start backend server:
```bash
npm run dev
```

### Frontend Setup

```bash
npm install
npm run dev
```

## 📁 Project Structure

```
Fabric/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── fabric_roll_db.sql
│   ├── src/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── schemas/
│   │   └── server.ts
│   └── package.json
├── src/
│   ├── screens/
│   ├── components/
│   ├── lib/
│   └── App.tsx
└── package.json
```

## 🔗 API Endpoints

- `GET /api/styles` - Get all styles
- `GET /api/rolls` - Get all rolls
- `POST /api/rolls` - Create roll
- `PUT /api/rolls/:id` - Update roll
- `DELETE /api/rolls/:id` - Delete roll
- `GET /api/rules` - Get all rules
- `POST /api/rules` - Create rule
- `GET /api/allocation/categorize/:ruleId` - Categorize rolls
- `POST /api/allocation/available-rolls` - Find available rolls
- `POST /api/allocation/consume` - Consume roll
- `GET /api/allocation/logs` - Get allocation logs
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

## 📝 Database Schema

- **User**: Authentication
- **Style**: Fabric styles
- **Roll**: Fabric rolls with dimensions
- **Rule**: Categorization rules with tolerances
- **CategorizedRoll**: Snapshot of categorized rolls
- **AllocationLog**: Consumption history

## 🎯 Usage

1. **Create Fabric Rolls**: Add rolls with style, dimensions, and location
2. **Create Rules**: Define tolerance ranges for categorization
3. **Categorize**: Select a rule to see matching rolls
4. **Allocate**: Find available rolls and consume them
5. **Track**: View allocation logs and history

## 📄 License

MIT
