const mongoose = require('mongoose');
const config = require('../config/config');
const logger = require('../logger/logger');

async function connectDB() {
  try {
    await mongoose.connect(config.mongo.uri);
    logger.info('MongoDB connected successfully.');
  } catch (err) {
    logger.error('MongoDB connection error: %s', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
