import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Christian } from '../christians/entities/christian.entity';
import { ChurchSettingsService } from '../church-settings/church-settings.service';
import {
  CertificateStatus,
  ProfileStatus,
  UserRole,
} from '../common/enums/domain.enums';
import { CertificatePdfService } from './certificate-pdf.service';
import { CertificatesService } from './certificates.service';
import { ChristianCertificate } from './entities/christian-certificate.entity';
import { ChristianRecommendation } from './entities/christian-recommendation.entity';
import { MarriageCertificate } from './entities/marriage-certificate.entity';

describe('CertificatesService', () => {
  let service: CertificatesService;
  let certRepo: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let christiansRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    certRepo = {
      findOne: jest.fn(),
      create: jest.fn((v) => v),
      save: jest.fn((v) => Promise.resolve(v)),
    };
    christiansRepo = { findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CertificatesService,
        { provide: getRepositoryToken(ChristianCertificate), useValue: certRepo },
        { provide: getRepositoryToken(ChristianRecommendation), useValue: {} },
        { provide: getRepositoryToken(MarriageCertificate), useValue: {} },
        { provide: getRepositoryToken(Christian), useValue: christiansRepo },
        {
          provide: ChurchSettingsService,
          useValue: {
            getSettings: jest.fn().mockResolvedValue({ churchName: 'Test Church' }),
          },
        },
        { provide: CertificatePdfService, useValue: {} },
      ],
    }).compile();

    service = module.get<CertificatesService>(CertificatesService);
  });

  it('prevents certificate generation for non-ACTIVE Christians', async () => {
    christiansRepo.findOne.mockResolvedValue({
      id: 'c1',
      isDeleted: false,
      profileStatus: ProfileStatus.PENDING,
    });

    await expect(service.generateForChristian('c1', 'admin-1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('prevents Christians from viewing another Christian certificate', async () => {
    certRepo.findOne.mockResolvedValue({
      id: 'cert-1',
      christianId: 'owner-id',
      certificateStatus: CertificateStatus.ISSUED,
      christian: { id: 'owner-id' },
    });

    await expect(
      service.findByIdAuthorized('cert-1', 'other-id', UserRole.CHRISTIAN),
    ).rejects.toThrow(ForbiddenException);
  });

  it('allows an active Christian to apply for a certificate with PENDING status', async () => {
    christiansRepo.findOne.mockResolvedValue({
      id: 'c1',
      isDeleted: false,
      profileStatus: ProfileStatus.ACTIVE,
    });
    certRepo.findOne.mockResolvedValue(null);

    const applied = await service.applyForCertificate('c1');
    expect(applied.certificateStatus).toBe(CertificateStatus.PENDING);
    expect(applied.certificateNumber).toBeNull();
  });

  it('blocks Christian PDF download after 6 months have passed', async () => {
    const sevenMonthsAgo = new Date();
    sevenMonthsAgo.setMonth(sevenMonthsAgo.getMonth() - 7);
    const expiredDate = new Date();
    expiredDate.setMonth(expiredDate.getMonth() - 1);

    certRepo.findOne.mockResolvedValue({
      id: 'cert-expired',
      christianId: 'c1',
      certificateNumber: 'CHC-2026-000001',
      issueDate: sevenMonthsAgo,
      downloadExpiresAt: expiredDate,
      certificateStatus: CertificateStatus.ISSUED,
      christian: { id: 'c1', isDeleted: false },
    });

    await expect(
      service.generatePdf('cert-expired', 'c1', UserRole.CHRISTIAN),
    ).rejects.toThrow(ForbiddenException);
  });
});
