import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Christian } from '../christians/entities/christian.entity';
import { ChurchSettingsService } from '../church-settings/church-settings.service';
import {
  CertificateStatus,
  ProfileStatus,
  RecommendationStatus,
  UserRole,
} from '../common/enums/domain.enums';
import { generateYearlyCode } from '../common/utils/sequence.util';
import { CertificatePdfService } from './certificate-pdf.service';
import { CreateMarriageCertificateDto } from './dto/create-marriage-certificate.dto';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { ChristianCertificate } from './entities/christian-certificate.entity';
import { ChristianRecommendation } from './entities/christian-recommendation.entity';
import { MarriageCertificate } from './entities/marriage-certificate.entity';

@Injectable()
export class CertificatesService {
  constructor(
    @InjectRepository(ChristianCertificate)
    private readonly certRepo: Repository<ChristianCertificate>,
    @InjectRepository(ChristianRecommendation)
    private readonly recRepo: Repository<ChristianRecommendation>,
    @InjectRepository(MarriageCertificate)
    private readonly marriageRepo: Repository<MarriageCertificate>,
    @InjectRepository(Christian)
    private readonly christiansRepo: Repository<Christian>,
    private readonly churchSettingsService: ChurchSettingsService,
    private readonly pdfService: CertificatePdfService,
  ) {}

  private computeDownloadExpiresAt(issueDate: Date): Date {
    const expires = new Date(issueDate);
    expires.setMonth(expires.getMonth() + 6);
    return expires;
  }

  private isDownloadExpired(cert: ChristianCertificate): boolean {
    if (cert.downloadExpiresAt) {
      return Date.now() > new Date(cert.downloadExpiresAt).getTime();
    }
    if (cert.issueDate) {
      const fallback = this.computeDownloadExpiresAt(new Date(cert.issueDate));
      return Date.now() > fallback.getTime();
    }
    return true;
  }

  private async ensureActiveChristian(christianId: string): Promise<Christian> {
    const christian = await this.christiansRepo.findOne({
      where: { id: christianId, isDeleted: false },
      relations: ['homecell'],
    });
    if (!christian) {
      throw new NotFoundException('Christian record not found or is deleted');
    }
    if (christian.profileStatus !== ProfileStatus.ACTIVE) {
      throw new BadRequestException(
        'Official church documents can only be issued for ACTIVE Christians',
      );
    }
    return christian;
  }

  async applyForCertificate(christianId: string) {
    await this.ensureActiveChristian(christianId);

    const existingPending = await this.certRepo.findOne({
      where: { christianId, certificateStatus: CertificateStatus.PENDING },
    });
    if (existingPending) {
      throw new BadRequestException(
        'Your certificate application is already pending administrator approval',
      );
    }

    const existingIssued = await this.certRepo.findOne({
      where: [
        { christianId, certificateStatus: CertificateStatus.ISSUED },
        { christianId, certificateStatus: CertificateStatus.REISSUED },
      ],
      order: { createdAt: 'DESC' },
    });

    if (existingIssued && !this.isDownloadExpired(existingIssued)) {
      throw new BadRequestException(
        'You already have an approved registration certificate available for download',
      );
    }

    const application = this.certRepo.create({
      id: uuidv4(),
      christianId,
      certificateNumber: null,
      issueDate: null,
      downloadExpiresAt: null,
      appliedAt: new Date(),
      issuedBy: null,
      certificateStatus: CertificateStatus.PENDING,
      reprintCount: 0,
    });

    return this.certRepo.save(application);
  }

  async findPendingApplications() {
    return this.certRepo.find({
      where: { certificateStatus: CertificateStatus.PENDING },
      relations: ['christian', 'christian.homecell'],
      order: { appliedAt: 'ASC', createdAt: 'ASC' },
    });
  }

  async approveApplication(id: string, adminId: string) {
    const cert = await this.certRepo.findOne({ where: { id } });
    if (!cert) {
      throw new NotFoundException('Certificate application not found');
    }
    if (cert.certificateStatus !== CertificateStatus.PENDING) {
      throw new BadRequestException(
        'Only pending certificate applications can be approved',
      );
    }

    await this.ensureActiveChristian(cert.christianId);

    const issueDate = new Date();
    cert.certificateNumber = await generateYearlyCode(
      this.certRepo,
      'certificateNumber',
      'CHC',
    );
    cert.issueDate = issueDate;
    cert.downloadExpiresAt = this.computeDownloadExpiresAt(issueDate);
    cert.issuedBy = adminId;
    cert.certificateStatus = CertificateStatus.ISSUED;
    cert.rejectionReason = null;

    await this.certRepo.save(cert);
    return this.findById(cert.id);
  }

  async rejectApplication(id: string, reason?: string) {
    const cert = await this.certRepo.findOne({ where: { id } });
    if (!cert) {
      throw new NotFoundException('Certificate application not found');
    }
    if (cert.certificateStatus !== CertificateStatus.PENDING) {
      throw new BadRequestException(
        'Only pending certificate applications can be rejected',
      );
    }

    cert.certificateStatus = CertificateStatus.REJECTED;
    cert.rejectionReason = reason?.trim() || 'Application declined by administrator';
    return this.certRepo.save(cert);
  }

  async generateForChristian(christianId: string, adminId: string) {
    const christian = await this.ensureActiveChristian(christianId);

    // If there is a pending application, approve it directly
    const pending = await this.certRepo.findOne({
      where: { christianId, certificateStatus: CertificateStatus.PENDING },
      order: { createdAt: 'DESC' },
    });
    if (pending) {
      return this.approveApplication(pending.id, adminId);
    }

    const existingActive = await this.certRepo.findOne({
      where: [
        { christianId, certificateStatus: CertificateStatus.ISSUED },
        { christianId, certificateStatus: CertificateStatus.REISSUED },
      ],
      order: { createdAt: 'DESC' },
    });

    if (existingActive) {
      return this.findById(existingActive.id);
    }

    const certificateNumber = await generateYearlyCode(
      this.certRepo,
      'certificateNumber',
      'CHC',
    );
    const issueDate = new Date();

    const certificate = this.certRepo.create({
      id: uuidv4(),
      christianId: christian.id,
      certificateNumber,
      issueDate,
      downloadExpiresAt: this.computeDownloadExpiresAt(issueDate),
      appliedAt: issueDate,
      issuedBy: adminId,
      certificateStatus: CertificateStatus.ISSUED,
      reprintCount: 0,
    });

    const saved = await this.certRepo.save(certificate);
    return this.findById(saved.id);
  }

  async findById(id: string) {
    const certificate = await this.certRepo.findOne({
      where: { id },
      relations: ['christian', 'christian.homecell', 'issuer'],
    });
    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }
    const settings = await this.churchSettingsService.getSettings();
    return {
      ...certificate,
      churchSettings: settings,
    };
  }

  async findByIdAuthorized(id: string, userId: string, role: UserRole) {
    const result = await this.findById(id);
    if (role !== UserRole.ADMIN && result.christianId !== userId) {
      throw new ForbiddenException(
        'You are not authorized to access this certificate',
      );
    }
    return result;
  }

  async findByChristian(
    christianId: string,
    userId: string,
    role: UserRole,
  ) {
    if (role !== UserRole.ADMIN && christianId !== userId) {
      throw new ForbiddenException(
        'You are not authorized to view another Christian’s certificates',
      );
    }

    return this.certRepo.find({
      where: { christianId },
      relations: ['christian', 'christian.homecell'],
      order: { createdAt: 'DESC' },
    });
  }

  async reissue(id: string, adminId: string, reason?: string) {
    const oldCert = await this.certRepo.findOne({
      where: { id },
      relations: ['christian'],
    });
    if (!oldCert) {
      throw new NotFoundException('Certificate not found');
    }
    if (oldCert.christian.isDeleted) {
      throw new BadRequestException(
        'Cannot reissue a certificate for a deleted Christian',
      );
    }
    if (oldCert.christian.profileStatus !== ProfileStatus.ACTIVE) {
      throw new BadRequestException(
        'Cannot reissue a certificate for an inactive or suspended Christian',
      );
    }

    oldCert.certificateStatus = CertificateStatus.REVOKED;
    await this.certRepo.save(oldCert);

    const newNumber = await generateYearlyCode(
      this.certRepo,
      'certificateNumber',
      'CHC',
    );
    const issueDate = new Date();

    const reissued = this.certRepo.create({
      id: uuidv4(),
      christianId: oldCert.christianId,
      certificateNumber: newNumber,
      issueDate,
      downloadExpiresAt: this.computeDownloadExpiresAt(issueDate),
      issuedBy: adminId,
      certificateStatus: CertificateStatus.REISSUED,
      reissuedFromId: oldCert.id,
      reissueReason: reason?.trim() || 'Administrative reissue',
      reprintCount: 0,
    });

    const saved = await this.certRepo.save(reissued);
    return this.findById(saved.id);
  }

  async recordReprint(id: string, userId: string, role: UserRole) {
    const cert = await this.certRepo.findOne({ where: { id } });
    if (!cert) {
      throw new NotFoundException('Certificate not found');
    }
    if (role !== UserRole.ADMIN && cert.christianId !== userId) {
      throw new ForbiddenException('Not authorized');
    }
    cert.reprintCount += 1;
    cert.lastPrintedAt = new Date();
    await this.certRepo.save(cert);
    return this.findById(id);
  }

  async generatePdf(id: string, userId: string, role: UserRole) {
    const certWithSettings = await this.findByIdAuthorized(id, userId, role);
    if (certWithSettings.christian.isDeleted) {
      throw new BadRequestException(
        'Certificates for deleted records cannot be downloaded',
      );
    }
    if (
      certWithSettings.certificateStatus !== CertificateStatus.ISSUED &&
      certWithSettings.certificateStatus !== CertificateStatus.REISSUED
    ) {
      throw new BadRequestException(
        'This certificate has not been approved/issued for download yet',
      );
    }

    const { churchSettings, ...certEntity } = certWithSettings;
    if (
      role !== UserRole.ADMIN &&
      this.isDownloadExpired(certEntity as ChristianCertificate)
    ) {
      throw new ForbiddenException(
        'The 6-month download period for this certificate has expired',
      );
    }

    const buffer = await this.pdfService.generatePdfBuffer(
      certEntity as ChristianCertificate,
      churchSettings,
    );
    return {
      buffer,
      filename: `${certEntity.certificateNumber || 'certificate'}.pdf`,
    };
  }

  // --- Christian Recommendations ---

  async createRecommendation(
    christianId: string,
    adminId: string,
    dto: CreateRecommendationDto,
  ) {
    await this.ensureActiveChristian(christianId);
    const recommendationNumber = await generateYearlyCode(
      this.recRepo,
      'recommendationNumber',
      'REC',
    );

    const rec = this.recRepo.create({
      id: uuidv4(),
      christianId,
      recommendationNumber,
      purpose: dto.purpose.trim(),
      recipientName: dto.recipientName?.trim() || 'To Whom It May Concern',
      content: dto.content.trim(),
      issueDate: new Date(),
      validUntil: dto.validUntil ? new Date(dto.validUntil) : null,
      issuedBy: adminId,
      status: RecommendationStatus.ISSUED,
    });

    const saved = await this.recRepo.save(rec);
    return this.findRecommendationById(saved.id);
  }

  async findRecommendationsByChristian(
    christianId: string,
    userId: string,
    role: UserRole,
  ) {
    if (role !== UserRole.ADMIN && christianId !== userId) {
      throw new ForbiddenException('Not authorized');
    }
    return this.recRepo.find({
      where: { christianId },
      order: { createdAt: 'DESC' },
    });
  }

  async findRecommendationById(id: string) {
    const rec = await this.recRepo.findOne({
      where: { id },
      relations: ['christian', 'christian.homecell', 'issuer'],
    });
    if (!rec) {
      throw new NotFoundException('Recommendation not found');
    }
    const churchSettings = await this.churchSettingsService.getSettings();
    return { ...rec, churchSettings };
  }

  async findRecommendationAuthorized(
    id: string,
    userId: string,
    role: UserRole,
  ) {
    const rec = await this.findRecommendationById(id);
    if (role !== UserRole.ADMIN && rec.christianId !== userId) {
      throw new ForbiddenException('Not authorized');
    }
    return rec;
  }

  async generateRecommendationPdf(id: string, userId: string, role: UserRole) {
    const recWithSettings = await this.findRecommendationAuthorized(
      id,
      userId,
      role,
    );
    const { churchSettings, ...recEntity } = recWithSettings;
    const buffer = await this.pdfService.generateRecommendationPdfBuffer(
      recEntity as ChristianRecommendation,
      churchSettings,
    );
    return {
      buffer,
      filename: `${recEntity.recommendationNumber}.pdf`,
    };
  }

  // --- Marriage Certificates ---

  async createMarriageCertificate(
    christianId: string,
    adminId: string,
    dto: CreateMarriageCertificateDto,
  ) {
    await this.ensureActiveChristian(christianId);
    const certificateNumber = await generateYearlyCode(
      this.marriageRepo,
      'certificateNumber',
      'MAR',
    );

    const cert = this.marriageRepo.create({
      id: uuidv4(),
      christianId,
      certificateNumber,
      spouseFullName: dto.spouseFullName.trim(),
      spousePhone: dto.spousePhone?.trim() || null,
      marriageDate: dto.marriageDate,
      marriagePlace: dto.marriagePlace.trim(),
      officiatingMinister: dto.officiatingMinister.trim(),
      witnessOneName: dto.witnessOneName.trim(),
      witnessTwoName: dto.witnessTwoName.trim(),
      issueDate: new Date(),
      issuedBy: adminId,
      status: RecommendationStatus.ISSUED,
    });

    const saved = await this.marriageRepo.save(cert);
    return this.findMarriageById(saved.id);
  }

  async findMarriageByChristian(
    christianId: string,
    userId: string,
    role: UserRole,
  ) {
    if (role !== UserRole.ADMIN && christianId !== userId) {
      throw new ForbiddenException('Not authorized');
    }
    return this.marriageRepo.find({
      where: { christianId },
      order: { createdAt: 'DESC' },
    });
  }

  async findMarriageById(id: string) {
    const cert = await this.marriageRepo.findOne({
      where: { id },
      relations: ['christian', 'christian.homecell', 'issuer'],
    });
    if (!cert) {
      throw new NotFoundException('Marriage certificate not found');
    }
    const churchSettings = await this.churchSettingsService.getSettings();
    return { ...cert, churchSettings };
  }

  async findMarriageAuthorized(id: string, userId: string, role: UserRole) {
    const cert = await this.findMarriageById(id);
    if (role !== UserRole.ADMIN && cert.christianId !== userId) {
      throw new ForbiddenException('Not authorized');
    }
    return cert;
  }

  async generateMarriagePdf(id: string, userId: string, role: UserRole) {
    const certWithSettings = await this.findMarriageAuthorized(
      id,
      userId,
      role,
    );
    const { churchSettings, ...certEntity } = certWithSettings;
    const buffer = await this.pdfService.generateMarriagePdfBuffer(
      certEntity as MarriageCertificate,
      churchSettings,
    );
    return {
      buffer,
      filename: `${certEntity.certificateNumber}.pdf`,
    };
  }
}
