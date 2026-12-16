import type { Request, Response } from 'express';
import { container } from 'tsyringe';
import { ITagsRepository } from '@/domain/repositories/ITagsRepository.js';
import { ITasksRepository } from '@/domain/repositories/ITasksRepository.js';

export class TagsController {
  async create(request: Request, response: Response): Promise<Response> {
    const { name } = request.body;

    const tagsRepository = container.resolve<ITagsRepository>('TagsRepository');
    
    // Check if tag already exists
    const existingTag = await tagsRepository.findByName(name);
    if (existingTag) {
      return response.status(400).json({
        status: 'error',
        message: 'Já existe uma etiqueta com este nome'
      });
    }

    const tag = await tagsRepository.create({ name });

    return response.status(201).json({
      status: 'success',
      data: tag
    });
  }

  async list(request: Request, response: Response): Promise<Response> {
    const tagsRepository = container.resolve<ITagsRepository>('TagsRepository');
    const tags = await tagsRepository.list();

    return response.json({
      status: 'success',
      data: tags
    });
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;

    const tagsRepository = container.resolve<ITagsRepository>('TagsRepository');
    const tag = await tagsRepository.findById(Number(id));

    if (!tag) {
      return response.status(404).json({
        status: 'error',
        message: 'Etiqueta não encontrada'
      });
    }

    await tagsRepository.delete(Number(id));

    return response.json({
      status: 'success',
      message: 'Etiqueta excluída'
    });
  }

  async addToTask(request: Request, response: Response): Promise<Response> {
    const { taskId, tagId } = request.params;
    const { id: userId, role } = request.user;

    const tagsRepository = container.resolve<ITagsRepository>('TagsRepository');
    const tasksRepository = container.resolve<ITasksRepository>('TasksRepository');

    const task = await tasksRepository.findById(Number(taskId));
    if (!task) {
      return response.status(404).json({
        status: 'error',
        message: 'Tarefa não encontrada'
      });
    }

    // Check permission
    if (role !== 'ADMIN' && task.assigneeId !== userId) {
      return response.status(403).json({
        status: 'error',
        message: 'Você só pode etiquetar as suas tarefas'
      });
    }

    const tag = await tagsRepository.findById(Number(tagId));
    if (!tag) {
      return response.status(404).json({
        status: 'error',
        message: 'Etiqueta não encontrada'
      });
    }

    try {
      await tagsRepository.addToTask(Number(taskId), Number(tagId));
    } catch (error) {
      return response.status(400).json({
        status: 'error',
        message: 'A tarefa já tem esta etiqueta'
      });
    }

    return response.status(201).json({
      status: 'success',
      message: 'Etiqueta adicionada'
    });
  }

  async removeFromTask(request: Request, response: Response): Promise<Response> {
    const { taskId, tagId } = request.params;
    const { id: userId, role } = request.user;

    const tagsRepository = container.resolve<ITagsRepository>('TagsRepository');
    const tasksRepository = container.resolve<ITasksRepository>('TasksRepository');

    const task = await tasksRepository.findById(Number(taskId));
    if (!task) {
      return response.status(404).json({
        status: 'error',
        message: 'Tarefa não encontrada'
      });
    }

    // Check permission
    if (role !== 'ADMIN' && task.assigneeId !== userId) {
      return response.status(403).json({
        status: 'error',
        message: 'Você só pode alterar etiquetas das suas tarefas'
      });
    }

    try {
      await tagsRepository.removeFromTask(Number(taskId), Number(tagId));
    } catch (error) {
      return response.status(404).json({
        status: 'error',
        message: 'A tarefa não tem esta etiqueta'
      });
    }

    return response.json({
      status: 'success',
      message: 'Etiqueta removida'
    });
  }

  async listByTask(request: Request, response: Response): Promise<Response> {
    const { taskId } = request.params;
    const { id: userId, role } = request.user;

    const tagsRepository = container.resolve<ITagsRepository>('TagsRepository');
    const tasksRepository = container.resolve<ITasksRepository>('TasksRepository');

    const task = await tasksRepository.findById(Number(taskId));
    if (!task) {
      return response.status(404).json({
        status: 'error',
        message: 'Tarefa não encontrada'
      });
    }

    // Check permission
    if (role !== 'ADMIN' && task.assigneeId !== userId) {
      return response.status(403).json({
        status: 'error',
        message: 'Você só pode ver etiquetas das suas tarefas'
      });
    }

    const tags = await tagsRepository.listByTask(Number(taskId));

    return response.json({
      status: 'success',
      data: tags
    });
  }
}
