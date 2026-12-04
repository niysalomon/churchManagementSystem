import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/domain.enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ChurchSettingsService } from './church-settings.service';
import { UpdateChurchSettingsDto } from './dto/update-church-settings.dto';

@Controller('church-settings')
export class ChurchSettingsController {
  constructor(private readonly churchSettingsService: ChurchSettingsService) {}

  @Public()
  @Get()
  getSettings() {
    return this.churchSettingsService.getSettings();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put()
  updateSettings(@Body() dto: UpdateChurchSettingsDto) {
    return this.churchSettingsService.updateSettings(dto);
  }
}

