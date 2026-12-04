import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChurchSettingsModule } from '../church-settings/church-settings.module';
import { ChurchServicesController } from './church-services.controller';
import { ChurchServicesService } from './church-services.service';
import { ChurchServiceTask } from './entities/church-service-task.entity';
import { ChurchService } from './entities/church-service.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChurchService, ChurchServiceTask]),
    ChurchSettingsModule,
  ],
  controllers: [ChurchServicesController],
  providers: [ChurchServicesService],
  exports: [ChurchServicesService],
})
export class ChurchServicesModule {}

