import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as PDFDocument from 'pdfkit';
import { Brackets, In, Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Christian } from '../christians/entities/christian.entity';
import { ChurchSettingsService } from '../church-settings/church-settings.service';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import {
  PermissionRequestStatus,
  UserRole,
} from '../common/enums/domain.enums';
import {
  CreateAttendanceEventDto,
  CreateAttendanceGroupDto,
  CreatePermissionRequestDto,
  ReviewPermissionRequestDto,
  SaveAttendanceRecordsDto,
  UpdateAttendanceGroupDto,
} from './dto/attendance.dto';
import { AttendanceEvent } from './entities/attendance-event.entity';
import { AttendanceGroupMember } from './entities/attendance-group-member.entity';
import { AttendanceGroupRepresenter } from './entities/attendance-group-representer.entity';
import { AttendanceGroup } from './entities/attendance-group.entity';
import { AttendancePermissionRequest } from './entities/attendance-permission-request.entity';
import { AttendanceRecord } from './entities/attendance-record.entity';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(AttendanceGroup)
    private readonly groupsRepo: Repository<AttendanceGroup>,
    @InjectRepository(AttendanceGroupRepresenter)
    private readonly representersRepo: Repository<AttendanceGroupRepresenter>,
    @InjectRepository(AttendanceGroupMember)
    private readonly membersRepo: Repository<AttendanceGroupMember>,
    @InjectRepository(AttendanceEvent)
    private readonly eventsRepo: Repository<AttendanceEvent>,
    @InjectRepository(AttendanceRecord)
    private readonly recordsRepo: Repository<AttendanceRecord>,
    @InjectRepository(AttendancePermissionRequest)
    private readonly permissionsRepo: Repository<AttendancePermissionRequest>,
    @InjectRepository(Christian)
    private readonly christiansRepo: Repository<Christian>,
    private readonly churchSettingsService: ChurchSettingsService,
  ) {}

  private toDateKey(value: string | Date): string {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private mapChristianSummary(c: Christian | null | undefined) {
    if (!c) return null;
    return {
      id: c.id,
      registrationNumber: c.registrationNumber,
      firstName: c.firstName,
      lastName: c.lastName,
      phoneNumber: c.phoneNumber,
      gender: c.gender,
      profileStatus: c.profileStatus,
      homecellName: c.homecell?.name || null,
    };
  }

  private extractRepresenters(group: AttendanceGroup) {
    const map = new Map<
      string,
      NonNullable<ReturnType<AttendanceService['mapChristianSummary']>>
    >();
    for (const rep of group.representers || []) {
      const mapped = this.mapChristianSummary(rep.christian);
      if (mapped && !rep.christian?.isDeleted) {
        map.set(mapped.id, mapped);
      }
    }
    if (group.representer && !group.representer.isDeleted) {
      const fallback = this.mapChristianSummary(group.representer);
      if (fallback && !map.has(fallback.id)) {
        map.set(fallback.id, fallback);
      }
    }
    const list = Array.from(map.values()).sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(
        `${b.firstName} ${b.lastName}`,
      ),
    );
    return list;
  }

  private mapGroupSummary(group: AttendanceGroup) {
    const representers = this.extractRepresenters(group);
    return {
      id: group.id,
      name: group.name,
      description: group.description,
      representerId: representers[0]?.id || group.representerId || null,
      representerIds: representers.map((r) => r.id),
      representer: representers[0] || null,
      representers,
      isActive: group.isActive,
      memberCount: group.members?.length || 0,
      eventCount: group.events?.length || 0,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    };
  }

  private normalizeRepresenterIds(
    representerIds?: string[],
    representerId?: string | null,
  ): string[] {
    if (representerIds !== undefined) {
      return Array.from(new Set(representerIds.filter(Boolean)));
    }
    if (representerId) {
      return [representerId];
    }
    return [];
  }

  private async syncGroupRepresenters(
    groupId: string,
    representerIds: string[],
    assignedBy: string | null,
  ) {
    if (representerIds.length > 0) {
      const found = await this.christiansRepo.find({
        where: { id: In(representerIds), isDeleted: false },
      });
      if (found.length !== representerIds.length) {
        throw new NotFoundException(
          'One or more assigned group representers were not found',
        );
      }
    }

    await this.representersRepo.delete({ groupId });

    if (representerIds.length > 0) {
      const rows = representerIds.map((christianId) =>
        this.representersRepo.create({
          id: uuidv4(),
          groupId,
          christianId,
          assignedBy,
        }),
      );
      await this.representersRepo.save(rows);
    }
  }

  private async getUserRepresentedGroupIds(userId: string): Promise<string[]> {
    const repRows = await this.representersRepo.find({
      where: { christianId: userId },
      select: ['groupId'],
    });
    const directGroups = await this.groupsRepo.find({
      where: { representerId: userId },
      select: ['id'],
    });
    return Array.from(
      new Set([
        ...repRows.map((r) => r.groupId),
        ...directGroups.map((g) => g.id),
      ]),
    );
  }

  private isUserGroupRepresenter(group: AttendanceGroup, userId: string): boolean {
    return (
      group.representerId === userId ||
      (group.representers || []).some((r) => r.christianId === userId)
    );
  }

  private async assertCanViewGroup(
    groupId: string,
    user: AuthenticatedUser,
  ): Promise<{ group: AttendanceGroup; canManageAttendance: boolean }> {
    const group = await this.groupsRepo.findOne({
      where: { id: groupId },
      relations: ['representer', 'representers', 'representers.christian'],
    });
    if (!group) {
      throw new NotFoundException('Attendance group not found');
    }

    const isAssignedRep = this.isUserGroupRepresenter(group, user.id);

    if (user.role !== UserRole.ADMIN && !isAssignedRep) {
      throw new ForbiddenException(
        'Only an assigned group representer or an administrator can view this group',
      );
    }
    if (user.role !== UserRole.ADMIN && !group.isActive) {
      throw new ForbiddenException('This attendance group is inactive');
    }
    return {
      group,
      canManageAttendance: isAssignedRep && group.isActive,
    };
  }

  private async assertIsGroupRepresenter(
    groupId: string,
    user: AuthenticatedUser,
  ): Promise<AttendanceGroup> {
    const group = await this.groupsRepo.findOne({
      where: { id: groupId },
      relations: ['representer', 'representers', 'representers.christian'],
    });
    if (!group) {
      throw new NotFoundException('Attendance group not found');
    }
    if (!this.isUserGroupRepresenter(group, user.id)) {
      throw new ForbiddenException(
        'Only assigned group representers can record or modify attendance. Administrators have view-only access unless assigned as a representer.',
      );
    }
    if (!group.isActive) {
      throw new ForbiddenException('This attendance group is inactive');
    }
    return group;
  }

  private async assertRepresenterOrAdmin(user: AuthenticatedUser) {
    if (user.role === UserRole.ADMIN) return;
    const groupIds = await this.getUserRepresentedGroupIds(user.id);
    if (groupIds.length === 0) {
      throw new ForbiddenException(
        'Only assigned group representers or administrators can access this directory',
      );
    }
    const activeCount = await this.groupsRepo.count({
      where: { id: In(groupIds), isActive: true },
    });
    if (activeCount === 0) {
      throw new ForbiddenException(
        'Only assigned group representers or administrators can access this directory',
      );
    }
  }

  async createGroup(dto: CreateAttendanceGroupDto, adminId: string) {
    const repIds = this.normalizeRepresenterIds(
      dto.representerIds,
      dto.representerId,
    );
    if (repIds.length === 0) {
      throw new BadRequestException(
        'Please assign at least one group representer',
      );
    }

    const found = await this.christiansRepo.find({
      where: { id: In(repIds), isDeleted: false },
    });
    if (found.length !== repIds.length) {
      throw new NotFoundException(
        'One or more assigned group representers were not found',
      );
    }

    const groupId = uuidv4();
    const group = this.groupsRepo.create({
      id: groupId,
      name: dto.name.trim(),
      description: dto.description?.trim() || null,
      representerId: repIds[0] || null,
      isActive: dto.isActive ?? true,
      createdBy: adminId,
    });

    await this.groupsRepo.save(group);
    await this.syncGroupRepresenters(groupId, repIds, adminId);

    return this.getGroupSummaryById(groupId);
  }

  async updateGroup(
    id: string,
    dto: UpdateAttendanceGroupDto,
    adminId: string,
  ) {
    const group = await this.groupsRepo.findOne({ where: { id } });
    if (!group) {
      throw new NotFoundException('Attendance group not found');
    }

    if (dto.representerIds !== undefined || dto.representerId !== undefined) {
      const repIds = this.normalizeRepresenterIds(
        dto.representerIds,
        dto.representerId,
      );
      if (repIds.length === 0) {
        throw new BadRequestException(
          'Please assign at least one group representer',
        );
      }
      await this.syncGroupRepresenters(id, repIds, adminId);
      group.representerId = repIds[0] || null;
    }

    if (dto.name !== undefined) group.name = dto.name.trim();
    if (dto.description !== undefined) {
      group.description = dto.description?.trim() || null;
    }
    if (dto.isActive !== undefined) group.isActive = dto.isActive;

    await this.groupsRepo.save(group);
    return this.getGroupSummaryById(group.id);
  }

  async deleteGroup(id: string) {
    const group = await this.groupsRepo.findOne({ where: { id } });
    if (!group) {
      throw new NotFoundException('Attendance group not found');
    }
    await this.groupsRepo.remove(group);
    return { deleted: true, id };
  }

  private async getGroupSummaryById(id: string) {
    const group = await this.groupsRepo.findOne({
      where: { id },
      relations: [
        'representer',
        'representers',
        'representers.christian',
        'members',
        'events',
      ],
    });
    if (!group) {
      throw new NotFoundException('Attendance group not found');
    }
    return this.mapGroupSummary(group);
  }

  async findGroupsForUser(user: AuthenticatedUser) {
    let groups: AttendanceGroup[];
    if (user.role === UserRole.ADMIN) {
      groups = await this.groupsRepo.find({
        relations: [
          'representer',
          'representers',
          'representers.christian',
          'members',
          'events',
        ],
        order: { createdAt: 'DESC', name: 'ASC' },
      });
    } else {
      const repGroupIds = await this.getUserRepresentedGroupIds(user.id);
      if (repGroupIds.length === 0) return [];
      groups = await this.groupsRepo.find({
        where: { id: In(repGroupIds), isActive: true },
        relations: [
          'representer',
          'representers',
          'representers.christian',
          'members',
          'events',
        ],
        order: { createdAt: 'DESC', name: 'ASC' },
      });
    }

    return groups.map((g) => ({
      ...this.mapGroupSummary(g),
      canManageAttendance: this.isUserGroupRepresenter(g, user.id) && g.isActive,
    }));
  }

  async findMyRepresentedGroups(userId: string) {
    const repGroupIds = await this.getUserRepresentedGroupIds(userId);
    if (repGroupIds.length === 0) return [];

    const groups = await this.groupsRepo.find({
      where: { id: In(repGroupIds), isActive: true },
      relations: [
        'representer',
        'representers',
        'representers.christian',
        'members',
        'events',
      ],
      order: { name: 'ASC' },
    });

    return groups.map((g) => ({
      ...this.mapGroupSummary(g),
      canManageAttendance: this.isUserGroupRepresenter(g, userId) && g.isActive,
    }));
  }

  async getMyOwnAttendance(christianId: string) {
    const memberships = await this.membersRepo.find({
      where: { christianId },
      relations: ['group'],
    });
    const personalRecords = await this.recordsRepo.find({
      where: { christianId },
      relations: ['event', 'event.group'],
    });

    const groupMap = new Map<string, AttendanceGroup>();
    memberships.forEach((m) => {
      if (m.group && m.group.isActive) {
        groupMap.set(m.group.id, m.group);
      }
    });
    personalRecords.forEach((r) => {
      if (r.event?.group && r.event.group.isActive) {
        groupMap.set(r.event.group.id, r.event.group);
      }
    });

    const personalPermissions = await this.permissionsRepo.find({
      where: { christianId },
      relations: ['group', 'event'],
      order: { requestDate: 'DESC', createdAt: 'DESC' },
    });

    const mappedPermissions = personalPermissions.map((p) => ({
      id: p.id,
      groupId: p.groupId,
      groupName: p.group?.name || '',
      eventId: p.eventId,
      eventTitle: p.event?.title || null,
      requestType: p.requestType,
      requestDate: p.requestDate,
      expectedArrivalTime: p.expectedArrivalTime,
      reason: p.reason,
      status: p.status,
      reviewNotes: p.reviewNotes,
      createdAt: p.createdAt,
    }));

    const groupIds = Array.from(groupMap.keys());
    if (groupIds.length === 0) {
      return {
        summary: {
          totalGroups: 0,
          totalEvents: 0,
          attendedCount: 0,
          missedCount: 0,
          attendanceRate: 0,
        },
        groups: [],
        records: [],
        permissionRequests: mappedPermissions,
      };
    }

    const events = await this.eventsRepo.find({
      where: { groupId: In(groupIds) },
      relations: ['group', 'records'],
      order: { eventDate: 'DESC', createdAt: 'DESC' },
    });

    const records = events.map((ev) => {
      const allRecordsForEvent = ev.records || [];
      const distinctDates = new Set(
        allRecordsForEvent
          .map((r) => String(r.attendanceDate).slice(0, 10))
          .filter(Boolean),
      );
      const myRecords = allRecordsForEvent.filter(
        (r) => r.christianId === christianId,
      );
      const presentDays = myRecords.filter((r) => r.isPresent).length;
      const totalDays = distinctDates.size || ev.applicationCount || 0;
      const latestMyRecord = [...myRecords].sort(
        (a, b) =>
          new Date(b.markedAt).getTime() - new Date(a.markedAt).getTime(),
      )[0];

      let status: 'PRESENT' | 'ABSENT' | 'PENDING';
      if (presentDays > 0) {
        status = 'PRESENT';
      } else if (allRecordsForEvent.length > 0) {
        status = 'ABSENT';
      } else {
        status = 'PENDING';
      }

      return {
        eventId: ev.id,
        eventDate: ev.eventDate,
        eventTitle: ev.title,
        eventType: ev.eventType,
        groupId: ev.groupId,
        groupName: ev.group?.name || groupMap.get(ev.groupId)?.name || '',
        status,
        presentCount: presentDays,
        appliedCount: totalDays,
        applicationCount: totalDays,
        remarks: latestMyRecord?.remarks || null,
        markedAt: latestMyRecord?.markedAt || null,
      };
    });

    const groupStats = Array.from(groupMap.values())
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((g) => {
        const gRecords = records.filter((r) => r.groupId === g.id);
        const attendedCount = gRecords.filter(
          (r) => r.status === 'PRESENT',
        ).length;
        const missedCount = gRecords.filter(
          (r) => r.status === 'ABSENT',
        ).length;
        const recordedTotal = attendedCount + missedCount;
        const attendanceRate =
          recordedTotal > 0
            ? Math.round((attendedCount / recordedTotal) * 100)
            : 0;

        return {
          groupId: g.id,
          groupName: g.name,
          totalEvents: gRecords.length,
          attendedCount,
          missedCount,
          attendanceRate,
        };
      });

    const attendedCount = records.filter((r) => r.status === 'PRESENT').length;
    const missedCount = records.filter((r) => r.status === 'ABSENT').length;
    const recordedTotal = attendedCount + missedCount;
    const attendanceRate =
      recordedTotal > 0
        ? Math.round((attendedCount / recordedTotal) * 100)
        : 0;

    return {
      summary: {
        totalGroups: groupStats.length,
        totalEvents: records.length,
        attendedCount,
        missedCount,
        attendanceRate,
      },
      groups: groupStats,
      records,
      permissionRequests: mappedPermissions,
    };
  }

  async createPermissionRequest(
    christianId: string,
    dto: CreatePermissionRequestDto,
  ) {
    const group = await this.groupsRepo.findOne({
      where: { id: dto.groupId, isActive: true },
    });
    if (!group) {
      throw new NotFoundException('Active attendance group not found');
    }

    const membership = await this.membersRepo.findOne({
      where: { groupId: dto.groupId, christianId },
    });
    if (!membership) {
      throw new ForbiddenException(
        'You must be a member of this group to submit a permission or delay request',
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    let requestDate = dto.requestDate
      ? String(dto.requestDate).slice(0, 10)
      : today;

    let linkedEvent: AttendanceEvent | null = null;
    if (dto.eventId) {
      linkedEvent = await this.eventsRepo.findOne({
        where: { id: dto.eventId, groupId: dto.groupId },
      });
      if (!linkedEvent) {
        throw new NotFoundException(
          'Selected attendance event was not found in this group',
        );
      }
      if (!dto.requestDate) {
        requestDate = String(linkedEvent.eventDate).slice(0, 10);
      }
    }

    if (requestDate < today) {
      throw new BadRequestException(
        'Permission or delay requests cannot be submitted for past dates',
      );
    }

    const req = this.permissionsRepo.create({
      id: uuidv4(),
      christianId,
      groupId: dto.groupId,
      eventId: linkedEvent?.id || null,
      requestType: dto.requestType,
      requestDate,
      expectedArrivalTime:
        dto.requestType === 'DELAY'
          ? dto.expectedArrivalTime?.trim() || null
          : null,
      reason: dto.reason.trim(),
      status: PermissionRequestStatus.PENDING,
    });

    const saved = await this.permissionsRepo.save(req);
    return this.permissionsRepo.findOne({
      where: { id: saved.id },
      relations: ['group', 'event'],
    });
  }

  async reviewPermissionRequest(
    requestId: string,
    dto: ReviewPermissionRequestDto,
    user: AuthenticatedUser,
  ) {
    if (dto.status === PermissionRequestStatus.PENDING) {
      throw new BadRequestException(
        'Review status must be APPROVED or REJECTED',
      );
    }

    const req = await this.permissionsRepo.findOne({
      where: { id: requestId },
    });
    if (!req) {
      throw new NotFoundException('Permission request not found');
    }

    await this.assertIsGroupRepresenter(req.groupId, user);

    req.status = dto.status;
    req.reviewNotes = dto.reviewNotes?.trim() || null;
    req.reviewedBy = user.id;
    req.reviewedAt = new Date();

    return this.permissionsRepo.save(req);
  }

  async getChristianDirectory(user: AuthenticatedUser, search?: string) {
    await this.assertRepresenterOrAdmin(user);

    const qb = this.christiansRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.homecell', 'homecell')
      .where('c.isDeleted = :isDeleted', { isDeleted: false })
      .orderBy('c.firstName', 'ASC')
      .addOrderBy('c.lastName', 'ASC')
      .take(150);

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        new Brackets((b) => {
          b.where('c.firstName LIKE :term', { term })
            .orWhere('c.lastName LIKE :term', { term })
            .orWhere('c.phoneNumber LIKE :term', { term })
            .orWhere('c.registrationNumber LIKE :term', { term });
        }),
      );
    }

    const items = await qb.getMany();
    return items.map((c) => this.mapChristianSummary(c));
  }

  async getGroupDetails(groupId: string, user: AuthenticatedUser) {
    const { group, canManageAttendance } = await this.assertCanViewGroup(
      groupId,
      user,
    );
    const representers = this.extractRepresenters(group);

    const members = await this.membersRepo.find({
      where: { groupId },
      relations: ['christian', 'christian.homecell'],
      order: { createdAt: 'ASC' },
    });

    const events = await this.eventsRepo.find({
      where: { groupId },
      relations: ['records'],
      order: { eventDate: 'DESC', createdAt: 'DESC' },
    });

    const permissionRequests = await this.permissionsRepo.find({
      where: { groupId },
      relations: ['christian', 'event'],
      order: { requestDate: 'DESC', createdAt: 'DESC' },
    });

    const sortedMembers = [...members]
      .filter((m) => m.christian && !m.christian.isDeleted)
      .sort((a, b) =>
        `${a.christian.firstName} ${a.christian.lastName}`.localeCompare(
          `${b.christian.firstName} ${b.christian.lastName}`,
        ),
      );

    return {
      canManageAttendance,
      group: {
        id: group.id,
        name: group.name,
        description: group.description,
        representerId: representers[0]?.id || group.representerId || null,
        representerIds: representers.map((r) => r.id),
        representer: representers[0] || null,
        representers,
        isActive: group.isActive,
        createdAt: group.createdAt,
      },
      members: sortedMembers.map((m) => ({
        memberId: m.id,
        christianId: m.christianId,
        addedAt: m.createdAt,
        christian: this.mapChristianSummary(m.christian),
      })),
      events: events.map((ev) => {
        const distinctDates = new Set(
          (ev.records || [])
            .map((r) => String(r.attendanceDate).slice(0, 10))
            .filter(Boolean),
        );
        const presentMemberIds = new Set(
          (ev.records || [])
            .filter((r) => r.isPresent)
            .map((r) => r.christianId),
        );
        const presentCount = presentMemberIds.size;
        const totalPresentMarks = (ev.records || []).filter(
          (r) => r.isPresent,
        ).length;
        const recordedCount = ev.records?.length || 0;
        return {
          id: ev.id,
          groupId: ev.groupId,
          title: ev.title,
          eventType: ev.eventType,
          eventDate: ev.eventDate,
          notes: ev.notes,
          applicationCount: distinctDates.size || ev.applicationCount || 0,
          lastMarkedAt: ev.lastMarkedAt || null,
          presentCount,
          totalPresentMarks,
          recordedCount,
          totalMembers: sortedMembers.length,
          createdAt: ev.createdAt,
        };
      }),
      permissionRequests: permissionRequests.map((p) => ({
        id: p.id,
        christianId: p.christianId,
        christian: this.mapChristianSummary(p.christian),
        groupId: p.groupId,
        eventId: p.eventId,
        eventTitle: p.event?.title || null,
        requestType: p.requestType,
        requestDate: p.requestDate,
        expectedArrivalTime: p.expectedArrivalTime,
        reason: p.reason,
        status: p.status,
        reviewNotes: p.reviewNotes,
        createdAt: p.createdAt,
      })),
    };
  }

  async addMembers(
    groupId: string,
    christianIds: string[],
    user: AuthenticatedUser,
  ) {
    await this.assertIsGroupRepresenter(groupId, user);

    const uniqueIds = Array.from(new Set(christianIds));
    const validChristians = await this.christiansRepo.find({
      where: { id: In(uniqueIds), isDeleted: false },
    });
    if (validChristians.length === 0) {
      throw new BadRequestException('No valid Christians selected');
    }

    const existing = await this.membersRepo.find({
      where: { groupId, christianId: In(uniqueIds) },
    });
    const existingSet = new Set(existing.map((m) => m.christianId));

    const toInsert = validChristians
      .filter((c) => !existingSet.has(c.id))
      .map((c) =>
        this.membersRepo.create({
          id: uuidv4(),
          groupId,
          christianId: c.id,
          addedBy: user.id,
        }),
      );

    if (toInsert.length > 0) {
      await this.membersRepo.save(toInsert);
    }

    return {
      addedCount: toInsert.length,
      skippedCount: validChristians.length - toInsert.length,
    };
  }

  async removeMember(
    groupId: string,
    christianId: string,
    user: AuthenticatedUser,
  ) {
    await this.assertIsGroupRepresenter(groupId, user);
    const membership = await this.membersRepo.findOne({
      where: { groupId, christianId },
    });
    if (!membership) {
      throw new NotFoundException('Member not found in this group');
    }
    await this.membersRepo.remove(membership);
    return { deleted: true, christianId };
  }

  async createEvent(
    groupId: string,
    dto: CreateAttendanceEventDto,
    user: AuthenticatedUser,
  ) {
    await this.assertIsGroupRepresenter(groupId, user);

    const event = this.eventsRepo.create({
      id: uuidv4(),
      groupId,
      title: dto.title.trim(),
      eventType: dto.eventType?.trim() || 'Practice',
      eventDate: dto.eventDate,
      notes: dto.notes?.trim() || null,
      createdBy: user.id,
    });

    return this.eventsRepo.save(event);
  }

  async deleteEvent(eventId: string, user: AuthenticatedUser) {
    const event = await this.eventsRepo.findOne({ where: { id: eventId } });
    if (!event) {
      throw new NotFoundException('Attendance event not found');
    }
    await this.assertIsGroupRepresenter(event.groupId, user);
    await this.eventsRepo.remove(event);
    return { deleted: true, id: eventId };
  }

  async getEventRoster(eventId: string, user: AuthenticatedUser, date?: string) {
    const event = await this.eventsRepo.findOne({
      where: { id: eventId },
      relations: [
        'group',
        'group.representer',
        'group.representers',
        'group.representers.christian',
      ],
    });
    if (!event) {
      throw new NotFoundException('Attendance event not found');
    }
    const { canManageAttendance } = await this.assertCanViewGroup(
      event.groupId,
      user,
    );

    const representers = event.group
      ? this.extractRepresenters(event.group)
      : [];

    const members = await this.membersRepo.find({
      where: { groupId: event.groupId },
      relations: ['christian', 'christian.homecell'],
    });

    const records = await this.recordsRepo.find({
      where: { eventId },
      relations: ['christian', 'christian.homecell'],
    });

    const selectedDate = date
      ? String(date).slice(0, 10)
      : this.toDateKey(new Date());

    const recordedDates = Array.from(
      new Set(
        records
          .map((r) => String(r.attendanceDate).slice(0, 10))
          .filter(Boolean),
      ),
    ).sort((a, b) => b.localeCompare(a));

    const dateRecords = records.filter(
      (r) => String(r.attendanceDate).slice(0, 10) === selectedDate,
    );
    const dateRecordMap = new Map(dateRecords.map((r) => [r.christianId, r]));

    const cumulatedPresentMap = new Map<string, number>();
    const nonMemberRecordMap = new Map<string, AttendanceRecord>();
    for (const r of records) {
      if (r.isPresent) {
        cumulatedPresentMap.set(
          r.christianId,
          (cumulatedPresentMap.get(r.christianId) || 0) + 1,
        );
      }
      if (!nonMemberRecordMap.has(r.christianId)) {
        nonMemberRecordMap.set(r.christianId, r);
      }
    }

    const groupPermissions = await this.permissionsRepo.find({
      where: { groupId: event.groupId },
      order: { createdAt: 'DESC' },
    });
    const permByChristian = new Map<
      string,
      {
        id: string;
        requestType: string;
        status: string;
        expectedArrivalTime: string | null;
        reason: string;
      }
    >();
    for (const p of groupPermissions) {
      const reqDate = String(p.requestDate).slice(0, 10);
      const matchesDate = reqDate === selectedDate;
      const matchesEvent = !p.eventId || p.eventId === event.id;
      if (matchesDate && matchesEvent && !permByChristian.has(p.christianId)) {
        permByChristian.set(p.christianId, {
          id: p.id,
          requestType: p.requestType,
          status: p.status,
          expectedArrivalTime: p.expectedArrivalTime,
          reason: p.reason,
        });
      }
    }

    const memberIdSet = new Set(members.map((m) => m.christianId));
    const totalDays = recordedDates.length;

    const combinedEntries = [
      ...members
        .filter((m) => m.christian && !m.christian.isDeleted)
        .map((m) => {
          const rec = dateRecordMap.get(m.christianId);
          return {
            christianId: m.christianId,
            christian: this.mapChristianSummary(m.christian)!,
            isPresent: rec ? Boolean(rec.isPresent) : false,
            presentCount: cumulatedPresentMap.get(m.christianId) || 0,
            appliedCount: totalDays,
            remarks: rec?.remarks || '',
            markedAt: rec?.markedAt || null,
            hasSavedRecord: Boolean(rec),
            permissionRequest: permByChristian.get(m.christianId) || null,
          };
        }),
      ...Array.from(nonMemberRecordMap.values())
        .filter(
          (r) =>
            !memberIdSet.has(r.christianId) &&
            r.christian &&
            !r.christian.isDeleted,
        )
        .map((r) => {
          const rec = dateRecordMap.get(r.christianId);
          return {
            christianId: r.christianId,
            christian: this.mapChristianSummary(r.christian)!,
            isPresent: rec ? Boolean(rec.isPresent) : false,
            presentCount: cumulatedPresentMap.get(r.christianId) || 0,
            appliedCount: totalDays,
            remarks: rec?.remarks || '',
            markedAt: rec?.markedAt || null,
            hasSavedRecord: Boolean(rec),
            permissionRequest: permByChristian.get(r.christianId) || null,
          };
        }),
    ].sort((a, b) =>
      `${a.christian.firstName} ${a.christian.lastName}`.localeCompare(
        `${b.christian.firstName} ${b.christian.lastName}`,
      ),
    );

    const totalMembers = combinedEntries.length;
    const presentCount = combinedEntries.filter((e) => e.isPresent).length;
    const totalPresentMarks = records.filter((r) => r.isPresent).length;
    const absentCount = totalMembers - presentCount;
    const attendanceRate =
      totalMembers > 0 ? Math.round((presentCount / totalMembers) * 100) : 0;

    return {
      canManageAttendance,
      event: {
        id: event.id,
        groupId: event.groupId,
        title: event.title,
        eventType: event.eventType,
        eventDate: event.eventDate,
        notes: event.notes,
        applicationCount: totalDays,
        lastMarkedAt: event.lastMarkedAt || null,
        groupName: event.group?.name || '',
        representer: representers[0] || null,
        representers,
      },
      roster: combinedEntries,
      summary: {
        selectedDate,
        hasSavedForDate: dateRecords.length > 0,
        recordedDates,
        totalMembers,
        presentCount,
        absentCount,
        attendanceRate,
        applicationCount: totalDays,
        totalPresentMarks,
      },
    };
  }

  async saveAttendanceRecords(
    eventId: string,
    dto: SaveAttendanceRecordsDto,
    user: AuthenticatedUser,
  ) {
    const event = await this.eventsRepo.findOne({ where: { id: eventId } });
    if (!event) {
      throw new NotFoundException('Attendance event not found');
    }
    await this.assertIsGroupRepresenter(event.groupId, user);

    const attendanceDate = dto.attendanceDate
      ? String(dto.attendanceDate).slice(0, 10)
      : this.toDateKey(new Date());

    const existing = await this.recordsRepo.find({
      where: { eventId, attendanceDate },
    });
    const existingMap = new Map(existing.map((r) => [r.christianId, r]));
    const now = new Date();

    const toSave = dto.records.map((item) => {
      const current = existingMap.get(item.christianId);
      if (current) {
        current.isPresent = item.isPresent;
        current.presentCount = item.isPresent ? 1 : 0;
        current.appliedCount = 1;
        current.remarks = item.remarks?.trim() || null;
        current.markedBy = user.id;
        current.markedAt = now;
        return current;
      }
      return this.recordsRepo.create({
        id: uuidv4(),
        eventId,
        christianId: item.christianId,
        attendanceDate,
        isPresent: item.isPresent,
        presentCount: item.isPresent ? 1 : 0,
        appliedCount: 1,
        remarks: item.remarks?.trim() || null,
        markedBy: user.id,
        markedAt: now,
      });
    });

    if (toSave.length > 0) {
      await this.recordsRepo.save(toSave);
    }

    const allEventRecords = await this.recordsRepo.find({
      where: { eventId },
      select: ['attendanceDate'],
    });
    const distinctDays = new Set(
      allEventRecords
        .map((r) => String(r.attendanceDate).slice(0, 10))
        .filter(Boolean),
    );
    event.applicationCount = distinctDays.size;
    event.lastMarkedAt = now;
    await this.eventsRepo.save(event);

    return this.getEventRoster(eventId, user, attendanceDate);
  }

  async getGroupReport(
    groupId: string,
    user: AuthenticatedUser,
    fromDate?: string,
    toDate?: string,
  ) {
    const { group } = await this.assertCanViewGroup(groupId, user);
    const representers = this.extractRepresenters(group);

    const members = await this.membersRepo.find({
      where: { groupId },
      relations: ['christian', 'christian.homecell'],
    });
    const activeMembers = members
      .filter((m) => m.christian && !m.christian.isDeleted)
      .sort((a, b) =>
        `${a.christian.firstName} ${a.christian.lastName}`.localeCompare(
          `${b.christian.firstName} ${b.christian.lastName}`,
        ),
      );

    const eventsQb = this.eventsRepo
      .createQueryBuilder('ev')
      .leftJoinAndSelect('ev.records', 'rec')
      .where('ev.groupId = :groupId', { groupId })
      .orderBy('ev.eventDate', 'DESC')
      .addOrderBy('ev.createdAt', 'DESC');

    const events = await eventsQb.getMany();
    const totalMembersCount = activeMembers.length;

    const filterRecordByDate = (rec: AttendanceRecord) => {
      const recDate = String(rec.attendanceDate).slice(0, 10);
      if (fromDate && recDate < fromDate) return false;
      if (toDate && recDate > toDate) return false;
      return true;
    };

    const filteredEvents = events
      .map((ev) => {
        const filteredRecords = (ev.records || []).filter(filterRecordByDate);
        const evDate = String(ev.eventDate).slice(0, 10);
        const eventDateInRange =
          (!fromDate || evDate >= fromDate) && (!toDate || evDate <= toDate);
        return {
          ev,
          filteredRecords,
          include: filteredRecords.length > 0 || eventDateInRange,
        };
      })
      .filter((item) => item.include);

    let totalRecordedDays = 0;

    const eventSummaries = filteredEvents.map(({ ev, filteredRecords }) => {
      const distinctDates = new Set(
        filteredRecords
          .map((r) => String(r.attendanceDate).slice(0, 10))
          .filter(Boolean),
      );
      const daysRecorded = distinctDates.size;
      totalRecordedDays += daysRecorded;

      const totalPresentMarks = filteredRecords.filter(
        (r) => r.isPresent,
      ).length;
      const totalPossibleForEvent =
        daysRecorded > 0
          ? daysRecorded * totalMembersCount
          : totalMembersCount;
      const rate =
        totalPossibleForEvent > 0
          ? Math.round((totalPresentMarks / totalPossibleForEvent) * 100)
          : 0;

      return {
        id: ev.id,
        title: ev.title,
        eventType: ev.eventType,
        eventDate: ev.eventDate,
        applicationCount: daysRecorded,
        totalPresentMarks,
        presentCount: totalPresentMarks,
        absentCount: Math.max(0, totalPossibleForEvent - totalPresentMarks),
        totalCount: totalPossibleForEvent,
        rate,
      };
    });

    const memberStats = activeMembers.map((m) => {
      let attendedCount = 0;
      filteredEvents.forEach(({ filteredRecords }) => {
        attendedCount += filteredRecords.filter(
          (r) => r.christianId === m.christianId && r.isPresent,
        ).length;
      });
      const eventsHeld = totalRecordedDays;
      const absentCount = Math.max(0, eventsHeld - attendedCount);
      const rate =
        eventsHeld > 0 ? Math.round((attendedCount / eventsHeld) * 100) : 0;

      return {
        christianId: m.christianId,
        christian: this.mapChristianSummary(m.christian)!,
        eventsHeld,
        attendedCount,
        absentCount,
        rate,
      };
    });

    const totalPossibleAttendances = totalRecordedDays * totalMembersCount;
    const totalPresentAcrossAll = eventSummaries.reduce(
      (sum, ev) => sum + ev.totalPresentMarks,
      0,
    );
    const overallRate =
      totalPossibleAttendances > 0
        ? Math.round((totalPresentAcrossAll / totalPossibleAttendances) * 100)
        : 0;

    return {
      group: {
        id: group.id,
        name: group.name,
        description: group.description,
        representer: representers[0] || null,
        representers,
      },
      filters: {
        fromDate: fromDate || null,
        toDate: toDate || null,
      },
      summary: {
        totalMembers: totalMembersCount,
        totalEvents: filteredEvents.length,
        overallAttendanceRate: overallRate,
      },
      events: eventSummaries,
      members: memberStats,
    };
  }

  async generateEventReportPdf(
    eventId: string,
    user: AuthenticatedUser,
    date?: string,
  ) {
    const data = await this.getEventRoster(eventId, user, date);
    const settings = await this.churchSettingsService.getSettings();

    const buffer = await new Promise<Buffer>((resolve) => {
      const doc = new PDFDocument({ size: 'A4', margin: 42 });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      const pageWidth = doc.page.width;

      doc.rect(0, 0, pageWidth, 84).fill('#15294b');
      doc
        .font('Helvetica-Bold')
        .fontSize(15)
        .fillColor('#ffffff')
        .text(
          settings.churchName || 'ANGLICAN CHURCH OF RWANDA REMERA PARISH',
          42,
          22,
          { align: 'center', width: pageWidth - 84 },
        );
      doc
        .font('Helvetica')
        .fontSize(10.5)
        .fillColor('#fcd34d')
        .text(
          `${data.event.groupName} — Event Attendance Report`,
          42,
          48,
          { align: 'center', width: pageWidth - 84 },
        );

      let y = 102;
      doc
        .roundedRect(42, y, pageWidth - 84, 72, 5)
        .fillAndStroke('#f8fafc', '#cbd5e1');

      const dateStr = new Date(data.event.eventDate).toLocaleDateString(
        'en-US',
        {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        },
      );
      const repNames =
        data.event.representers.length > 0
          ? data.event.representers
              .map((r) => `${r.firstName} ${r.lastName}`)
              .join(', ')
          : 'N/A';

      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#15294b')
        .text(`Event: ${data.event.title} (${data.event.eventType})`, 56, y + 12)
        .font('Helvetica')
        .fillColor('#334155')
        .text(`Date: ${data.summary.selectedDate} (${dateStr})   |   Representers: ${repNames}`, 56, y + 30, {
          width: pageWidth - 112,
          ellipsis: true,
        })
        .font('Helvetica-Bold')
        .text(
          `Summary: ${data.summary.presentCount} Present / ${data.summary.absentCount} Absent (${data.summary.totalMembers} Total — ${data.summary.attendanceRate}% | Applied ${data.summary.applicationCount}x, ${data.summary.totalPresentMarks} Marks)`,
          56,
          y + 48,
        );

      y += 90;
      const colWidths = [32, 165, 95, 78, 141];
      const headers = ['#', 'Christian Name', 'Phone', 'Status', 'Remarks'];

      doc.rect(42, y, pageWidth - 84, 24).fill('#15294b');
      let colX = 46;
      headers.forEach((h, i) => {
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#ffffff')
          .text(h, colX, y + 7, { width: colWidths[i] - 6 });
        colX += colWidths[i];
      });
      y += 24;

      data.roster.forEach((entry, idx) => {
        if (y > doc.page.height - 70) {
          doc.addPage();
          y = 48;
        }
        const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        doc
          .rect(42, y, pageWidth - 84, 24)
          .fillAndStroke(rowBg, '#e2e8f0');

        const statusLabel =
          data.summary.applicationCount > 1
            ? `${entry.isPresent ? 'PRESENT' : 'ABSENT'} (${entry.presentCount}/${data.summary.applicationCount})`
            : entry.isPresent
              ? 'PRESENT'
              : 'ABSENT';
        const vals = [
          String(idx + 1),
          `${entry.christian.firstName} ${entry.christian.lastName}`,
          entry.christian.phoneNumber || '—',
          statusLabel,
          entry.remarks || '—',
        ];

        let cx = 46;
        vals.forEach((v, i) => {
          doc
            .font(i === 3 ? 'Helvetica-Bold' : 'Helvetica')
            .fontSize(8.5)
            .fillColor(
              i === 3 ? (entry.isPresent ? '#15803d' : '#b91c1c') : '#0f172a',
            )
            .text(v, cx, y + 7, {
              width: colWidths[i] - 6,
              height: 14,
              ellipsis: true,
            });
          cx += colWidths[i];
        });
        y += 24;
      });

      doc.end();
    });

    const safeSlug = data.event.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40);
    return {
      buffer,
      filename: `attendance-${safeSlug}-${data.event.eventDate}.pdf`,
    };
  }

  async generateGroupReportPdf(
    groupId: string,
    user: AuthenticatedUser,
    fromDate?: string,
    toDate?: string,
  ) {
    const report = await this.getGroupReport(groupId, user, fromDate, toDate);
    const settings = await this.churchSettingsService.getSettings();

    const buffer = await new Promise<Buffer>((resolve) => {
      const doc = new PDFDocument({ size: 'A4', margin: 42 });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      const pageWidth = doc.page.width;

      doc.rect(0, 0, pageWidth, 84).fill('#15294b');
      doc
        .font('Helvetica-Bold')
        .fontSize(15)
        .fillColor('#ffffff')
        .text(
          settings.churchName || 'ANGLICAN CHURCH OF RWANDA REMERA PARISH',
          42,
          22,
          { align: 'center', width: pageWidth - 84 },
        );
      doc
        .font('Helvetica')
        .fontSize(10.5)
        .fillColor('#fcd34d')
        .text(
          `${report.group.name} — Group Attendance Summary Report`,
          42,
          48,
          { align: 'center', width: pageWidth - 84 },
        );

      let y = 102;
      doc
        .roundedRect(42, y, pageWidth - 84, 58, 5)
        .fillAndStroke('#f8fafc', '#cbd5e1');

      const repNames =
        report.group.representers.length > 0
          ? report.group.representers
              .map((r) => `${r.firstName} ${r.lastName}`)
              .join(', ')
          : 'N/A';

      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#15294b')
        .text(`Group: ${report.group.name}   |   Representers: ${repNames}`, 56, y + 12, {
          width: pageWidth - 112,
          ellipsis: true,
        })
        .font('Helvetica')
        .fillColor('#334155')
        .text(
          `Members: ${report.summary.totalMembers}   |   Events Held: ${report.summary.totalEvents}   |   Overall Attendance Rate: ${report.summary.overallAttendanceRate}%`,
          56,
          y + 32,
        );

      y += 76;

      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#15294b')
        .text('Member Attendance Breakdown', 42, y);
      y += 18;

      const mCols = [30, 170, 95, 70, 70, 76];
      const mHeaders = ['#', 'Member Name', 'Phone', 'Attended', 'Missed', 'Rate'];
      doc.rect(42, y, pageWidth - 84, 24).fill('#15294b');
      let mx = 46;
      mHeaders.forEach((h, i) => {
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#ffffff')
          .text(h, mx, y + 7, { width: mCols[i] - 6 });
        mx += mCols[i];
      });
      y += 24;

      report.members.forEach((m, idx) => {
        if (y > doc.page.height - 70) {
          doc.addPage();
          y = 48;
        }
        const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        doc
          .rect(42, y, pageWidth - 84, 22)
          .fillAndStroke(rowBg, '#e2e8f0');

        const vals = [
          String(idx + 1),
          `${m.christian.firstName} ${m.christian.lastName}`,
          m.christian.phoneNumber,
          `${m.attendedCount}/${m.eventsHeld}`,
          String(m.absentCount),
          `${m.rate}%`,
        ];

        let cx = 46;
        vals.forEach((v, i) => {
          doc
            .font(i === 5 ? 'Helvetica-Bold' : 'Helvetica')
            .fontSize(8.5)
            .fillColor('#0f172a')
            .text(v, cx, y + 6, {
              width: mCols[i] - 6,
              height: 14,
              ellipsis: true,
            });
          cx += mCols[i];
        });
        y += 22;
      });

      y += 18;
      if (y > doc.page.height - 100) {
        doc.addPage();
        y = 48;
      }

      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#15294b')
        .text('Events Log', 42, y);
      y += 18;

      const eCols = [85, 190, 95, 75, 66];
      const eHeaders = ['Date', 'Event Title', 'Type', 'Present', 'Rate'];
      doc.rect(42, y, pageWidth - 84, 24).fill('#15294b');
      let ex = 46;
      eHeaders.forEach((h, i) => {
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#ffffff')
          .text(h, ex, y + 7, { width: eCols[i] - 6 });
        ex += eCols[i];
      });
      y += 24;

      report.events.forEach((ev, idx) => {
        if (y > doc.page.height - 70) {
          doc.addPage();
          y = 48;
        }
        const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        doc
          .rect(42, y, pageWidth - 84, 22)
          .fillAndStroke(rowBg, '#e2e8f0');

        const vals = [
          String(ev.eventDate).slice(0, 10),
          ev.title,
          ev.eventType,
          `${ev.presentCount}/${ev.totalCount}`,
          `${ev.rate}%`,
        ];

        let cx = 46;
        vals.forEach((v, i) => {
          doc
            .font('Helvetica')
            .fontSize(8.5)
            .fillColor('#0f172a')
            .text(v, cx, y + 6, {
              width: eCols[i] - 6,
              height: 14,
              ellipsis: true,
            });
          cx += eCols[i];
        });
        y += 22;
      });

      doc.end();
    });

    const safeSlug = report.group.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40);
    return {
      buffer,
      filename: `group-attendance-report-${safeSlug}.pdf`,
    };
  }
}
