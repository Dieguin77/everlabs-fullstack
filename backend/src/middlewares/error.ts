import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors/AppError.js';

// Prisma error codes meaning "the database cannot be reached / answered too slowly".
const DATABASE_UNAVAILABLE_CODES = ['P1001', 'P1002', 'P1008', 'P1017', 'P2024'];

// Prisma error codes caused by the request itself.
const PRISMA_CLIENT_ERRORS: Record<string, [number, string]> = {
  P2003: [400, 'O registro relacionado não existe.'],
  P2025: [404, 'Registro não encontrado.'],
};

type KnownError = Error & { code?: string; status?: number; type?: string };

// Duck-typed on purpose: keeps this middleware free of Prisma and multer imports and easy to unit test.
function isDatabaseUnavailable(error: KnownError): boolean {
  if (error.name === 'PrismaClientInitializationError') return true;

  return (
    error.name === 'PrismaClientKnownRequestError' &&
    typeof error.code === 'string' &&
    DATABASE_UNAVAILABLE_CODES.includes(error.code)
  );
}

/** Errors the client caused: upload limits, broken JSON, missing records. */
function clientError(error: KnownError): [number, string] | undefined {
  if (error.name === 'MulterError') {
    return error.code === 'LIMIT_FILE_SIZE'
      ? [413, 'O arquivo passa do limite de 10 MB.']
      : [400, 'Envio de arquivo inválido.'];
  }

  if (error.name === 'PrismaClientKnownRequestError' && error.code) {
    return PRISMA_CLIENT_ERRORS[error.code];
  }

  // body-parser errors carry a `type` and a 4xx `status`.
  if (error.type && error.status && error.status >= 400 && error.status < 500) {
    return [error.status, error.status === 413 ? 'O conteúdo enviado é grande demais.' : 'Requisição inválida.'];
  }

  return undefined;
}

export function errorHandler(
  error: Error,
  request: Request,
  response: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      status: 'error',
      message: error.message,
    });
  }

  if (error instanceof ZodError) {
    return response.status(400).json({
      status: 'error',
      message: 'Dados inválidos.',
      issues: error.format(),
    });
  }

  const known = clientError(error);
  if (known) {
    const [status, message] = known;
    return response.status(status).json({ status: 'error', message });
  }

  console.error('❌ Error:', error.message);
  console.error('Stack:', error.stack);

  if (isDatabaseUnavailable(error)) {
    return response.status(503).json({
      status: 'error',
      message: 'Banco de dados temporariamente indisponível. Tente novamente em instantes.',
    });
  }

  return response.status(500).json({
    status: 'error',
    message: 'Erro interno do servidor.',
  });
}
