import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtUserPayload } from '../../common/decorators/current-user.decorator';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'trackme-dev-secret-key'),
      issuer: configService.get<string>('JWT_ISSUER', 'trackme-api'),
      audience: configService.get<string>('JWT_AUDIENCE', 'trackme-client'),
    });
  }

  async validate(payload: any): Promise<JwtUserPayload> {
    if (!payload || !payload.sub || !payload.role) {
      throw new UnauthorizedException('Invalid or malformed authentication token.');
    }
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      customerId: payload.customerId ?? null,
      driverId: payload.driverId ?? null,
    };
  }
}
