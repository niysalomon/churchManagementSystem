import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Homecell } from './entities/homecell.entity';
import { CreateHomecellDto } from './dto/create-homecell.dto';
import { UpdateHomecellDto } from './dto/update-homecell.dto';
import { QueryHomecellsDto } from './dto/query-homecells.dto';
import { HomecellStatus } from '../common/enums/domain.enums';

@Injectable()
export class HomecellsService {
  constructor(
    @InjectRepository(Homecell)
    private readonly homecellRepo: Repository<Homecell>,
  ) {}

  async create(dto: CreateHomecellDto): Promise<Homecell> {
    const existing = await this.homecellRepo.findOne({
      where: { name: dto.name.trim() },
    });
    if (existing) {
      throw new ConflictException(
        `A homecell named "${dto.name}" already exists`,
      );
    }

    const homecell = this.homecellRepo.create({
      id: uuidv4(),
      name: dto.name.trim(),
      description: dto.description?.trim() || null,
      location: dto.location.trim(),
      leaderName: dto.leaderName.trim(),
      leaderPhone: dto.leaderPhone.trim(),
      status: dto.status ?? HomecellStatus.ACTIVE,
    });

    return this.homecellRepo.save(homecell);
  }

  async findAll(query: QueryHomecellsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const qb = this.homecellRepo
      .createQueryBuilder('homecell')
      .loadRelationCountAndMap(
        'homecell.memberCount',
        'homecell.christians',
        'christian',
        (subQb) => subQb.where('christian.isDeleted = :isDeleted', { isDeleted: false }),
      );

    if (query.activeOnly) {
      qb.andWhere('homecell.status = :status', {
        status: HomecellStatus.ACTIVE,
      });
    } else if (query.status) {
      qb.andWhere('homecell.status = :status', { status: query.status });
    }

    if (query.search?.trim()) {
      const search = `%${query.search.trim()}%`;
      qb.andWhere(
        '(homecell.name LIKE :search OR homecell.location LIKE :search OR homecell.leaderName LIKE :search)',
        { search },
      );
    }

    qb.orderBy('homecell.name', 'ASC').skip(skip).take(limit);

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

  async findOne(id: string): Promise<Homecell> {
    const homecell = await this.homecellRepo
      .createQueryBuilder('homecell')
      .leftJoinAndSelect(
        'homecell.christians',
        'christian',
        'christian.isDeleted = :isDeleted',
        { isDeleted: false },
      )
      .where('homecell.id = :id', { id })
      .getOne();

    if (!homecell) {
      throw new NotFoundException('Homecell not found');
    }
    return homecell;
  }

  async findActiveByIdOrFail(id: string): Promise<Homecell> {
    const homecell = await this.homecellRepo.findOne({
      where: { id, status: HomecellStatus.ACTIVE },
    });
    if (!homecell) {
      throw new NotFoundException('Selected homecell is not active or does not exist');
    }
    return homecell;
  }

  async update(id: string, dto: UpdateHomecellDto): Promise<Homecell> {
    const homecell = await this.homecellRepo.findOne({ where: { id } });
    if (!homecell) {
      throw new NotFoundException('Homecell not found');
    }

    if (dto.name && dto.name.trim() !== homecell.name) {
      const duplicate = await this.homecellRepo.findOne({
        where: { name: dto.name.trim() },
      });
      if (duplicate) {
        throw new ConflictException(
          `A homecell named "${dto.name}" already exists`,
        );
      }
      homecell.name = dto.name.trim();
    }

    if (dto.description !== undefined) {
      homecell.description = dto.description?.trim() || null;
    }
    if (dto.location !== undefined) homecell.location = dto.location.trim();
    if (dto.leaderName !== undefined) homecell.leaderName = dto.leaderName.trim();
    if (dto.leaderPhone !== undefined) homecell.leaderPhone = dto.leaderPhone.trim();
    if (dto.status !== undefined) homecell.status = dto.status;

    return this.homecellRepo.save(homecell);
  }

  async updateStatus(id: string, status: HomecellStatus): Promise<Homecell> {
    const homecell = await this.homecellRepo.findOne({ where: { id } });
    if (!homecell) {
      throw new NotFoundException('Homecell not found');
    }
    homecell.status = status;
    return this.homecellRepo.save(homecell);
  }

  async remove(id: string): Promise<{ message: string }> {
    const homecell = await this.homecellRepo.findOne({ where: { id } });
    if (!homecell) {
      throw new NotFoundException('Homecell not found');
    }
    await this.homecellRepo.remove(homecell);
    return { message: 'Homecell deleted successfully' };
  }
}

