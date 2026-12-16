import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { AppError } from '../../../shared/errors/AppError.js';
import { getJwtSecret } from '../../../shared/jwtSecret.js';

interface ITokenPayload {
  userId: number;
  role: string;
  iat: number;
  exp: number;
  sub: string;
}

export function ensureAuthenticated(
  request: Request,
  response: Response,
  next: NextFunction
): void {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    throw new AppError('Faça login para continuar.', 401);
  }

  const [, token] = authHeader.split(' ');

  let decoded: ITokenPayload;
  try {
    decoded = jwt.verify(token, getJwtSecret()) as unknown as ITokenPayload;
  } catch {
    throw new AppError('Sua sessão expirou. Entre de novo.', 401);
  }

  request.user = {
    id: decoded.userId,
    role: decoded.role
  };

  return next();
}

/** For public routes that behave differently for someone who is logged in. */
export function optionalAuthentication(
  request: Request,
  response: Response,
  next: NextFunction
): void {
  if (!request.headers.authorization) return next();

  return ensureAuthenticated(request, response, next);
}
