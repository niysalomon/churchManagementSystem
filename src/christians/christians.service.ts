import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  ChurchGroup,
  NoteCategory,
  ProfileStatus,
  UserRole,
  VisitStatus,
  VisitType,
} from '../common/enums/domain.enums';
import { generateYearlyCode } from '../common/utils/sequence.util';
import { HomecellsService } from '../homecells/homecells.service';
import { AdminUpdateChristianDto } from './dto/admin-update-christian.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import {
  CreateChristianVisitDto,
  UpdateChristianVisitDto,
} from './dto/christian-visit.dto';
import { CreateChristianNoteDto } from './dto/create-christian-note.dto';
import { CreateChristianDto } from './dto/create-christian.dto';
import { QueryChristiansDto } from './dto/query-christians.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChristianNote } from './entities/christian-note.entity';
import { ChristianVisit } from './entities/christian-visit.entity';
import { Christian } from './entities/christian.entity';

@Injectable()
export class ChristiansService {
  constructor(
    @InjectRepository(Christian)
    private readonly christiansRepo: Repository<Christian>,
    @InjectRepository(ChristianNote)
    private readonly notesRepo: Repository<ChristianNote>,
    @InjectRepository(ChristianVisit)
    private readonly visitsRepo: Repository<ChristianVisit>,
    private readonly homecellsService: HomecellsService,
  ) {}

  private async assertUniquePhoneAndEmail(
    phoneNumber: string | undefined,
    email: string | null | undefined,
    excludeId?: string,
  ) {
    if (phoneNumber !== undefined) {
      const normalizedPhone = phoneNumber.replace(/\s+/g, '');
      const qb = this.christiansRepo
        .createQueryBuilder('c')
        .where("REPLACE(c.phone_number, ' ', '') = :normalizedPhone", {
          normalizedPhone,
        });
      if (excludeId) {
        qb.andWhere('c.id != :excludeId', { excludeId });
      }
      const phoneDup = await qb.getOne();
      if (phoneDup) {
        throw new ConflictException('Phone number is already registered');
      }
    }

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const qb = this.christiansRepo
        .createQueryBuilder('c')
        .where('c.email = :normalizedEmail', { normalizedEmail });
      if (excludeId) {
        qb.andWhere('c.id != :excludeId', { excludeId });
      }
      const emailDup = await qb.getOne();
      if (emailDup) {
        throw new ConflictException('Email address is already registered');
      }
    }
  }

  async createByAdmin(
    dto: CreateChristianDto,
    adminId: string,
  ): Promise<Christian> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const phoneNumber = dto.phoneNumber.trim();
    const email = dto.email ? dto.email.toLowerCase().trim() : null;
    await this.assertUniquePhoneAndEmail(phoneNumber, email);

    await this.homecellsService.findActiveByIdOrFail(dto.homecellId);

    const passwordHash = await argon2.hash(dto.password);
    const registrationNumber = await generateYearlyCode(
      this.christiansRepo,
      'registrationNumber',
      'CHR',
    );

    const christian = this.christiansRepo.create({
      id: uuidv4(),
      registrationNumber,
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      phoneNumber,
      email,
      timeYouHaveBeenHere: dto.timeYouHaveBeenHere,
      gender: dto.gender,
      homecellId: dto.homecellId,
      profilePictureUrl: dto.profilePictureUrl || null,
      isBaptized: Boolean(dto.isBaptized),
      baptismDate: dto.isBaptized ? dto.baptismDate || null : null,
      baptizedBy: dto.isBaptized ? dto.baptizedBy?.trim() || null : null,
      baptismGodparent1: dto.isBaptized
        ? dto.baptismGodparent1?.trim() || null
        : null,
      baptismGodparent2: dto.isBaptized
        ? dto.baptismGodparent2?.trim() || null
        : null,
      baptismGodparent3: dto.isBaptized
        ? dto.baptismGodparent3?.trim() || null
        : null,
      isConfirmed: Boolean(dto.isConfirmed),
      confirmationDate: dto.isConfirmed ? dto.confirmationDate || null : null,
      confirmedBy: dto.isConfirmed ? dto.confirmedBy?.trim() || null : null,
      confirmationGodparent1: dto.isConfirmed
        ? dto.confirmationGodparent1?.trim() || null
        : null,
      confirmationGodparent2: dto.isConfirmed
        ? dto.confirmationGodparent2?.trim() || null
        : null,
      confirmationGodparent3: dto.isConfirmed
        ? dto.confirmationGodparent3?.trim() || null
        : null,
      hasGroup: Boolean(dto.hasGroup),
      churchGroup: dto.hasGroup ? dto.churchGroup || null : null,
      otherGroupName:
        dto.hasGroup && dto.churchGroup === ChurchGroup.OTHERS
          ? dto.otherGroupName?.trim() || null
          : null,
      passwordHash,
      role: UserRole.CHRISTIAN,
      profileStatus: ProfileStatus.ACTIVE,
      isDeleted: false,
      createdBy: adminId,
    });

    const saved = await this.christiansRepo.save(christian);
    return this.findOne(saved.id, true);
  }

  async findAll(query: QueryChristiansDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const qb = this.christiansRepo
      .createQueryBuilder('christian')
      .leftJoinAndSelect('christian.homecell', 'homecell')
      .leftJoinAndSelect('christian.certificates', 'certificate');

    if (query.onlyDeleted) {
      qb.andWhere('christian.isDeleted = :isDeleted', { isDeleted: true });
    } else if (!query.includeDeleted) {
      qb.andWhere('christian.isDeleted = :isDeleted', { isDeleted: false });
    }

    if (query.profileStatus) {
      qb.andWhere('christian.profileStatus = :profileStatus', {
        profileStatus: query.profileStatus,
      });
    }

    if (query.gender) {
      qb.andWhere('christian.gender = :gender', { gender: query.gender });
    }

    if (query.homecellId) {
      qb.andWhere('christian.homecellId = :homecellId', {
        homecellId: query.homecellId,
      });
    }

    if (query.search?.trim()) {
      const search = `%${query.search.trim()}%`;
      qb.andWhere(
        '(christian.firstName LIKE :search OR christian.lastName LIKE :search OR christian.email LIKE :search OR christian.phoneNumber LIKE :search OR christian.registrationNumber LIKE :search)',
        { search },
      );
    }

    qb.orderBy('christian.createdAt', 'DESC').skip(skip).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, includeDeleted = false): Promise<Christian> {
    const qb = this.christiansRepo
      .createQueryBuilder('christian')
      .leftJoinAndSelect('christian.homecell', 'homecell')
      .leftJoinAndSelect('christian.certificates', 'certificate')
      .where('christian.id = :id', { id });

    if (!includeDeleted) {
      qb.andWhere('christian.isDeleted = :isDeleted', { isDeleted: false });
    }

    const christian = await qb.getOne();
    if (!christian) {
      throw new NotFoundException('Christian record not found');
    }
    return christian;
  }

  private applySacramentFields(
    christian: Christian,
    dto: {
      isBaptized?: boolean;
      baptismDate?: string | null;
      baptizedBy?: string | null;
      baptismGodparent1?: string | null;
      baptismGodparent2?: string | null;
      baptismGodparent3?: string | null;
      isConfirmed?: boolean;
      confirmationDate?: string | null;
      confirmedBy?: string | null;
      confirmationGodparent1?: string | null;
      confirmationGodparent2?: string | null;
      confirmationGodparent3?: string | null;
      hasGroup?: boolean;
      churchGroup?: ChurchGroup | null;
      otherGroupName?: string | null;
    },
  ) {
    if (dto.isBaptized !== undefined) {
      christian.isBaptized = dto.isBaptized;
      if (!dto.isBaptized) {
        christian.baptismDate = null;
        christian.baptizedBy = null;
        christian.baptismGodparent1 = null;
        christian.baptismGodparent2 = null;
        christian.baptismGodparent3 = null;
      }
    }
    if (christian.isBaptized) {
      if (dto.baptismDate !== undefined)
        christian.baptismDate = dto.baptismDate || null;
      if (dto.baptizedBy !== undefined)
        christian.baptizedBy = dto.baptizedBy?.trim() || null;
      if (dto.baptismGodparent1 !== undefined)
        christian.baptismGodparent1 = dto.baptismGodparent1?.trim() || null;
      if (dto.baptismGodparent2 !== undefined)
        christian.baptismGodparent2 = dto.baptismGodparent2?.trim() || null;
      if (dto.baptismGodparent3 !== undefined)
        christian.baptismGodparent3 = dto.baptismGodparent3?.trim() || null;
    }

    if (dto.isConfirmed !== undefined) {
      christian.isConfirmed = dto.isConfirmed;
      if (!dto.isConfirmed) {
        christian.confirmationDate = null;
        christian.confirmedBy = null;
        christian.confirmationGodparent1 = null;
        christian.confirmationGodparent2 = null;
        christian.confirmationGodparent3 = null;
      }
    }
    if (christian.isConfirmed) {
      if (dto.confirmationDate !== undefined)
        christian.confirmationDate = dto.confirmationDate || null;
      if (dto.confirmedBy !== undefined)
        christian.confirmedBy = dto.confirmedBy?.trim() || null;
      if (dto.confirmationGodparent1 !== undefined)
        christian.confirmationGodparent1 =
          dto.confirmationGodparent1?.trim() || null;
      if (dto.confirmationGodparent2 !== undefined)
        christian.confirmationGodparent2 =
          dto.confirmationGodparent2?.trim() || null;
      if (dto.confirmationGodparent3 !== undefined)
        christian.confirmationGodparent3 =
          dto.confirmationGodparent3?.trim() || null;
    }

    if (dto.hasGroup !== undefined) {
      christian.hasGroup = dto.hasGroup;
      if (!dto.hasGroup) {
        christian.churchGroup = null;
        christian.otherGroupName = null;
      }
    }
    if (christian.hasGroup) {
      if (dto.churchGroup !== undefined) {
        christian.churchGroup = dto.churchGroup || null;
        if (christian.churchGroup !== ChurchGroup.OTHERS) {
          christian.otherGroupName = null;
        }
      }
      if (
        dto.otherGroupName !== undefined &&
        christian.churchGroup === ChurchGroup.OTHERS
      ) {
        christian.otherGroupName = dto.otherGroupName?.trim() || null;
      }
    }
  }

  async adminUpdate(
    id: string,
    dto: AdminUpdateChristianDto,
  ): Promise<Christian> {
    const christian = await this.findOne(id, true);

    const nextEmail =
      dto.email !== undefined
        ? dto.email
          ? dto.email.toLowerCase().trim()
          : null
        : undefined;
    const nextPhone =
      dto.phoneNumber !== undefined ? dto.phoneNumber.trim() : undefined;

    await this.assertUniquePhoneAndEmail(nextPhone, nextEmail, id);

    if (nextEmail !== undefined) christian.email = nextEmail;
    if (nextPhone !== undefined) christian.phoneNumber = nextPhone;

    if (dto.homecellId && dto.homecellId !== christian.homecellId) {
      await this.homecellsService.findActiveByIdOrFail(dto.homecellId);
      christian.homecellId = dto.homecellId;
    }

    if (dto.firstName !== undefined) christian.firstName = dto.firstName.trim();
    if (dto.lastName !== undefined) christian.lastName = dto.lastName.trim();
    if (dto.profilePictureUrl !== undefined)
      christian.profilePictureUrl = dto.profilePictureUrl || null;
    if (dto.profilePictureUrl !== undefined)
      christian.profilePictureUrl = dto.profilePictureUrl || null;
    if (dto.timeYouHaveBeenHere !== undefined)
      christian.timeYouHaveBeenHere = dto.timeYouHaveBeenHere;
    if (dto.gender !== undefined) christian.gender = dto.gender;
    if (dto.profileStatus !== undefined)
      christian.profileStatus = dto.profileStatus;
    if (dto.role !== undefined) christian.role = dto.role;
    if (dto.otherRole !== undefined) {
      christian.otherRole = dto.otherRole?.trim() || null;
    }
    this.applySacramentFields(christian, dto);

    await this.christiansRepo.save(christian);
    return this.findOne(id, true);
  }

  async updateStatus(
    id: string,
    profileStatus: ProfileStatus,
  ): Promise<Christian> {
    const christian = await this.findOne(id, false);
    christian.profileStatus = profileStatus;
    await this.christiansRepo.save(christian);
    return this.findOne(id, false);
  }

  async softDelete(id: string, actingUserId: string): Promise<{ message: string }> {
    if (id === actingUserId) {
      throw new BadRequestException('You cannot delete your own account');
    }
    const christian = await this.findOne(id, false);
    christian.isDeleted = true;
    await this.christiansRepo.save(christian);
    return { message: 'Christian record soft-deleted successfully' };
  }

  async restore(id: string): Promise<Christian> {
    const christian = await this.findOne(id, true);
    if (!christian.isDeleted) {
      throw new BadRequestException('Christian record is not deleted');
    }
    christian.isDeleted = false;
    await this.christiansRepo.save(christian);
    return this.findOne(id, false);
  }

  async updateOwnProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<Christian> {
    const christian = await this.findOne(userId, false);

    const nextEmail =
      dto.email !== undefined
        ? dto.email
          ? dto.email.toLowerCase().trim()
          : null
        : undefined;
    const nextPhone =
      dto.phoneNumber !== undefined ? dto.phoneNumber.trim() : undefined;

    await this.assertUniquePhoneAndEmail(nextPhone, nextEmail, userId);

    if (nextEmail !== undefined) christian.email = nextEmail;
    if (nextPhone !== undefined) christian.phoneNumber = nextPhone;

    if (dto.homecellId && dto.homecellId !== christian.homecellId) {
      await this.homecellsService.findActiveByIdOrFail(dto.homecellId);
      christian.homecellId = dto.homecellId;
    }

    if (dto.firstName !== undefined) christian.firstName = dto.firstName.trim();
    if (dto.lastName !== undefined) christian.lastName = dto.lastName.trim();
    if (dto.profilePictureUrl !== undefined)
      christian.profilePictureUrl = dto.profilePictureUrl || null;
    if (dto.profilePictureUrl !== undefined)
      christian.profilePictureUrl = dto.profilePictureUrl || null;
    if (dto.timeYouHaveBeenHere !== undefined)
      christian.timeYouHaveBeenHere = dto.timeYouHaveBeenHere;
    if (dto.gender !== undefined) christian.gender = dto.gender;
    this.applySacramentFields(christian, dto);

    await this.christiansRepo.save(christian);
    return this.findOne(userId, false);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    const christian = await this.christiansRepo.findOne({
      where: { id: userId, isDeleted: false },
    });
    if (!christian) {
      throw new NotFoundException('Account not found');
    }

    const valid = await argon2.verify(christian.passwordHash, dto.currentPassword);
    if (!valid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    christian.passwordHash = await argon2.hash(dto.newPassword);
    await this.christiansRepo.save(christian);
    return { message: 'Password changed successfully' };
  }

  // --- Pastoral & Administrative Notes ---

  async addNote(
    christianId: string,
    adminId: string,
    dto: CreateChristianNoteDto,
  ): Promise<ChristianNote> {
    await this.findOne(christianId, false);
    const note = this.notesRepo.create({
      id: uuidv4(),
      christianId,
      title: dto.title.trim(),
      category: dto.category ?? NoteCategory.PASTORAL,
      content: dto.content.trim(),
      createdBy: adminId,
    });
    const saved = await this.notesRepo.save(note);
    return (await this.notesRepo.findOne({
      where: { id: saved.id },
      relations: ['author'],
    })) as ChristianNote;
  }

  async getNotes(christianId: string): Promise<ChristianNote[]> {
    await this.findOne(christianId, true);
    return this.notesRepo.find({
      where: { christianId },
      relations: ['author'],
      order: { createdAt: 'DESC' },
    });
  }

  async deleteNote(noteId: string): Promise<{ message: string }> {
    const note = await this.notesRepo.findOne({ where: { id: noteId } });
    if (!note) {
      throw new NotFoundException('Note not found');
    }
    await this.notesRepo.remove(note);
    return { message: 'Note deleted successfully' };
  }

  // --- Plan Visits ---

  async planVisit(
    christianId: string,
    adminId: string,
    dto: CreateChristianVisitDto,
  ): Promise<ChristianVisit> {
    const christian = await this.findOne(christianId, false);
    const visit = this.visitsRepo.create({
      id: uuidv4(),
      christianId,
      visitDate: new Date(dto.visitDate),
      visitType: dto.visitType ?? VisitType.HOME_VISIT,
      assignedVisitorName: dto.assignedVisitorName.trim(),
      assignedVisitorPhone: dto.assignedVisitorPhone?.trim() || null,
      location:
        dto.location?.trim() || christian.homecell?.location || null,
      purpose: dto.purpose.trim(),
      status: VisitStatus.PLANNED,
      createdBy: adminId,
    });
    const saved = await this.visitsRepo.save(visit);
    return (await this.visitsRepo.findOne({
      where: { id: saved.id },
      relations: ['creator'],
    })) as ChristianVisit;
  }

  async getVisits(christianId: string): Promise<ChristianVisit[]> {
    await this.findOne(christianId, true);
    return this.visitsRepo.find({
      where: { christianId },
      relations: ['creator'],
      order: { visitDate: 'DESC' },
    });
  }

  async getAllVisits(status?: VisitStatus): Promise<ChristianVisit[]> {
    const qb = this.visitsRepo
      .createQueryBuilder('visit')
      .leftJoinAndSelect('visit.christian', 'christian')
      .leftJoinAndSelect('christian.homecell', 'homecell')
      .where('christian.isDeleted = :isDeleted', { isDeleted: false })
      .orderBy('visit.visitDate', 'ASC');

    if (status) {
      qb.andWhere('visit.status = :status', { status });
    }

    return qb.getMany();
  }

  async updateVisit(
    visitId: string,
    dto: UpdateChristianVisitDto,
  ): Promise<ChristianVisit> {
    const visit = await this.visitsRepo.findOne({ where: { id: visitId } });
    if (!visit) {
      throw new NotFoundException('Planned visit not found');
    }
    if (dto.status !== undefined) visit.status = dto.status;
    if (dto.visitDate !== undefined) visit.visitDate = new Date(dto.visitDate);
    if (dto.outcomeNotes !== undefined)
      visit.outcomeNotes = dto.outcomeNotes.trim() || null;

    await this.visitsRepo.save(visit);
    return (await this.visitsRepo.findOne({
      where: { id: visitId },
      relations: ['creator'],
    })) as ChristianVisit;
  }

  async deleteVisit(visitId: string): Promise<{ message: string }> {
    const visit = await this.visitsRepo.findOne({ where: { id: visitId } });
    if (!visit) {
      throw new NotFoundException('Planned visit not found');
    }
    await this.visitsRepo.remove(visit);
    return { message: 'Planned visit removed successfully' };
  }
}

