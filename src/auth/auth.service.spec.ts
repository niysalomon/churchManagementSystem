import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Christian } from '../christians/entities/christian.entity';
import { ChurchSettingsService } from '../church-settings/church-settings.service';
import { ProfileStatus, UserRole } from '../common/enums/domain.enums';
import { HomecellsService } from '../homecells/homecells.service';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: { findByLoginIdentifier: jest.Mock };

  beforeEach(async () => {
    usersService = { findByLoginIdentifier: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Christian), useValue: {} },
        { provide: UsersService, useValue: usersService },
        { provide: HomecellsService, useValue: {} },
        { provide: ChurchSettingsService, useValue: {} },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn().mockResolvedValue('jwt-token') },
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('development') },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('rejects login for soft-deleted accounts', async () => {
    const hash = await argon2.hash('Password123!');
    usersService.findByLoginIdentifier.mockResolvedValue({
      id: '1',
      phoneNumber: '+250 788 111 001',
      email: 'deleted@example.com',
      passwordHash: hash,
      isDeleted: true,
      profileStatus: ProfileStatus.ACTIVE,
      role: UserRole.CHRISTIAN,
    });

    await expect(
      service.login({
        phoneNumber: '+250 788 111 001',
        password: 'Password123!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects login for PENDING accounts', async () => {
    const hash = await argon2.hash('Password123!');
    usersService.findByLoginIdentifier.mockResolvedValue({
      id: '2',
      phoneNumber: '+250 788 111 002',
      email: 'pending@example.com',
      passwordHash: hash,
      isDeleted: false,
      profileStatus: ProfileStatus.PENDING,
      role: UserRole.CHRISTIAN,
    });

    await expect(
      service.login({
        phoneNumber: '+250 788 111 002',
        password: 'Password123!',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('issues JWT for ACTIVE accounts with valid phone number and password', async () => {
    const hash = await argon2.hash('Password123!');
    usersService.findByLoginIdentifier.mockResolvedValue({
      id: '3',
      phoneNumber: '+250 788 111 003',
      email: null,
      passwordHash: hash,
      isDeleted: false,
      profileStatus: ProfileStatus.ACTIVE,
      role: UserRole.CHRISTIAN,
    });

    const res = await service.login({
      phoneNumber: '+250 788 111 003',
      password: 'Password123!',
    });
    expect(res.accessToken).toBe('jwt-token');
  });
});

