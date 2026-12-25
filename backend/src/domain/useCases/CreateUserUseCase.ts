import { inject, injectable } from 'tsyringe';
import { User } from '@prisma/client';

import { AppError } from '../../shared/errors/AppError.js';
import { isDemoAccount } from '../../shared/demoAccount.js';
import { IUsersRepository, CreateUserDTO } from '../repositories/IUsersRepository.js';
import { IHashProvider } from '../providers/IHashProvider.js';

@injectable()
export class CreateUserUseCase {
  constructor(
    @inject('UsersRepository')
    private usersRepository: IUsersRepository,

    @inject('HashProvider')
    private hashProvider: IHashProvider
  ) {}

  /**
   * @param requesterId id of the logged-in user, when there is one. Only an administrator
   * other than the public demo account may create another administrator.
   */
  async execute(
    { name, email, password, role }: CreateUserDTO,
    requesterId?: number
  ): Promise<Omit<User, 'password'>> {
    if (role === 'ADMIN') {
      const requester = requesterId ? await this.usersRepository.findById(requesterId) : null;

      if (!requester || requester.role !== 'ADMIN' || isDemoAccount(requester.email)) {
        throw new AppError('Você não pode criar contas de administrador.', 403);
      }
    }

    const userWithSameEmail = await this.usersRepository.findByEmail(email);

    if (userWithSameEmail) {
      throw new AppError('Já existe um usuário com este e-mail.');
    }

    const hashedPassword = await this.hashProvider.generateHash(password);

    const user = await this.usersRepository.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }
}
