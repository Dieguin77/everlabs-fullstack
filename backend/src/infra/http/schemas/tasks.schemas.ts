import { z } from 'zod';

const status = z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']);
const date = z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'Data inválida');

// No defaults here: they would also apply to updates and overwrite stored values.
const fields = z.object({
  name: z.string().trim().min(1, 'O nome é obrigatório'),
  description: z.string().optional(),
  startDate: date.optional(),
  endDate: date.optional(),
  priority: z.number().int().min(0).max(10),
  assigneeId: z.number().int().positive().optional(),
});

export const createTaskSchema = fields.extend({ priority: fields.shape.priority.default(0) });
export const updateTaskSchema = fields.partial().extend({ status: status.optional() });
export const updateTaskStatusSchema = z.object({ status });
