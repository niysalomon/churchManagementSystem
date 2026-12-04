import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Christian } from '../christians/entities/christian.entity';
import { ChurchSettingsModule } from '../church-settings/church-settings.module';
import { CertificatePdfService } from './certificate-pdf.service';
import { CertificatesController } from './certificates.controller';
import { CertificatesService } from './certificates.service';
import { ChristianCertificate } from './entities/christian-certificate.entity';
import { ChristianRecommendation } from './entities/christian-recommendation.entity';
import { MarriageCertificate } from './entities/marriage-certificate.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ChristianCertificate,
      ChristianRecommendation,
      MarriageCertificate,
      Christian,
    ]),
    ChurchSettingsModule,
  ],
  controllers: [CertificatesController],
  providers: [CertificatesService, CertificatePdfService],
  exports: [CertificatesService],
})
export class CertificatesModule {}
