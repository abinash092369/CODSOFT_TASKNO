import { Request, Response, NextFunction } from 'express';
import logger from '../logger/logger';
import { AppError } from '../errors/appErrors';

function globalErrorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log all errors
  logger.error(`${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`, err);

  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      stack: err.stack,
      error: err
    });
  } else {
    // Production Mode: don't leak implementation details for non-operational errors
    if (err.isOperational) {
      res.status(err.statusCode).json({
        status: err.status,
        message: err.message
      });
    } else {
      res.status(500).json({
        status: 'error',
        message: 'Something went wrong on the server'
      });
    }
  }
}

export default globalErrorHandler;
