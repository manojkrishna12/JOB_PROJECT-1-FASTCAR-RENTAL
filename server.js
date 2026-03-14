const express = require('express');
const cors = require('cors');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fastcar-rental';

let db;
let usersCollection;
let carsCollection;
let bookingsCollection;
let contactCollection;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'html')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use(express.static(__dirname));

// ==================== CONNECT TO MONGODB ====================

async function connectDB() {
  let retries = 5;
  while (retries > 0) {
    try {
      const client = new MongoClient(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000, // Fail fast if MongoDB is not running
      });
      await client.connect();
      console.log('✅ Connected to MongoDB');

      db = client.db('fastcar-rental');
      usersCollection = db.collection('users');
      carsCollection = db.collection('cars');
      bookingsCollection = db.collection('bookings');
      contactCollection = db.collection('contacts');

      // Create indexes
      await usersCollection.createIndex({ email: 1 }, { unique: true });
      return; // Success — exit retry loop
    } catch (error) {
      retries--;
      console.error(`❌ MongoDB connection failed. Retries left: ${retries}`);
      console.error('   Reason:', error.message);
      console.error('   Make sure MongoDB is running: "mongod" or start MongoDB service');
      if (retries === 0) {
        console.error('🛑 Could not connect to MongoDB after multiple attempts. Exiting.');
        process.exit(1);
      }
      // Wait 3 seconds before retrying
      await new Promise(res => setTimeout(res, 3000));
    }
  }
}

// ==================== USERS ROUTES ====================

// Sign up
app.post('/api/users/signup', async (req, res) => {
  try {
    const { email, password, fullName, phone } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Missing required fields: fullName, email, password' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // ✅ Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      email,
      password: hashedPassword,
      fullName,
      phone: phone || '',
      createdAt: new Date()
    };

    const result = await usersCollection.insertOne(newUser);
    res.status(201).json({ message: 'User registered successfully', userId: result.insertedId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sign in
app.post('/api/users/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await usersCollection.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // ✅ Compare hashed password using bcrypt
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({
      message: 'Sign in successful',
      userId: user._id,
      fullName: user.fullName,
      email: user.email
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user profile
app.get('/api/users/:userId', async (req, res) => {
  try {
    const user = await usersCollection.findOne(
      { _id: new ObjectId(req.params.userId) },
      { projection: { password: 0 } } // Never return password
    );
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CARS ROUTES ====================

// Get all cars
app.get('/api/cars', async (req, res) => {
  try {
    const cars = await carsCollection.find({}).toArray();
    res.json(cars);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get car by ID
app.get('/api/cars/:carId', async (req, res) => {
  try {
    const car = await carsCollection.findOne({ _id: new ObjectId(req.params.carId) });
    if (!car) {
      return res.status(404).json({ error: 'Car not found' });
    }
    res.json(car);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new car (admin)
app.post('/api/cars', async (req, res) => {
  try {
    const { name, type, price, image, seats, fuel, transmission, description } = req.body;

    if (!name || !type || !price) {
      return res.status(400).json({ error: 'Missing required fields: name, type, price' });
    }

    const newCar = {
      name, type, price, image,
      seats, fuel, transmission, description,
      available: true,
      createdAt: new Date()
    };

    const result = await carsCollection.insertOne(newCar);
    res.status(201).json({ message: 'Car added successfully', carId: result.insertedId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update car (admin)
app.put('/api/cars/:carId', async (req, res) => {
  try {
    const { name, type, price, image, seats, fuel, transmission, description } = req.body;
    const result = await carsCollection.updateOne(
      { _id: new ObjectId(req.params.carId) },
      { $set: { name, type, price, image, seats, fuel, transmission, description } }
    );
    if (result.matchedCount === 0) return res.status(404).json({ error: 'Car not found' });
    res.json({ message: 'Car updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete car (admin)
app.delete('/api/cars/:carId', async (req, res) => {
  try {
    const result = await carsCollection.deleteOne({ _id: new ObjectId(req.params.carId) });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Car not found' });
    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



// Create booking
app.post('/api/bookings', async (req, res) => {
  try {
    const { userId, carId, pickupDate, dropoffDate, location, carName } = req.body;

    if (!userId || !carId || !pickupDate || !dropoffDate) {
      return res.status(400).json({ error: 'Missing required fields: userId, carId, pickupDate, dropoffDate' });
    }

    // ✅ Validate dates
    const pickup = new Date(pickupDate);
    const dropoff = new Date(dropoffDate);

    if (isNaN(pickup.getTime()) || isNaN(dropoff.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (dropoff <= pickup) {
      return res.status(400).json({ error: 'Drop-off date must be after pickup date' });
    }

    // ✅ Check if car exists and is available
    let carObjectId;
    try {
      carObjectId = new ObjectId(carId);
    } catch {
      return res.status(400).json({ error: 'Invalid carId format' });
    }

    const car = await carsCollection.findOne({ _id: carObjectId });
    if (!car) {
      return res.status(404).json({ error: 'Car not found' });
    }
    if (!car.available) {
      return res.status(409).json({ error: 'Car is not available for the selected dates' });
    }

    const newBooking = {
      userId: new ObjectId(userId),
      carId: carObjectId,
      carName: carName || car.name,
      pickupDate: pickup,
      dropoffDate: dropoff,
      location: location || '',
      status: 'confirmed',
      createdAt: new Date()
    };

    const result = await bookingsCollection.insertOne(newBooking);
    res.status(201).json({
      message: 'Booking confirmed successfully!',
      bookingId: result.insertedId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user bookings
app.get('/api/bookings/user/:userId', async (req, res) => {
  try {
    const bookings = await bookingsCollection.find({
      userId: new ObjectId(req.params.userId)
    }).toArray();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all bookings (admin)
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await bookingsCollection.find({}).toArray();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CONTACT ROUTES ====================

// Submit contact form
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const newContact = {
      name, email, subject, message,
      createdAt: new Date()
    };

    const result = await contactCollection.insertOne(newContact);
    res.status(201).json({ message: 'Message received! We will reply soon.', contactId: result.insertedId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all contact messages (admin)
app.get('/api/contact', async (req, res) => {
  try {
    const contacts = await contactCollection.find({}).toArray();
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SEED DATA ====================

app.post('/api/seed-cars', async (req, res) => {
  try {
    const sampleCars = [
      {
        name: 'BMW i8', type: 'Sports Car', price: 250,
        image: '/images/bmwi8.jpg', seats: 2, fuel: 'Hybrid',
        transmission: 'Automatic', description: 'High-performance hybrid sports car',
        available: true, createdAt: new Date()
      },
      {
        name: 'Lexus SX350', type: 'Luxury SUV', price: 180,
        image: '/images/Lexus SX350.jpg', seats: 5, fuel: 'Petrol',
        transmission: 'Automatic', description: 'Premium luxury SUV',
        available: true, createdAt: new Date()
      },
      {
        name: 'Ford Everest', type: 'SUV', price: 120,
        image: '/images/fordeverest.jpg', seats: 7, fuel: 'Diesel',
        transmission: 'Automatic', description: 'Spacious and powerful SUV',
        available: true, createdAt: new Date()
      }
    ];

    await carsCollection.deleteMany({});
    const result = await carsCollection.insertMany(sampleCars);
    res.json({ message: 'Sample cars seeded!', count: result.insertedIds.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== START SERVER ====================

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚗 FASTCAR server running on http://localhost:${PORT}`);
  });
});