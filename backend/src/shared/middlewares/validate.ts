import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';

export const validate = (schema: ZodType, property: 'body' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[property] ?? {});

    if (!result.success) {
      return res.status(400).json({ status: 'error', message: 'Dados inválidos.', errors: result.error.format() });
    }

    // replace with parsed/coerced values
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    req[property] = result.data as any;
    return next();
  };
};
