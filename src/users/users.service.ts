import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Christian } from '../christians/entities/christian.entity';
import { UserRole } from '../common/enums/domain.enums';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Christian)
    private readonly christiansRepo: Repository<Christian>,
  ) {}

  async findByEmail(email: string): Promise<Christian | null> {
    return this.christiansRepo.findOne({
      where: { email: email.toLowerCase().trim() },
      relations: ['homecell'],
    });
  }

  async findByPhoneNumber(phoneNumber: string): Promise<Christian | null> {
    const normalized = phoneNumber.replace(/\s+/g, '');
    return this.christiansRepo
      .createQueryBuilder('christian')
      .leftJoinAndSelect('christian.homecell', 'homecell')
      .where("REPLACE(christian.phone_number, ' ', '') = :normalized", {
        normalized,
      })
      .getOne();
  }

  async findByLoginIdentifier(identifier: string): Promise<Christian | null> {
    const trimmed = identifier.trim();
    if (trimmed.includes('@')) {
      return this.findByEmail(trimmed);
    }
    return this.findByPhoneNumber(trimmed);
  }

  async findById(id: string): Promise<Christian | null> {
    return this.christiansRepo.findOne({
      where: { id },
      relations: ['homecell'],
    });
  }

  async findActiveByIdOrFail(id: string): Promise<Christian> {
    const user = await this.christiansRepo.findOne({
      where: { id, isDeleted: false },
      relations: ['homecell'],
    });
    if (!user) {
      throw new NotFoundException('User account not found');
    }
    return user;
  }

  async setResetToken(
    userId: string,
    resetTokenHash: string | null,
    resetTokenExpiresAt: Date | null,
  ): Promise<void> {
    await this.christiansRepo.update(userId, {
      resetTokenHash,
      resetTokenExpiresAt,
    });
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.christiansRepo.update(userId, {
      passwordHash,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    });
  }

  async countAdmins(): Promise<number> {
    return this.christiansRepo.count({
      where: { role: UserRole.ADMIN, isDeleted: false },
    });
  }
}

