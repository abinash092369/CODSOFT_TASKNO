import { Request, Response, NextFunction } from 'express';
import logger from '../logger/logger';

function loggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(
      `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms - ${req.ip}`
    );
  });
  next();
}

export default loggingMiddleware;
