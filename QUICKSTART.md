# Quick Start Guide

## Quick Setup (5 minutes)

### Using Docker (Easiest)

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

2. **Initialize and seed database**
   ```bash
   docker-compose exec backend node config/init-db.js
   docker-compose exec backend npm run seed:reset
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api/health

4. **Login with demo accounts**
   - Admin: `admin1` / `Admin@123`
   - Staff: `staff1` / `Staff@123`

### Manual Setup

#### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MySQL credentials
node config/init-db.js
npm run seed:reset
npm run dev
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Testing the Application

### As Admin:
1. Login with `admin1` / `Admin@123`
2. Navigate to "Parts Management" - Add/Edit/Delete parts
3. Navigate to "Users Management" - Manage user accounts
4. Navigate to "Reports" - Generate daily/monthly reports
5. Navigate to "Audit Logs" - View system activity

### As Staff:
1. Login with `staff1` / `Staff@123`
2. Navigate to "Search Parts" - Search and request parts
3. Navigate to "My Transactions" - View your transaction history
4. Navigate to "My Reports" - Generate your own reports

## Common Issues

**Database connection error?**
- Make sure MySQL is running
- Check credentials in `.env` file
- Verify database exists: `CREATE DATABASE spims_db;`

**Port already in use?**
- Change port in `.env` (backend) or `vite.config.js` (frontend)
- Or stop the service using the port

**CORS errors?**
- Verify `CORS_ORIGIN` in backend `.env` matches frontend URL
- Default: `http://localhost:3000`

## Next Steps

- Review the full [README.md](README.md) for detailed documentation
- Customize seed data in `backend/seeds/` directory
- Configure production environment variables
- Set up HTTPS for production deployment

