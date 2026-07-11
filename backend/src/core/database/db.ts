import mongoose from 'mongoose';
import config from '../config/config';
import logger from '../logger/logger';

async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(config.mongo.uri);
    logger.info('MongoDB connected successfully.');
  } catch (err: any) {
    logger.error('MongoDB connection error: %s', err.message);
    process.exit(1);
  }
}

export default connectDB;
