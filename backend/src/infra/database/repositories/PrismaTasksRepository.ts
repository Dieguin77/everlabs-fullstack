import { ITask } from '@/domain/entities/interfaces.js';
import { TaskStatus } from '@/domain/entities/types.js';
import { ICreateTaskDTO, ITasksRepository, IUpdateTaskDTO } from '@/domain/repositories/ITasksRepository.js';
import { prisma } from '../prisma.js';
import { toApiComment } from '../mappers/commentMapper.js';

export class PrismaTasksRepository implements ITasksRepository {
  async create(data: ICreateTaskDTO): Promise<ITask> {
    return prisma.task.create({
      data: {
        name: data.name,
        description: data.description,
        priority: data.priority,
        assigneeId: data.assigneeId,
        status: 'TODO',
        ...(data.startDate && { startDate: data.startDate }),
        ...(data.endDate && { endDate: data.endDate }),
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } }
      }
    });
  }

  async findById(id: number): Promise<ITask | null> {
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        tags: {
          include: {
            tag: true
          }
        },
        files: true
      }
    });

    if (!task) return null;

    const result = { ...task, comments: task.comments.map((comment) => toApiComment(comment)) };

    return result;
  }

  async findByAssignee(assigneeId: number): Promise<ITask[]> {
    return prisma.task.findMany({
      where: {
        assigneeId
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            comments: true,
            files: true,
            tags: true
          }
        }
      }
    });
  }

  async list(): Promise<ITask[]> {
    return prisma.task.findMany({
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            comments: true,
            files: true,
            tags: true
          }
        }
      }
    });
  }

  async update(id: number, data: IUpdateTaskDTO): Promise<ITask> {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }

  async updateStatus(id: number, status: TaskStatus): Promise<ITask> {
    return prisma.task.update({
      where: { id },
      data: { status },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }

  async delete(id: number): Promise<void> {
    await prisma.task.delete({
      where: { id }
    });
  }
}