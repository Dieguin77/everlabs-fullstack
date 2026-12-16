import { z } from 'zod';

export const createUserBodySchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  // Asking for ADMIN is only honoured for a logged-in administrator (see CreateUserUseCase).
  role: z.enum(['ADMIN', 'USER']).optional().default('USER'),
});

export const authenticateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Informe a senha atual'),
  newPassword: z.string().min(6, 'A nova senha deve ter pelo menos 6 caracteres'),
});
