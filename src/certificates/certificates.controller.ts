import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Response } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/domain.enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CertificatesService } from './certificates.service';
import { CreateMarriageCertificateDto } from './dto/create-marriage-certificate.dto';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { ReissueCertificateDto } from './dto/reissue-certificate.dto';

@Controller('certificates')
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(ClassSerializerInterceptor)
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  // --- Recommendations ---

  @Post('recommendations/christians/:christianId')
  @Roles(UserRole.ADMIN)
  createRecommendation(
    @Param('christianId', new ParseUUIDPipe()) christianId: string,
    @Body() dto: CreateRecommendationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.createRecommendation(
      christianId,
      user.id,
      dto,
    );
  }

  @Get('recommendations/christians/:christianId')
  getRecommendationsByChristian(
    @Param('christianId', new ParseUUIDPipe()) christianId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.findRecommendationsByChristian(
      christianId,
      user.id,
      user.role,
    );
  }

  @Get('recommendations/:id')
  getRecommendation(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.findRecommendationAuthorized(
      id,
      user.id,
      user.role,
    );
  }

  @Get('recommendations/:id/pdf')
  async downloadRecommendationPdf(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const { buffer, filename } =
      await this.certificatesService.generateRecommendationPdf(
        id,
        user.id,
        user.role,
      );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  // --- Marriage Certificates ---

  @Post('marriage/christians/:christianId')
  @Roles(UserRole.ADMIN)
  createMarriageCertificate(
    @Param('christianId', new ParseUUIDPipe()) christianId: string,
    @Body() dto: CreateMarriageCertificateDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.createMarriageCertificate(
      christianId,
      user.id,
      dto,
    );
  }

  @Get('marriage/christians/:christianId')
  getMarriageByChristian(
    @Param('christianId', new ParseUUIDPipe()) christianId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.findMarriageByChristian(
      christianId,
      user.id,
      user.role,
    );
  }

  @Get('marriage/:id')
  getMarriage(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.findMarriageAuthorized(
      id,
      user.id,
      user.role,
    );
  }

  @Get('marriage/:id/pdf')
  async downloadMarriagePdf(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const { buffer, filename } =
      await this.certificatesService.generateMarriagePdf(
        id,
        user.id,
        user.role,
      );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  // --- Registration Certificates ---

  @Post('apply')
  apply(@CurrentUser() user: AuthenticatedUser) {
    return this.certificatesService.applyForCertificate(user.id);
  }

  @Get('pending')
  @Roles(UserRole.ADMIN)
  getPendingApplications() {
    return this.certificatesService.findPendingApplications();
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN)
  approveApplication(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.approveApplication(id, user.id);
  }

  @Post(':id/reject')
  @Roles(UserRole.ADMIN)
  rejectApplication(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ReissueCertificateDto,
  ) {
    return this.certificatesService.rejectApplication(id, dto.reason);
  }

  @Post('christians/:christianId')
  @Roles(UserRole.ADMIN)
  generate(
    @Param('christianId', new ParseUUIDPipe()) christianId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.generateForChristian(christianId, user.id);
  }

  @Get('christians/:christianId')
  getByChristian(
    @Param('christianId', new ParseUUIDPipe()) christianId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.findByChristian(
      christianId,
      user.id,
      user.role,
    );
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  getOne(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.findByIdAuthorized(id, user.id, user.role);
  }

  @Get(':id/pdf')
  async downloadPdf(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.certificatesService.generatePdf(
      id,
      user.id,
      user.role,
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Post(':id/reissue')
  @Roles(UserRole.ADMIN)
  reissue(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ReissueCertificateDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.reissue(id, user.id, dto.reason);
  }

  @Post(':id/reprint')
  reprint(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.certificatesService.recordReprint(id, user.id, user.role);
  }
}
