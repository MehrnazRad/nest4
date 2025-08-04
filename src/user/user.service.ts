import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/Modules/Entity/MySql/user.entity';
import { Repository } from 'typeorm';
import { JwtService } from 'src/Modules/Jwt/jwt.service';
import { ConfigService } from '@nestjs/config';
import { hashPassword } from 'src/Modules/utilities/hash';

@Injectable()
export class UserService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>
  ) {}

  private async createToken(user: UserEntity) {
    const payload = {
      username: user.username,
      userId: user.id, // مطمئن شو که فیلد id در UserEntity وجود داره
    };

    return {
      accessToken: await this.jwtService.createAccessToken(payload),
      refreshToken: await this.jwtService.createRefreshToken(payload),
    };
  }

  async login({ username, password }: { username: string; password: string }) {
    const user = await this.userRepo.findOne({ where: { username } });

    if (!user) {
      const newUser = this.userRepo.create({
        username,
        password,
        role: 'user',
      });
      await this.userRepo.save(newUser);

      return {
        login: true,
        ...(await this.createToken(newUser)),
      };
    }

    if (user.password !== password) {
      throw new UnauthorizedException('رمز عبور اشتباه است');
    }

    return {
      login: true,
      ...(await this.createToken(user)),
    };
  }

async refreshToken({ token }: { token: string }) {
  const payload = await this.jwtService.verifyRefreshToken(token) as { userId: number };
  const user = await this.userRepo.findOne({
    where: { id: payload.userId },
  });

  if (!user) throw new NotFoundException('کاربر یافت نشد');

  return {
    login: true,
    ...(await this.createToken(user)),
  };
}

  async findOne(where: Partial<UserEntity>) {
    const user = await this.userRepo.findOne({ where });
    if (!user) throw new NotFoundException('کاربر یافت نشد');
    return user;
  }

async verifyToken(token: string): Promise<UserEntity | null> {
  try {
    const payload = await this.jwtService.verifyAccessToken(token) as { userId: number };
    const user = await this.userRepo.findOne({
      where: { id: payload.userId },
    });
    return user || null;
  } catch {
    return null;
  }
}
}