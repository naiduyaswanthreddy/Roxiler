# Store Rating System

A full-stack web application that allows users to submit ratings (1-5) for stores registered on the platform. The system implements role-based access control with three user roles: System Administrator, Normal User, and Store Owner.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | ExpressJS, TypeScript |
| Database | PostgreSQL with Prisma ORM |
| Frontend | React, Vite, TailwindCSS |
| Authentication | JWT (httpOnly cookies) |

## Project Structure

```
store-rating-system/
├── server/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/     # Auth & validation middleware
│   │   ├── routes/         # API routes
│   │   ├── services/       # Validation schemas
│   │   ├── types/          # TypeScript types
│   │   └── index.ts        # Application entry point
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── package.json
│   └── tsconfig.json
│
└── client/                 # React frontend
    ├── src/
    │   ├── components/     # Reusable UI components
    │   ├── context/        # Auth context provider
    │   ├── pages/          # Route pages
    │   ├── services/       # API client
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    ├── vite.config.ts
    └── tailwind.config.js
```

## Features

### Authentication
- JWT-based authentication with httpOnly cookies
- Secure password hashing with bcrypt
- Role-based route protection

### System Administrator
- Dashboard with statistics (total users, stores, ratings)
- Create/view users with name, email, address, role
- Create/view stores with name, email, address
- Filter users by name, email, address, role
- View store owner ratings

### Normal User
- Sign up with name, email, address, password
- Browse and search stores by name/address
- Submit and update ratings (1-5)
- Update password after login

### Store Owner
- View dashboard with average rating and total ratings
- View list of users who rated their store

## Form Validations

| Field | Validation Rule |
|-------|-----------------|
| Name | 20-60 characters |
| Address | Maximum 400 characters |
| Password | 8-16 characters, at least 1 uppercase letter, 1 special character (!@#$%^&*) |
| Email | Standard email format |
| Rating | Integer 1-5 |

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL (v14+)

### Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE store_rating_db;
```

2. Update the connection string in `server/.env`:
```
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/store_rating_db?schema=public"
```

### Backend Setup

```bash
cd server
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

The backend server will start on `http://localhost:5000`

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | User registration |
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/reset-password | Update password |

### Admin (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/dashboard | Get dashboard stats |
| GET | /api/admin/users | List users (with filter/sort) |
| GET | /api/admin/stores | List stores |
| POST | /api/admin/users | Create new user |
| POST | /api/admin/stores | Create new store |
| GET | /api/admin/users/:id | Get user details |

### Stores (User only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/stores | List stores (with search) |
| POST | /api/stores/ratings | Submit rating |
| PUT | /api/stores/ratings/:storeId | Update rating |

### Owner (Store Owner only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/owner/dashboard | Get owner dashboard |
| GET | /api/owner/ratings | Get all ratings |

## Database Schema

### User
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| email | String | Unique email |
| password | String | Hashed password |
| name | String | Full name (20-60 chars) |
| address | String | Address (max 400 chars) |
| role | Enum | ADMIN, USER, STORE_OWNER |
| createdAt | DateTime | Creation timestamp |

### Store
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| name | String | Store name |
| email | String | Unique email |
| address | String | Store address |
| ownerId | UUID | FK to User |
| createdAt | DateTime | Creation timestamp |

### Rating
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | FK to User |
| storeId | UUID | FK to Store |
| rating | Int | 1-5 rating |
| createdAt | DateTime | Creation timestamp |

## Environment Variables

### Server (.env)
```
PORT=5000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/store_rating_db?schema=public"
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

## License

MIT