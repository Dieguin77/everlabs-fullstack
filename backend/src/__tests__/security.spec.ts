import { beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';

import { CreateUserUseCase } from '@/domain/useCases/CreateUserUseCase.js';
import { ChangePasswordUseCase } from '@/domain/useCases/ChangePasswordUseCase.js';
import { ListCommentsByTaskUseCase } from '@/domain/useCases/ListCommentsByTaskUseCase.js';
import { ensureAuthenticated } from '@/infra/http/middlewares/ensureAuthenticated.js';
import { ALLOWED_UPLOADS, downloadName, storedFileName } from '@/infra/http/uploads.js';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '@/infra/http/schemas/tasks.schemas.js';
import { getJwtSecret } from '@/shared/jwtSecret.js';

const account = (id: number, email: string, role: string) =>
  ({ id, email, role, name: 'x', password: 'hash', createdAt: new Date(), updatedAt: new Date() });

const accounts = [
  account(1, 'admin@demo.com', 'ADMIN'),
  account(2, 'dona@exemplo.com', 'ADMIN'),
  account(3, 'comum@exemplo.com', 'USER'),
];

const users = {
  findById: vi.fn(async (id: number) => accounts.find((a) => a.id === id) ?? null),
  findByEmail: vi.fn(async () => null),
  create: vi.fn(async (data) => account(9, data.email, data.role ?? 'USER')),
  updatePassword: vi.fn(),
};
const hash = { generateHash: vi.fn(async () => 'hash'), compareHash: vi.fn(async () => true) };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('criar administrador', () => {
  const data = { name: 'Novo', email: 'novo@exemplo.com', password: '123456', role: 'ADMIN' };
  const useCase = new CreateUserUseCase(users, hash);

  it.each([
    ['sem login', undefined],
    ['usuário comum', 3],
    ['conta demo (senha pública)', 1],
  ])('recusa: %s', async (_caso, requesterId) => {
    await expect(useCase.execute(data, requesterId)).rejects.toMatchObject({ statusCode: 403 });
    expect(users.create).not.toHaveBeenCalled();
  });

  it('aceita um administrador que não é a conta demo', async () => {
    await expect(useCase.execute(data, 2)).resolves.toMatchObject({ role: 'ADMIN' });
  });

  it('continua aceitando cadastro comum sem login', async () => {
    await expect(useCase.execute({ ...data, role: 'USER' })).resolves.toMatchObject({ role: 'USER' });
  });
});

describe('conta demo', () => {
  it('não troca a senha', async () => {
    const useCase = new ChangePasswordUseCase(users, hash);

    await expect(
      useCase.execute({ userId: 1, currentPassword: 'a', newPassword: 'outrasenha' }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(users.updatePassword).not.toHaveBeenCalled();
  });
});

describe('comentários de uma tarefa', () => {
  const comments = { create: vi.fn(), findById: vi.fn(), listByTask: vi.fn(async () => []), delete: vi.fn() };
  const tasks = {
    create: vi.fn(), findByAssignee: vi.fn(), list: vi.fn(), update: vi.fn(), updateStatus: vi.fn(), delete: vi.fn(),
    findById: vi.fn(async () => ({ id: 5, assigneeId: 2 }) as never),
  };
  const useCase = new ListCommentsByTaskUseCase(comments, tasks);

  it('não mostra os comentários de tarefa alheia', async () => {
    await expect(useCase.execute(5, 3, 'USER')).rejects.toMatchObject({ statusCode: 403 });
    expect(comments.listByTask).not.toHaveBeenCalled();
  });

  it.each([[2, 'USER'], [1, 'ADMIN']])('mostra ao responsável e ao admin (%s %s)', async (userId, role) => {
    await expect(useCase.execute(5, userId, role)).resolves.toEqual([]);
  });
});

describe('token de login', () => {
  const run = (authorization?: string) => () =>
    ensureAuthenticated({ headers: { authorization } } as never, {} as never, vi.fn() as never);

  it('nunca assina com o antigo segredo público', () => {
    vi.stubEnv('JWT_SECRET', '');
    expect(getJwtSecret()).not.toBe('default');
    vi.stubEnv('JWT_SECRET', 'default');
    expect(getJwtSecret()).not.toBe('default');
    vi.unstubAllEnvs();
  });

  it('recusa com 401 um token forjado com "default"', () => {
    const forged = jwt.sign({ userId: 1, role: 'ADMIN' }, 'default');
    expect(run(`Bearer ${forged}`)).toThrow(expect.objectContaining({ statusCode: 401 }));
  });

  it('responde 401, e não 500, sem token', () => {
    expect(run(undefined)).toThrow(expect.objectContaining({ statusCode: 401 }));
  });
});

describe('anexos', () => {
  it('a extensão vem do tipo permitido, nunca do nome enviado', () => {
    expect(storedFileName('text/plain')).toMatch(/^\d+-\d+\.txt$/);
    expect(Object.keys(ALLOWED_UPLOADS)).not.toContain('text/html');
  });

  const asMulter = (name: string) => Buffer.from(name, 'utf8').toString('latin1');

  it('recupera nomes com acento', () => {
    expect(downloadName(asMulter('relatório.PDF'), 'application/pdf')).toBe('relatório.PDF');
    expect(downloadName('foto.jpeg', 'image/jpeg')).toBe('foto.jpeg');
  });

  it('não deixa o download sair com outra extensão', () => {
    expect(downloadName('pagina.html', 'text/plain')).toBe('pagina.html.txt');
  });
});

describe('validação de tarefas', () => {
  it('recusa status inventado e tarefa sem nome', () => {
    expect(updateTaskStatusSchema.safeParse({ status: 'banana' }).success).toBe(false);
    expect(createTaskSchema.safeParse({ priority: 1 }).success).toBe(false);
  });

  it('não zera a prioridade em uma edição parcial', () => {
    expect(updateTaskSchema.parse({ name: 'novo nome' })).toEqual({ name: 'novo nome' });
    expect(createTaskSchema.parse({ name: 'n' }).priority).toBe(0);
  });
});
