import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole, VisitStatus } from '../common/enums/domain.enums';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ChristiansService } from './christians.service';
import { AdminUpdateChristianDto } from './dto/admin-update-christian.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import {
  CreateChristianVisitDto,
  UpdateChristianVisitDto,
} from './dto/christian-visit.dto';
import { CreateChristianNoteDto } from './dto/create-christian-note.dto';
import { CreateChristianDto } from './dto/create-christian.dto';
import { QueryChristiansDto } from './dto/query-christians.dto';
import { UpdateChristianStatusDto } from './dto/update-christian-status.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('christians')
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(ClassSerializerInterceptor)
export class ChristiansController {
  constructor(private readonly christiansService: ChristiansService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(
    @Body() dto: CreateChristianDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.christiansService.createByAdmin(dto, user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  findAll(@Query() query: QueryChristiansDto) {
    return this.christiansService.findAll(query);
  }

  @Get('me')
  getOwnProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.christiansService.findOne(user.id, false);
  }

  @Put('me')
  updateOwnProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.christiansService.updateOwnProfile(user.id, dto);
  }

  @Patch('me/password')
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.christiansService.changePassword(user.id, dto);
  }

  @Delete('notes/:noteId')
  @Roles(UserRole.ADMIN)
  deleteNote(@Param('noteId', new ParseUUIDPipe()) noteId: string) {
    return this.christiansService.deleteNote(noteId);
  }

  @Get('visits/all')
  @Roles(UserRole.ADMIN)
  getAllVisits(@Query('status') status?: VisitStatus) {
    return this.christiansService.getAllVisits(status);
  }

  @Patch('visits/:visitId')
  @Roles(UserRole.ADMIN)
  updateVisit(
    @Param('visitId', new ParseUUIDPipe()) visitId: string,
    @Body() dto: UpdateChristianVisitDto,
  ) {
    return this.christiansService.updateVisit(visitId, dto);
  }

  @Delete('visits/:visitId')
  @Roles(UserRole.ADMIN)
  deleteVisit(@Param('visitId', new ParseUUIDPipe()) visitId: string) {
    return this.christiansService.deleteVisit(visitId);
  }

  @Get(':id/notes')
  @Roles(UserRole.ADMIN)
  getNotes(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.christiansService.getNotes(id);
  }

  @Post(':id/notes')
  @Roles(UserRole.ADMIN)
  addNote(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateChristianNoteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.christiansService.addNote(id, user.id, dto);
  }

  @Get(':id/visits')
  @Roles(UserRole.ADMIN)
  getVisits(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.christiansService.getVisits(id);
  }

  @Post(':id/visits')
  @Roles(UserRole.ADMIN)
  planVisit(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateChristianVisitDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.christiansService.planVisit(id, user.id, dto);
  }

  @Get(':id')
  findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (user.role !== UserRole.ADMIN && user.id !== id) {
      throw new ForbiddenException(
        'You are not authorized to view another Christian profile',
      );
    }
    return this.christiansService.findOne(id, user.role === UserRole.ADMIN);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  adminUpdate(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: AdminUpdateChristianDto,
  ) {
    return this.christiansService.adminUpdate(id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateChristianStatusDto,
  ) {
    return this.christiansService.updateStatus(id, dto.profileStatus);
  }

  @Patch(':id/restore')
  @Roles(UserRole.ADMIN)
  restore(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.christiansService.restore(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  softDelete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.christiansService.softDelete(id, user.id);
  }
}

