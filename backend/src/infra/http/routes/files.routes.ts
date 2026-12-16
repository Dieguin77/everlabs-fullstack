import { Router } from 'express';
import multer from 'multer';
import { FilesController } from '../controllers/FilesController.js';
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated.js';
import { validate } from '../../../shared/middlewares/validate.js';
import { AppError } from '../../../shared/errors/AppError.js';
import { idParamSchema, taskIdParamSchema } from '../schemas/common.schemas.js';
import { ALLOWED_UPLOADS, UPLOADS_DIR, storedFileName } from '../uploads.js';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, storedFileName(file.mimetype));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype in ALLOWED_UPLOADS) {
      cb(null, true);
    } else {
      cb(new AppError('Tipo de arquivo não permitido. Envie imagem, PDF, Word, Excel, TXT ou CSV.'));
    }
  }
});

const filesRouter = Router();
const filesController = new FilesController();

// All routes require authentication
filesRouter.use(ensureAuthenticated);

// @route   POST /api/files/tasks/:taskId
// @desc    Upload a file to a task
// @access  Private (Admin or Task Assignee)
filesRouter.post('/tasks/:taskId', validate(taskIdParamSchema, 'params'), upload.single('file'), filesController.upload);

// @route   GET /api/files/tasks/:taskId
// @desc    List all files for a task
// @access  Private (Admin or Task Assignee)
filesRouter.get('/tasks/:taskId', validate(taskIdParamSchema, 'params'), filesController.listByTask);

// @route   GET /api/files/:id/download
// @desc    Download a file (the only way to read an attachment: uploads/ is not public)
// @access  Private (Admin or Task Assignee)
filesRouter.get('/:id/download', validate(idParamSchema, 'params'), filesController.download);

// @route   DELETE /api/files/:id
// @desc    Delete a file
// @access  Private (Admin or File Uploader)
filesRouter.delete('/:id', validate(idParamSchema, 'params'), filesController.delete);

export { filesRouter };
