# FASTCAR Rental - MongoDB Integration Setup Guide

## Installation Steps

### 1. Install Node.js Dependencies
```bash
npm install
```

### 2. Start MongoDB
Make sure MongoDB is running:
```bash
# If using local MongoDB, start the service:
mongod
```

### 3. Configure Environment (if needed)
Edit `.env` file:
```
MONGODB_URI=mongodb://localhost:27017/fastcar-rental
PORT=5000
JWT_SECRET=your_jwt_secret_key_change_this
NODE_ENV=development
```

### 4. Start the Server
```bash
npm start
```
Server will run on `http://localhost:5000`

### 5. Seed Sample Cars (Optional)
Once server is running, call this endpoint:
```
POST http://localhost:5000/api/seed-cars
```

## API Endpoints

### Users
- `POST /api/users/signup` - Create new account
- `POST /api/users/signin` - Sign in
- `GET /api/users/:userId` - Get user profile

### Cars
- `GET /api/cars` - Get all cars
- `GET /api/cars/:carId` - Get specific car
- `POST /api/cars` - Add new car (admin)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get all bookings
- `GET /api/bookings/user/:userId` - Get user's bookings

### Contact
- `POST /api/contact` - Submit contact form
- `GET /api/contact` - Get all messages (admin)

## Frontend Integration

The signup.html and contact.html now connect to MongoDB via the backend API.

**Features:**
- User registration with email validation
- User sign-in with localStorage
- Contact form submissions saved to database
- Real-time error/success messages

## Database Collections

1. **users** - Stores user accounts
2. **cars** - Stores vehicle information
3. **bookings** - Stores rental bookings
4. **contacts** - Stores contact form messages

## Development Tools

- Use `npm run dev` for development with auto-reload (requires nodemon)
- Check MongoDB collections using MongoDB Compass

## Next Steps

1. Hash passwords in production (use bcryptjs)
2. Add JWT authentication
3. Implement booking payment processing
4. Add more validation rules
5. Create admin dashboard
