import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ServiceStatus, UserRole } from '../common/enums/domain.enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ChurchServicesService } from './church-services.service';
import {
  CreateChurchServiceDto,
  UpdateChurchServiceDto,
  UpdateChurchServiceStatusDto,
} from './dto/church-service.dto';

@Controller('church-services')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChurchServicesController {
  constructor(private readonly churchServicesService: ChurchServicesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(
    @Body() dto: CreateChurchServiceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.churchServicesService.create(dto, user.id);
  }

  @Get()
  findAll(@Query('status') status?: ServiceStatus) {
    return this.churchServicesService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.churchServicesService.findOne(id);
  }

  @Get(':id/pdf')
  async downloadPdf(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Res() res: Response,
  ) {
    const { buffer, filename } =
      await this.churchServicesService.generatePdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateChurchServiceDto,
  ) {
    return this.churchServicesService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateChurchServiceStatusDto,
  ) {
    return this.churchServicesService.updateStatus(id, dto.status);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.churchServicesService.remove(id);
  }
}

