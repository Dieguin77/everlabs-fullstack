import { ICommentsRepository } from '@/domain/repositories/ICommentsRepository.js';
import { AppError } from '@/shared/errors/AppError.js';
import { inject, injectable } from 'tsyringe';

@injectable()
export class DeleteCommentUseCase {
  constructor(
    @inject('CommentsRepository')
    private commentsRepository: ICommentsRepository
  ) {}

  async execute(commentId: number): Promise<void> {
    const comment = await this.commentsRepository.findById(commentId);

    if (!comment) {
      throw new AppError('Comentário não encontrado', 404);
    }

    await this.commentsRepository.delete(commentId);
  }
}