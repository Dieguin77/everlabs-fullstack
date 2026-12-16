import { z } from 'zod';

const id = z.coerce.number().int().positive();

export const idParamSchema = z.object({ id });
export const taskIdParamSchema = z.object({ taskId: id });
export const taskTagParamSchema = z.object({ taskId: id, tagId: id });
