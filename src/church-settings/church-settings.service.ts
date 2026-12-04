import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ChurchSettings } from './entities/church-settings.entity';
import { UpdateChurchSettingsDto } from './dto/update-church-settings.dto';

@Injectable()
export class ChurchSettingsService {
  constructor(
    @InjectRepository(ChurchSettings)
    private readonly settingsRepo: Repository<ChurchSettings>,
    private readonly configService: ConfigService,
  ) {}

  async getSettings(): Promise<ChurchSettings> {
    const existing = await this.settingsRepo.find();
    if (existing.length > 0) {
      return existing[0];
    }

    const requireApproval =
      this.configService.get<string>('REQUIRE_REGISTRATION_APPROVAL', 'true') ===
      'true';

    const defaults = this.settingsRepo.create({
      id: uuidv4(),
      churchName: 'ANGLICAN CHURCH OF RWANDA REMERA PARISH',
      churchLogoUrl: null,
      churchAddress: 'KG 11 Ave, Remera, Gasabo District, Kigali, Rwanda',
      churchContactInfo: 'Tel: +250 788 000 111 | Email: info@earremera.org | www.earremera.org',
      authorizedLeaderName: 'Rev. Samuel Habimana',
      authorizedLeaderPosition: 'Parish Vicar / Senior Pastor',
      certificateFooterText:
        'This certificate confirms active Christian fellowship and membership in good standing with ANGLICAN CHURCH OF RWANDA REMERA PARISH.',
      requireRegistrationApproval: requireApproval,
    });

    return this.settingsRepo.save(defaults);
  }

  async updateSettings(dto: UpdateChurchSettingsDto): Promise<ChurchSettings> {
    const settings = await this.getSettings();
    Object.assign(settings, dto);
    return this.settingsRepo.save(settings);
  }
}

