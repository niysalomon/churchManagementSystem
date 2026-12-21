import {
  Body,
  ClassSerializerInterceptor,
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
import { AttendanceService } from './attendance.service';
import {
  AddGroupMembersDto,
  CreateAttendanceEventDto,
  CreateAttendanceGroupDto,
  CreatePermissionRequestDto,
  ReviewPermissionRequestDto,
  SaveAttendanceRecordsDto,
  UpdateAttendanceGroupDto,
} from './dto/attendance.dto';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(ClassSerializerInterceptor)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('my')
  getMyOwnAttendance(@CurrentUser() user: AuthenticatedUser) {
    return this.attendanceService.getMyOwnAttendance(user.id);
  }

  @Post('permissions')
  createPermissionRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePermissionRequestDto,
  ) {
    return this.attendanceService.createPermissionRequest(user.id, dto);
  }

  @Patch('permissions/:requestId/review')
  reviewPermissionRequest(
    @Param('requestId', new ParseUUIDPipe()) requestId: string,
    @Body() dto: ReviewPermissionRequestDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.reviewPermissionRequest(requestId, dto, user);
  }

  @Get('christians/directory')
  getChristianDirectory(
    @CurrentUser() user: AuthenticatedUser,
    @Query('search') search?: string,
  ) {
    return this.attendanceService.getChristianDirectory(user, search);
  }

  @Get('groups/my')
  findMyRepresentedGroups(@CurrentUser() user: AuthenticatedUser) {
    return this.attendanceService.findMyRepresentedGroups(user.id);
  }

  @Get('groups')
  findGroupsForUser(@CurrentUser() user: AuthenticatedUser) {
    return this.attendanceService.findGroupsForUser(user);
  }

  @Post('groups')
  @Roles(UserRole.ADMIN)
  createGroup(
    @Body() dto: CreateAttendanceGroupDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.createGroup(dto, user.id);
  }

  @Put('groups/:id')
  @Roles(UserRole.ADMIN)
  updateGroup(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateAttendanceGroupDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.updateGroup(id, dto, user.id);
  }

  @Delete('groups/:id')
  @Roles(UserRole.ADMIN)
  deleteGroup(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.attendanceService.deleteGroup(id);
  }

  @Get('groups/:id')
  getGroupDetails(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.getGroupDetails(id, user);
  }

  @Post('groups/:id/members')
  addMembers(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: AddGroupMembersDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.addMembers(id, dto.christianIds, user);
  }

  @Delete('groups/:id/members/:christianId')
  removeMember(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('christianId', new ParseUUIDPipe()) christianId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.removeMember(id, christianId, user);
  }

  @Post('groups/:id/events')
  createEvent(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateAttendanceEventDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.createEvent(id, dto, user);
  }

  @Get('groups/:id/report')
  getGroupReport(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.attendanceService.getGroupReport(id, user, fromDate, toDate);
  }

  @Get('groups/:id/report/pdf')
  async downloadGroupReportPdf(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    const { buffer, filename } =
      await this.attendanceService.generateGroupReportPdf(
        id,
        user,
        fromDate,
        toDate,
      );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Get('events/:eventId')
  getEventRoster(
    @Param('eventId', new ParseUUIDPipe()) eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('date') date?: string,
  ) {
    return this.attendanceService.getEventRoster(eventId, user, date);
  }

  @Put('events/:eventId/records')
  saveAttendanceRecords(
    @Param('eventId', new ParseUUIDPipe()) eventId: string,
    @Body() dto: SaveAttendanceRecordsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.saveAttendanceRecords(eventId, dto, user);
  }

  @Delete('events/:eventId')
  deleteEvent(
    @Param('eventId', new ParseUUIDPipe()) eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.deleteEvent(eventId, user);
  }

  @Get('events/:eventId/report/pdf')
  async downloadEventReportPdf(
    @Param('eventId', new ParseUUIDPipe()) eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
    @Query('date') date?: string,
  ) {
    const { buffer, filename } =
      await this.attendanceService.generateEventReportPdf(eventId, user, date);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}

