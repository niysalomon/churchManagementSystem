import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChurchSettings } from './entities/church-settings.entity';
import { ChurchSettingsService } from './church-settings.service';
import { ChurchSettingsController } from './church-settings.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ChurchSettings])],
  controllers: [ChurchSettingsController],
  providers: [ChurchSettingsService],
  exports: [ChurchSettingsService],
})
export class ChurchSettingsModule {}

