# SPIMS - Spare Parts Inventory Management System

A comprehensive web-based application for digitizing and streamlining spare parts inventory management for maintenance teams.

## Technology Stack

- **Frontend**: React 18 with Vite
- **Backend**: Node.js with Express.js
- **Database**: MySQL 8.0
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Containerization**: Docker & Docker Compose

## Features

### User Authentication (FR1)
- Secure user registration and login
- Password hashing with bcrypt (10 salt rounds)
- JWT-based session management

### Role-Based Access Control (FR2)
- **Admin Role**: Full system access
  - Manage all spare parts (CRUD)
  - Manage user accounts
  - Generate and view all reports
  - View audit logs
- **Staff Role**: Limited access
  - Search for parts
  - Request parts
  - View/download own reports only

### Spare Parts Management (FR3) - Admin Only
- Add new spare parts with comprehensive details
- View all parts in searchable table
- Update part details and stock levels
- Delete parts from inventory

### Part Search and Request (FR4) - Staff
- Search by part name, ID, or description
- Display part availability
- Request parts (reduces stock, logs transaction)

### Reporting System (FR5)
- **Daily Report**: All parts issued/returned on a specific date
- **Monthly Report**: Inventory summary, most used parts, low-stock alerts
- Exportable in CSV and PDF formats
- Role-based report access

### Audit Logging (FR6)
- Log all user login attempts (success and failure)
- Log all CRUD operations on inventory and user data
- Admin-only access to view audit logs
- Includes timestamps, user info, and action details

## Project Structure

```
spims/
├── backend/
│   ├── config/
│   │   ├── database.js          # Database connection pool
│   │   └── init-db.js          # Database initialization
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication middleware
│   │   └── roleCheck.js        # Role-based authorization
│   ├── routes/
│   │   ├── auth.js             # Authentication routes
│   │   ├── users.js            # User management routes
│   │   ├── parts.js            # Parts management routes
│   │   ├── transactions.js     # Transaction routes
│   │   ├── reports.js          # Report generation routes
│   │   └── auditLogs.js        # Audit log routes
│   ├── seeds/
│   │   ├── 01_users.js         # User seed data
│   │   ├── 02_parts.js         # Parts seed data
│   │   ├── 03_transactions.js  # Transaction seed data
│   │   ├── 04_audit_logs.js    # Audit log seed data
│   │   ├── run-seeds.js         # Run all seeds
│   │   └── reset-and-seed.js   # Reset and seed database
│   ├── utils/
│   │   ├── auditLogger.js      # Audit logging utility
│   │   └── logger.js           # Winston logger
│   └── server.js               # Express server
├── frontend/
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── context/            # React Context (Auth)
│   │   ├── services/           # API service
│   │   └── App.jsx             # Main App component
│   └── package.json
├── docker-compose.yml          # Docker Compose configuration
└── README.md
```

## Prerequisites

- Node.js 18+ and npm
- MySQL 8.0+ (or use Docker)
- Docker and Docker Compose (optional, for containerized deployment)

## Installation & Setup

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   cd royya
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Initialize database and seed data**
   ```bash
   docker-compose exec backend node config/init-db.js
   docker-compose exec backend npm run seed:reset
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Option 2: Manual Setup

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database credentials:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=spims_db
   DB_PORT=3306
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_EXPIRES_IN=24h
   PORT=5000
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Create MySQL database**
   ```sql
   CREATE DATABASE spims_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

5. **Initialize database tables**
   ```bash
   node config/init-db.js
   ```

6. **Seed database with sample data**
   ```bash
   npm run seed:reset
   ```

7. **Start backend server**
   ```bash
   npm run dev
   # or
   npm start
   ```

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000

## Demo Accounts

### Admin Account
- **Username**: `admin1`
- **Password**: `Admin@123`

### Staff Account
- **Username**: `staff1`
- **Password**: `Staff@123`

Additional accounts:
- Admin: `admin2`, `admin3` (same password)
- Staff: `staff2` through `staff8` (same password)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Parts
- `GET /api/parts` - Get all parts (all users)
- `GET /api/parts/:id` - Get part by ID (all users)
- `GET /api/parts/search?query=` - Search parts (all users)
- `POST /api/parts` - Create part (Admin only)
- `PUT /api/parts/:id` - Update part (Admin only)
- `DELETE /api/parts/:id` - Delete part (Admin only)

### Transactions
- `POST /api/transactions/request` - Request part (Staff only)
- `GET /api/transactions` - Get transactions (Admin: all, Staff: own)

### Reports
- `GET /api/reports/daily?date=&format=csv|pdf` - Daily report
- `GET /api/reports/monthly?month=&year=&format=csv|pdf` - Monthly report

### Audit Logs (Admin only)
- `GET /api/audit-logs` - Get audit logs with filters and pagination

## Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT-based authentication
- ✅ Role-based access control middleware
- ✅ Parameterized SQL queries (SQL injection prevention)
- ✅ Input validation (express-validator)
- ✅ CORS configuration
- ✅ Rate limiting on authentication endpoints
- ✅ Environment variables for sensitive data

## Database Schema

### Users Table
- `user_id` (PK, Auto Increment)
- `username` (Unique)
- `password_hash`
- `role` (Admin/Staff)
- `created_at`, `updated_at`

### Parts Table
- `part_id` (PK, Auto Increment)
- `name`
- `description`
- `quantity`
- `location`
- `created_at`, `updated_at`

### Transactions Table
- `transaction_id` (PK, Auto Increment)
- `part_id` (FK)
- `user_id` (FK)
- `transaction_type` (issued/returned)
- `quantity`
- `transaction_date`
- `notes`

### AuditLogs Table
- `log_id` (PK, Auto Increment)
- `user_id` (FK, nullable)
- `action_type`
- `entity_type`
- `entity_id` (nullable)
- `details` (JSON)
- `timestamp`

## Seed Data

The seed scripts generate:
- **10+ users**: 3 admins, 8 staff members
- **50+ spare parts**: Diverse industrial parts across multiple categories
- **100+ transactions**: Realistic transaction history over 3 months
- **150+ audit logs**: Complete audit trail including logins and CRUD operations

To reset and reseed:
```bash
npm run seed:reset
```

## Development

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Run seed scripts
- `npm run seed:reset` - Reset database and run seeds

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Production Deployment

1. **Set environment variables** for production
2. **Build frontend**: `cd frontend && npm run build`
3. **Use Docker Compose** for containerized deployment
4. **Configure HTTPS** for production
5. **Update JWT_SECRET** to a strong random value
6. **Configure database backups**

## Testing

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Admin can manage parts (CRUD)
- [ ] Admin can manage users
- [ ] Staff can search parts
- [ ] Staff can request parts
- [ ] Stock updates correctly on part request
- [ ] Reports generate correctly (daily/monthly)
- [ ] CSV/PDF export works
- [ ] Audit logs capture all actions
- [ ] Role-based access control works correctly

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists: `CREATE DATABASE spims_db;`

### Port Already in Use
- Change ports in `.env` (backend) or `vite.config.js` (frontend)
- Or stop the service using the port

### CORS Errors
- Verify `CORS_ORIGIN` in backend `.env` matches frontend URL
- Check browser console for specific CORS errors

## License

This project is for academic purposes.

## Author

Developed for academic project - Final Demo: 05/12/2025

## Support

For issues or questions, please refer to the project documentation or contact the development team.

