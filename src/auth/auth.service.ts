import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Christian } from '../christians/entities/christian.entity';
import { ChurchSettingsService } from '../church-settings/church-settings.service';
import { ProfileStatus, UserRole } from '../common/enums/domain.enums';
import { generateYearlyCode } from '../common/utils/sequence.util';
import { HomecellsService } from '../homecells/homecells.service';
import { UsersService } from '../users/users.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Christian)
    private readonly christiansRepo: Repository<Christian>,
    private readonly usersService: UsersService,
    private readonly homecellsService: HomecellsService,
    private readonly churchSettingsService: ChurchSettingsService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const phoneNumber = dto.phoneNumber.trim();
    const existingPhone = await this.usersService.findByPhoneNumber(phoneNumber);
    if (existingPhone) {
      throw new ConflictException(
        'An account with this phone number already exists',
      );
    }

    const email = dto.email ? dto.email.toLowerCase().trim() : null;
    if (email) {
      const existingEmail = await this.usersService.findByEmail(email);
      if (existingEmail) {
        throw new ConflictException('An account with this email already exists');
      }
    }

    await this.homecellsService.findActiveByIdOrFail(dto.homecellId);
    const settings = await this.churchSettingsService.getSettings();

    const passwordHash = await argon2.hash(dto.password);
    const registrationNumber = await generateYearlyCode(
      this.christiansRepo,
      'registrationNumber',
      'CHR',
    );

    const initialStatus = settings.requireRegistrationApproval
      ? ProfileStatus.PENDING
      : ProfileStatus.ACTIVE;

    const christian = this.christiansRepo.create({
      id: uuidv4(),
      registrationNumber,
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      phoneNumber,
      email,
      timeYouHaveBeenHere: dto.timeYouHaveBeenHere,
      gender: dto.gender,
      homecellId: dto.homecellId,
      profilePictureUrl: dto.profilePictureUrl || null,
      isBaptized: Boolean(dto.isBaptized),
      baptismDate: dto.isBaptized ? dto.baptismDate || null : null,
      baptizedBy: dto.isBaptized ? dto.baptizedBy?.trim() || null : null,
      baptismGodparent1: dto.isBaptized
        ? dto.baptismGodparent1?.trim() || null
        : null,
      baptismGodparent2: dto.isBaptized
        ? dto.baptismGodparent2?.trim() || null
        : null,
      baptismGodparent3: dto.isBaptized
        ? dto.baptismGodparent3?.trim() || null
        : null,
      isConfirmed: Boolean(dto.isConfirmed),
      confirmationDate: dto.isConfirmed ? dto.confirmationDate || null : null,
      confirmedBy: dto.isConfirmed ? dto.confirmedBy?.trim() || null : null,
      confirmationGodparent1: dto.isConfirmed
        ? dto.confirmationGodparent1?.trim() || null
        : null,
      confirmationGodparent2: dto.isConfirmed
        ? dto.confirmationGodparent2?.trim() || null
        : null,
      confirmationGodparent3: dto.isConfirmed
        ? dto.confirmationGodparent3?.trim() || null
        : null,
      hasGroup: Boolean(dto.hasGroup),
      churchGroup: dto.hasGroup ? dto.churchGroup || null : null,
      otherGroupName:
        dto.hasGroup && dto.churchGroup === 'OTHERS'
          ? dto.otherGroupName?.trim() || null
          : null,
      passwordHash,
      role: UserRole.CHRISTIAN,
      profileStatus: initialStatus,
      isDeleted: false,
      createdBy: null,
    });

    const saved = await this.christiansRepo.save(christian);
    const withRelations = await this.usersService.findById(saved.id);

    return {
      message:
        initialStatus === ProfileStatus.PENDING
          ? 'Registration submitted successfully. Your account is pending administrator approval.'
          : 'Registration successful. You may now log in.',
      requiresApproval: initialStatus === ProfileStatus.PENDING,
      user: withRelations,
    };
  }

  async login(dto: LoginDto) {
    const identifier = (dto.phoneNumber || dto.email || '').trim();
    if (!identifier) {
      throw new BadRequestException('Phone number is required');
    }

    const user = await this.usersService.findByLoginIdentifier(identifier);

    if (!user || user.isDeleted) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    const passwordMatches = await argon2.verify(user.passwordHash, dto.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    if (user.profileStatus === ProfileStatus.PENDING) {
      throw new ForbiddenException(
        'Your registration is pending church administrator approval',
      );
    }
    if (user.profileStatus === ProfileStatus.SUSPENDED) {
      throw new ForbiddenException(
        'Your account has been suspended. Please contact a church administrator.',
      );
    }
    if (user.profileStatus === ProfileStatus.INACTIVE) {
      throw new ForbiddenException(
        'Your account is inactive. Please contact a church administrator.',
      );
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user,
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const identifier = (dto.phoneNumber || dto.email || '').trim();
    if (!identifier) {
      throw new BadRequestException('Phone number is required');
    }

    const user = await this.usersService.findByLoginIdentifier(identifier);

    if (!user || user.isDeleted || user.profileStatus !== ProfileStatus.ACTIVE) {
      return {
        message:
          'If an active account exists with that phone number, a password reset token has been generated.',
      };
    }

    const rawToken = randomBytes(24).toString('hex');
    const tokenHash = await argon2.hash(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.usersService.setResetToken(user.id, tokenHash, expiresAt);

    const isProd = this.configService.get<string>('NODE_ENV') === 'production';

    return {
      message:
        'If an active account exists with that phone number, a password reset token has been generated.',
      ...(isProd ? {} : { resetToken: rawToken }),
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const identifier = (dto.phoneNumber || dto.email || '').trim();
    if (!identifier) {
      throw new BadRequestException('Phone number is required');
    }

    const user = await this.usersService.findByLoginIdentifier(identifier);

    if (
      !user ||
      user.isDeleted ||
      !user.resetTokenHash ||
      !user.resetTokenExpiresAt ||
      user.resetTokenExpiresAt.getTime() < Date.now()
    ) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    const tokenValid = await argon2.verify(user.resetTokenHash, dto.token);
    if (!tokenValid) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    const passwordHash = await argon2.hash(dto.newPassword);
    await this.usersService.updatePasswordHash(user.id, passwordHash);

    return {
      message: 'Password has been reset successfully. You may now log in.',
    };
  }
}
