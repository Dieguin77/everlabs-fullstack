import type { Request, Response } from 'express';
import { container } from 'tsyringe';
import { CreateCommentUseCase } from '@/domain/useCases/CreateCommentUseCase.js';
import { ListCommentsByTaskUseCase } from '@/domain/useCases/ListCommentsByTaskUseCase.js';
import { DeleteCommentUseCase } from '@/domain/useCases/DeleteCommentUseCase.js';
import type { ICommentsRepository } from '@/domain/repositories/ICommentsRepository.js';
import { AppError } from '@/shared/errors/AppError.js';

export class CommentsController {
  async create(request: Request, response: Response): Promise<Response> {
    const { taskId } = request.params;
    const { content } = request.body;
    const { id: userId, role } = request.user;

    const createComment = container.resolve(CreateCommentUseCase);
    await createComment.execute({ content, taskId: Number(taskId), userId }, role);

    return response.status(201).json({ status: 'success' });
  }

  async listByTask(request: Request, response: Response): Promise<Response> {
    const { taskId } = request.params;
    const { id: userId, role } = request.user;

    const listComments = container.resolve(ListCommentsByTaskUseCase);
    const comments = await listComments.execute(Number(taskId), userId, role);

    return response.json({ status: 'success', data: comments });
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;
    const { id: userId, role } = request.user;

    const commentsRepo = container.resolve<ICommentsRepository>('CommentsRepository');
    const comment = await commentsRepo.findById(Number(id));

    if (!comment) {
      throw new AppError('Comentário não encontrado', 404);
    }

    // Apenas autor do comentário ou admin pode deletar
    if (comment.userId !== userId && role !== 'ADMIN') {
      throw new AppError('Você só pode excluir os seus comentários', 403);
    }

    const deleteComment = container.resolve(DeleteCommentUseCase);
    await deleteComment.execute(Number(id));

    return response.json({ status: 'success', message: 'Comentário excluído' });
  }
}
