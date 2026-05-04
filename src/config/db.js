// Example Database configuration file
// If using mongoose:
import mongoose from 'mongoose';

import logger from '../utils/logger.js';

const connectDB = async () => {
  try {
    const dbUri = process.env.NODE_ENV === 'test' 
      ? process.env.DB_URI_TEST 
      : process.env.DB_URI;

    if (!dbUri) {
      throw new Error('Database URI is not defined');
    }

    const conn = await mongoose.connect(dbUri);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Error connecting to database: ${error.message}`);
    process.exit(1);
  }
};


export default connectDB;
