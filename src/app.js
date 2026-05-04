import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import routes from './routes/index.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';
import morgan from 'morgan';
import logger from './utils/logger.js';

const app = express();

// 1. Enable CORS (Must be first to handle preflights for all subsequent middleware)
const allowedOrigins = [
  // 'http://localhost:3000',
  // 'http://localhost:5173',
  process.env.CORS_ORIGIN
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  optionsSuccessStatus: 200
}));

// HTTP Request Logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// 2. Set security headers
app.use(helmet());

// 3. Express 5 compatibility fix: req.query is read-only by default in Express 5.
// Older middleware like mongoSanitize and xss-clean try to mutate it, which causes a crash.
app.use((req, res, next) => {
  Object.defineProperty(req, 'query', {
    value: { ...req.query },
    writable: true,
    configurable: true,
    enumerable: true,
  });
  next();
});

// 4. Prevent NoSQL injection
app.use(mongoSanitize());

// 5. Prevent XSS attacks (sanitize user input)
app.use(xss());


// 5. Rate limiting (100 requests per 10 minutes per IP)
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 100,
  message: 'Too many requests from this IP, please try again after 10 minutes'
});
app.use('/api', limiter);

// 6. Prevent HTTP Parameter Pollution
app.use(hpp());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use('/api', routes);

// Base route for health check
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to chasingheights-BackEnd API' });
});

// Error handling middleware
app.use(errorHandler);

export default app;

