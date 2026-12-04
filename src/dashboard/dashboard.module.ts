import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChristianCertificate } from '../certificates/entities/christian-certificate.entity';
import { Christian } from '../christians/entities/christian.entity';
import { Homecell } from '../homecells/entities/homecell.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Christian, Homecell, ChristianCertificate]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}

