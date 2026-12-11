import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Christian } from '../christians/entities/christian.entity';
import { ChurchSettingsModule } from '../church-settings/church-settings.module';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { AttendanceEvent } from './entities/attendance-event.entity';
import { AttendanceGroupMember } from './entities/attendance-group-member.entity';
import { AttendanceGroupRepresenter } from './entities/attendance-group-representer.entity';
import { AttendanceGroup } from './entities/attendance-group.entity';
import { AttendancePermissionRequest } from './entities/attendance-permission-request.entity';
import { AttendanceRecord } from './entities/attendance-record.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AttendanceGroup,
      AttendanceGroupRepresenter,
      AttendanceGroupMember,
      AttendanceEvent,
      AttendanceRecord,
      AttendancePermissionRequest,
      Christian,
    ]),
    ChurchSettingsModule,
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
