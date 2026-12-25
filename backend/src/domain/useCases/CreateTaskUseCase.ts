import { ITask } from '@/domain/entities/interfaces.js';
import { ITasksRepository, ICreateTaskDTO } from '@/domain/repositories/ITasksRepository.js';
import { AppError } from '@/shared/errors/AppError.js';
import { inject, injectable } from 'tsyringe';

@injectable()
export class CreateTaskUseCase {
  constructor(
    @inject('TasksRepository')
    private tasksRepository: ITasksRepository
  ) {}

  async execute(data: ICreateTaskDTO): Promise<ITask> {
    if (data.priority < 0 || data.priority > 10) {
      throw new AppError('A prioridade deve ficar entre 0 e 10', 400);
    }

    if (data.endDate && data.startDate && new Date(data.endDate) < new Date(data.startDate)) {
      throw new AppError('A data de fim não pode ser anterior à de início', 400);
    }

    const task = await this.tasksRepository.create(data);

    return task;
  }
}