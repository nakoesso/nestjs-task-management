import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { UsersRepository } from './users.repository';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { PasswordHasher } from '@nestjs/authentication';
import { SignInDto } from './dto/sign-in.dto';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly jwtService: JwtService,
  ) {}

  async signUp(authCredentialsDto: AuthCredentialsDto): Promise<void> {
    const { username, password } = authCredentialsDto;
    const passwordHash = await this.passwordHasher.hash(password);

    try {
      await this.usersRepository.createUser(username, passwordHash);
    } catch (error) {
      if (isUsernameUniqueViolation(error)) {
        throw new ConflictException('Username already exists');
      }

      throw error;
    }
  }

  async signIn(
    signInDto: SignInDto,
  ): Promise<{ access_token: string }> {
    const { username, password } = signInDto;

    const user = await this.usersRepository.findByUsername(username);

    const isPasswordValid = await this.passwordHasher.verify(
      password,
      user?.passwordHash,
    );

    if (!user || !isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = { username: user.username };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
    };
  }
}

function isUsernameUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }

  const driverError: unknown = error.driverError;
  if (typeof driverError !== 'object' || driverError === null) {
    return false;
  }

  return 'code' in driverError && driverError.code === '23505';
}
