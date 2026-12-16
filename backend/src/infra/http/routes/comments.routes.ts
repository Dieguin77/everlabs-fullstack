import { Router } from 'express';
import { CommentsController } from '../controllers/CommentsController.js';
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated.js';
import { validate } from '../../../shared/middlewares/validate.js';
import { createCommentSchema } from '../schemas/comments.schemas.js';
import { idParamSchema, taskIdParamSchema } from '../schemas/common.schemas.js';

// Mounted at "/api" itself, so authentication goes on each route: a router-wide
// middleware would also run for every path mounted after this one.
const commentsRouter = Router();
const commentsController = new CommentsController();

commentsRouter.post(
  '/tasks/:taskId/comments',
  ensureAuthenticated,
  validate(taskIdParamSchema, 'params'),
  validate(createCommentSchema),
  commentsController.create
);

commentsRouter.get(
  '/tasks/:taskId/comments',
  ensureAuthenticated,
  validate(taskIdParamSchema, 'params'),
  commentsController.listByTask
);

commentsRouter.delete(
  '/comments/:id',
  ensureAuthenticated,
  validate(idParamSchema, 'params'),
  commentsController.delete
);

export { commentsRouter };
