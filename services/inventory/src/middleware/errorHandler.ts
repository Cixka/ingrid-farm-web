import { Request, Response, NextFunction } from 'express';
import { AppError, createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('inventory-error-handler');

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { message: err.message, ...(err as any).errors ? { errors: (err as any).errors } : {} },
    });
  }
  logger.error('Unexpected error', err, { path: req.path, method: req.method });
  res.status(500).json({ error: { message: 'Internal server error' } });
}
