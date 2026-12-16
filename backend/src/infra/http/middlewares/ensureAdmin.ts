import type { Request, Response, NextFunction } from 'express';

import { AppError } from '../../../shared/errors/AppError.js';

export function ensureAdmin(
  request: Request,
  response: Response,
  next: NextFunction
): void {
  const { user } = request;

  if (!user) {
    throw new AppError('Faça login para continuar.', 401);
  }

  if (user.role !== 'ADMIN') {
    throw new AppError('Apenas administradores podem fazer isso.', 403);
  }

  return next();
}
