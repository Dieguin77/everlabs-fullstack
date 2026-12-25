import { ITask } from '@/domain/entities/interfaces.js';
import { ITasksRepository, IUpdateTaskDTO } from '@/domain/repositories/ITasksRepository.js';
import { AppError } from '@/shared/errors/AppError.js';
import { inject, injectable } from 'tsyringe';

@injectable()
export class UpdateTaskUseCase {
  constructor(
    @inject('TasksRepository')
    private tasksRepository: ITasksRepository
  ) {}

  async execute(id: number, data: IUpdateTaskDTO, userId: number, userRole: string): Promise<ITask> {
    const task = await this.tasksRepository.findById(id);

    if (!task) {
      throw new AppError('Tarefa não encontrada', 404);
    }

    // Apenas admin pode editar qualquer tarefa
    // Usuário normal só pode editar suas próprias tarefas
    if (userRole !== 'ADMIN' && task.assigneeId !== userId) {
      throw new AppError('Você só pode alterar as suas tarefas', 403);
    }

    if (data.priority !== undefined && (data.priority < 0 || data.priority > 10)) {
      throw new AppError('A prioridade deve ficar entre 0 e 10', 400);
    }

    if (data.endDate && data.startDate && new Date(data.endDate) < new Date(data.startDate)) {
      throw new AppError('A data de fim não pode ser anterior à de início', 400);
    }

    // Usuário normal só pode atualizar o status
    if (userRole !== 'ADMIN') {
      const { status, ...rest } = data;
      if (Object.keys(rest).length > 0) {
        throw new AppError('Você só pode alterar o status da tarefa', 403);
      }
    }

    const updatedTask = await this.tasksRepository.update(id, data);

    return updatedTask;
  }
}