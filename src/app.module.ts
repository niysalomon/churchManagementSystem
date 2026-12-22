import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AttendanceModule } from './attendance/attendance.module';
import { AuthModule } from './auth/auth.module';
import { CertificatesModule } from './certificates/certificates.module';
import { ChristiansModule } from './christians/christians.module';
import { ChurchServicesModule } from './church-services/church-services.module';
import { ChurchSettingsModule } from './church-settings/church-settings.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DatabaseModule } from './database/database.module';
import { FacilitiesModule } from './facilities/facilities.module';
import { HomecellsModule } from './homecells/homecells.module';
import { MediaModule } from './media/media.module';
import { UpcomingEventsModule } from './upcoming-events/upcoming-events.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: parseInt(config.get<string>('THROTTLE_TTL', '60000'), 10),
          limit: parseInt(config.get<string>('THROTTLE_LIMIT', '60'), 10),
        },
      ],
    }),
    DatabaseModule,
    ScheduleModule.forRoot(),
    UsersModule,
    AuthModule,
    HomecellsModule,
    ChristiansModule,
    ChurchServicesModule,
    CertificatesModule,
    DashboardModule,
    ChurchSettingsModule,
    UpcomingEventsModule,
    FacilitiesModule,
    AttendanceModule,
    MediaModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}

