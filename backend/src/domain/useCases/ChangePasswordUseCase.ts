import { inject, injectable } from 'tsyringe';
import { IUsersRepository } from '@/domain/repositories/IUsersRepository.js';
import { IHashProvider } from '@/domain/providers/IHashProvider.js';
import { AppError } from '@/shared/errors/AppError.js';
import { isDemoAccount } from '@/shared/demoAccount.js';

interface IChangePasswordDTO {
  userId: number;
  currentPassword: string;
  newPassword: string;
}

@injectable()
export class ChangePasswordUseCase {
  constructor(
    @inject('UsersRepository')
    private usersRepository: IUsersRepository,
    @inject('HashProvider')
    private hashProvider: IHashProvider
  ) {}

  async execute({ userId, currentPassword, newPassword }: IChangePasswordDTO): Promise<void> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado', 404);
    }

    if (isDemoAccount(user.email)) {
      throw new AppError('A senha da conta de demonstração não pode ser alterada.', 403);
    }

    const passwordMatches = await this.hashProvider.compareHash(
      currentPassword,
      user.password
    );

    // 400 and not 401: the session is fine, only the typed password is wrong.
    if (!passwordMatches) {
      throw new AppError('Senha atual incorreta', 400);
    }

    if (newPassword.length < 6) {
      throw new AppError('A nova senha deve ter pelo menos 6 caracteres', 400);
    }

    const hashedPassword = await this.hashProvider.generateHash(newPassword);

    await this.usersRepository.updatePassword(userId, hashedPassword);
  }
}
