import { Router } from 'express';
import { TasksController } from '../controllers/TasksController.js';
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated.js';
import { ensureAdmin } from '../middlewares/ensureAdmin.js';
import { validate } from '../../../shared/middlewares/validate.js';
import { idParamSchema } from '../schemas/common.schemas.js';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '../schemas/tasks.schemas.js';

const tasksRouter = Router();
const tasksController = new TasksController();

// Todas as rotas precisam de autenticação
tasksRouter.use(ensureAuthenticated);

// Rotas que qualquer usuário autenticado pode acessar
tasksRouter.get('/', tasksController.list);
tasksRouter.get('/:id', validate(idParamSchema, 'params'), tasksController.findById);
tasksRouter.patch(
  '/:id/status',
  validate(idParamSchema, 'params'),
  validate(updateTaskStatusSchema),
  tasksController.updateStatus
);

// Rotas que apenas admin pode acessar
tasksRouter.post('/', ensureAdmin, validate(createTaskSchema), tasksController.create);
tasksRouter.put(
  '/:id',
  ensureAdmin,
  validate(idParamSchema, 'params'),
  validate(updateTaskSchema),
  tasksController.update
);
tasksRouter.delete('/:id', ensureAdmin, validate(idParamSchema, 'params'), tasksController.delete);

export { tasksRouter };
