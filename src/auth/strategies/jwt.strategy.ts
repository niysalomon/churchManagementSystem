import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ProfileStatus, UserRole } from '../../common/enums/domain.enums';
import { UsersService } from '../../users/users.service';

export interface JwtPayload {
  sub: string;
  email: string | null;
  role: UserRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req: Request) => req?.cookies?.access_token || null,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>(
        'JWT_SECRET',
        'dev-secret-change-in-production',
      ),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usersService.findById(payload.sub);
    if (!user || user.isDeleted) {
      throw new UnauthorizedException('Account is no longer active');
    }
    if (user.profileStatus !== ProfileStatus.ACTIVE) {
      throw new UnauthorizedException(
        `Account is ${user.profileStatus.toLowerCase()} and cannot access the system`,
      );
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      otherRole: user.otherRole,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  }
}

