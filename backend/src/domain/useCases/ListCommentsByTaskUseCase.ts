import { ICommentsRepository } from '@/domain/repositories/ICommentsRepository.js';
import { ITasksRepository } from '@/domain/repositories/ITasksRepository.js';
import { AppError } from '@/shared/errors/AppError.js';
import { inject, injectable } from 'tsyringe';

@injectable()
export class ListCommentsByTaskUseCase {
  constructor(
    @inject('CommentsRepository')
    private commentsRepository: ICommentsRepository,

    @inject('TasksRepository')
    private tasksRepository: ITasksRepository
  ) {}

  /** Admins read any task; other users only the tasks assigned to them. */
  async execute(taskId: number, userId: number, userRole: string) {
    const task = await this.tasksRepository.findById(taskId);

    if (!task) {
      throw new AppError('Tarefa não encontrada', 404);
    }

    if (userRole !== 'ADMIN' && task.assigneeId !== userId) {
      throw new AppError('Você só pode ver comentários das suas tarefas', 403);
    }

    return this.commentsRepository.listByTask(taskId);
  }
}
