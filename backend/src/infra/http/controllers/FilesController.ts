import type { Request, Response } from 'express';
import { container } from 'tsyringe';
import { IFilesRepository } from '@/domain/repositories/IFilesRepository.js';
import { ITasksRepository } from '@/domain/repositories/ITasksRepository.js';
import type { IFile } from '@/domain/entities/interfaces.js';
import { AppError } from '@/shared/errors/AppError.js';
import { downloadName } from '../uploads.js';
import fs from 'fs';

/** What the API shows about a file. The path on the server stays on the server. */
function toPublicFile({ id, name, taskId, userId, createdAt }: IFile) {
  return { id, name, taskId, userId, createdAt };
}

async function findAccessibleTask(taskId: number, userId: number, role: string) {
  const tasksRepository = container.resolve<ITasksRepository>('TasksRepository');
  const task = await tasksRepository.findById(taskId);

  if (!task) {
    throw new AppError('Tarefa não encontrada', 404);
  }

  // Admin can reach any task, user only their assigned tasks
  if (role !== 'ADMIN' && task.assigneeId !== userId) {
    throw new AppError('Você só pode acessar arquivos das suas tarefas', 403);
  }

  return task;
}

export class FilesController {
  async upload(request: Request, response: Response): Promise<Response> {
    const { taskId } = request.params;
    const { id: userId, role } = request.user;

    if (!request.file) {
      throw new AppError('Nenhum arquivo enviado');
    }

    try {
      await findAccessibleTask(Number(taskId), userId, role);
    } catch (error) {
      // Multer already wrote the file: do not keep what was not accepted
      fs.unlinkSync(request.file.path);
      throw error;
    }

    const filesRepository = container.resolve<IFilesRepository>('FilesRepository');

    const file = await filesRepository.create({
      fileName: downloadName(request.file.originalname, request.file.mimetype),
      filePath: request.file.path,
      taskId: Number(taskId),
      uploaderId: userId
    });

    return response.status(201).json({
      status: 'success',
      data: toPublicFile(file)
    });
  }

  async listByTask(request: Request, response: Response): Promise<Response> {
    const { taskId } = request.params;
    const { id: userId, role } = request.user;

    await findAccessibleTask(Number(taskId), userId, role);

    const filesRepository = container.resolve<IFilesRepository>('FilesRepository');
    const files = await filesRepository.listByTask(Number(taskId));

    return response.json({
      status: 'success',
      data: files.map(toPublicFile)
    });
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;
    const { id: userId, role } = request.user;

    const filesRepository = container.resolve<IFilesRepository>('FilesRepository');
    const file = await filesRepository.findById(Number(id));

    if (!file) {
      throw new AppError('Arquivo não encontrado', 404);
    }

    // Only admin or file uploader can delete
    if (role !== 'ADMIN' && file.userId !== userId) {
      throw new AppError('Você só pode excluir os seus arquivos', 403);
    }

    // Delete physical file
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (err) {
      console.error('Error deleting file:', err);
    }

    await filesRepository.delete(Number(id));

    return response.json({
      status: 'success',
      message: 'Arquivo excluído'
    });
  }

  async download(request: Request, response: Response): Promise<void> {
    const { id } = request.params;
    const { id: userId, role } = request.user;

    const filesRepository = container.resolve<IFilesRepository>('FilesRepository');
    const file = await filesRepository.findById(Number(id));

    if (!file) {
      throw new AppError('Arquivo não encontrado', 404);
    }

    await findAccessibleTask(file.taskId, userId, role);

    if (!fs.existsSync(file.path)) {
      // Free hosting: the disk is wiped on every deploy and restart
      throw new AppError('O arquivo não está mais no servidor', 404);
    }

    // Always as an attachment, never rendered by the browser
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.download(file.path, file.name);
  }
}
