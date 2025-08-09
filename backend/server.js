require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');
const bookingRoutes = require('../routes/bookingRoutes');
const contactRoutes = require('../routes/contactRoutes');
const newsletterRoutes = require('../routes/newsletterRoutes');


// Connect to database
connectDB();

const app = express();

// Enhanced CORS configuration
const allowedOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'https://latwal-threads.web.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = `CORS policy: ${origin} not allowed`;
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body parser middleware
app.use(bodyParser.json({ limit: '10kb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10kb' }));

// Security middleware
app.use(helmet());
app.use(xss());
app.use(hpp());
app.use(mongoSanitize());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later'
});
app.use(limiter);

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'API is running'
  });
});

// DEBUG: Load routes one by one
console.log('🔍 Loading contact routes...');
try {
  const contactRoutes = require('./routes/contactRoutes');
  app.use('/api/v1/contact', contactRoutes);
  console.log('✅ Contact routes loaded successfully');
} catch (error) {
  console.error('❌ Contact routes failed:', error.message);
  process.exit(1);
}

console.log('🔍 Loading booking routes...');
try {
  const bookingRoutes = require('./routes/bookingRoutes');
  app.use('/api/v1/bookings', bookingRoutes);
  console.log('✅ Booking routes loaded successfully');
} catch (error) {
  console.error('❌ Booking routes failed:', error.message);
  process.exit(1);
}

console.log('🔍 Loading newsletter routes...');
try {
  const newsletterRoutes = require('./routes/newsletterRoutes');
  app.use('/api/v1/newsletter', newsletterRoutes);
  console.log('✅ Newsletter routes loaded successfully');
} catch (error) {
  console.error('❌ Newsletter routes failed:', error.message);
  process.exit(1);
}

// Handle 404 routes
app.all('*', (req, res, next) => {
  res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server`
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`✅ Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});