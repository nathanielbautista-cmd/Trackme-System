import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UserAccount } from './entities/user-account.entity';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserAccount)
    private readonly userAccountRepo: Repository<UserAccount>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private buildTokenPayload(account: UserAccount) {
    const payload: Record<string, any> = {
      sub: account.userId,
      email: account.email,
      role: account.role,
    };

    if (account.role === Role.Customer && account.customerId) {
      payload.customerId = account.customerId;
    }
    if (account.role === Role.Driver && account.driverId) {
      payload.driverId = account.driverId;
    }

    return payload;
  }

  async login(loginDto: LoginDto) {
    const account = await this.userAccountRepo
      .createQueryBuilder('account')
      .addSelect('account.passwordHash')
      .where('account.email = :email', { email: loginDto.email })
      .getOne();

    if (!account) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (!account.isActive) {
      throw new UnauthorizedException('Account is inactive. Please contact an administrator.');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      account.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const payload = this.buildTokenPayload(account);

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_SECRET', 'trackme-dev-secret-key'),
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m'),
      issuer: this.configService.get<string>('JWT_ISSUER', 'trackme-api'),
      audience: this.configService.get<string>('JWT_AUDIENCE', 'trackme-client'),
    });

    const refreshToken = await this.jwtService.signAsync(
      { sub: account.userId, type: 'refresh' },
      {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'trackme-dev-refresh-secret',
        ),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d'),
        issuer: this.configService.get<string>('JWT_ISSUER', 'trackme-api'),
        audience: this.configService.get<string>('JWT_AUDIENCE', 'trackme-client'),
      },
    );

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m'),
      user: {
        userId: account.userId,
        email: account.email,
        role: account.role,
        customerId: account.customerId,
        driverId: account.driverId,
      },
    };
  }

  async getProfile(userId: number) {
    const account = await this.userAccountRepo.findOne({
      where: { userId },
      relations: ['customer', 'driver'],
    });

    if (!account) {
      throw new NotFoundException('User account not found.');
    }

    return {
      userId: account.userId,
      email: account.email,
      role: account.role,
      customerId: account.customerId,
      driverId: account.driverId,
      isActive: account.isActive,
      createdAt: account.createdAt,
      profile: account.customer || account.driver || null,
    };
  }

  async refresh(refreshTokenDto: RefreshTokenDto) {
    try {
      const decoded = await this.jwtService.verifyAsync(
        refreshTokenDto.refreshToken,
        {
          secret: this.configService.get<string>(
            'JWT_REFRESH_SECRET',
            'trackme-dev-refresh-secret',
          ),
          issuer: this.configService.get<string>('JWT_ISSUER', 'trackme-api'),
          audience: this.configService.get<string>('JWT_AUDIENCE', 'trackme-client'),
        },
      );

      if (decoded.type !== 'refresh' || !decoded.sub) {
        throw new UnauthorizedException('Invalid refresh token.');
      }

      const account = await this.userAccountRepo.findOne({
        where: { userId: decoded.sub },
      });

      if (!account || !account.isActive) {
        throw new UnauthorizedException('User account not found or inactive.');
      }

      const payload = this.buildTokenPayload(account);
      const accessToken = await this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_SECRET', 'trackme-dev-secret-key'),
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m'),
        issuer: this.configService.get<string>('JWT_ISSUER', 'trackme-api'),
        audience: this.configService.get<string>('JWT_AUDIENCE', 'trackme-client'),
      });

      return {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m'),
      };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }
  }
}
