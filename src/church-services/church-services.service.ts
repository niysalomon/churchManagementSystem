import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as PDFDocument from 'pdfkit';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ChurchSettingsService } from '../church-settings/church-settings.service';
import { ServiceStatus } from '../common/enums/domain.enums';
import {
  CreateChurchServiceDto,
  ServiceTaskDto,
  UpdateChurchServiceDto,
} from './dto/church-service.dto';
import { ChurchServiceTask } from './entities/church-service-task.entity';
import { ChurchService } from './entities/church-service.entity';

@Injectable()
export class ChurchServicesService {
  constructor(
    @InjectRepository(ChurchService)
    private readonly servicesRepo: Repository<ChurchService>,
    @InjectRepository(ChurchServiceTask)
    private readonly tasksRepo: Repository<ChurchServiceTask>,
    private readonly churchSettingsService: ChurchSettingsService,
  ) {}

  private validateTimeRange(startTime: string, endTime: string) {
    if (startTime >= endTime) {
      throw new BadRequestException(
        'Ending time must be later than starting time',
      );
    }
  }

  private buildTasks(serviceId: string, tasks: ServiceTaskDto[] = []) {
    return tasks.map((t, index) =>
      this.tasksRepo.create({
        id: uuidv4(),
        serviceId,
        taskName: t.taskName.trim(),
        assignedTo: t.assignedTo.trim(),
        assignedChristianId: t.assignedChristianId || null,
        startTime: t.startTime?.trim() || null,
        endTime: t.endTime?.trim() || null,
        notes: t.notes?.trim() || null,
        sortOrder: t.sortOrder ?? index,
      }),
    );
  }

  async create(dto: CreateChurchServiceDto, adminId: string) {
    this.validateTimeRange(dto.startTime, dto.endTime);

    const serviceId = uuidv4();
    const service = this.servicesRepo.create({
      id: serviceId,
      title: dto.title.trim(),
      serviceDate: dto.serviceDate,
      startTime: dto.startTime.trim(),
      endTime: dto.endTime.trim(),
      location: dto.location.trim(),
      description: dto.description?.trim() || null,
      status: ServiceStatus.SCHEDULED,
      createdBy: adminId,
    });

    await this.servicesRepo.save(service);

    const tasks = this.buildTasks(serviceId, dto.tasks);
    if (tasks.length > 0) {
      await this.tasksRepo.save(tasks);
    }

    return this.findOne(serviceId);
  }

  async findAll(status?: ServiceStatus) {
    const qb = this.servicesRepo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.tasks', 'task')
      .orderBy('service.serviceDate', 'ASC')
      .addOrderBy('service.startTime', 'ASC')
      .addOrderBy('task.sortOrder', 'ASC');

    if (status) {
      qb.where('service.status = :status', { status });
    }

    return qb.getMany();
  }

  async findOne(id: string) {
    const service = await this.servicesRepo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.tasks', 'task')
      .where('service.id = :id', { id })
      .orderBy('task.sortOrder', 'ASC')
      .getOne();

    if (!service) {
      throw new NotFoundException('Church service schedule not found');
    }

    const churchSettings = await this.churchSettingsService.getSettings();
    return { ...service, churchSettings };
  }

  async update(id: string, dto: UpdateChurchServiceDto) {
    const existing = await this.servicesRepo.findOne({
      where: { id },
      relations: ['tasks'],
    });
    if (!existing) {
      throw new NotFoundException('Church service schedule not found');
    }

    const nextStart = dto.startTime ?? existing.startTime;
    const nextEnd = dto.endTime ?? existing.endTime;
    this.validateTimeRange(nextStart, nextEnd);

    if (dto.title !== undefined) existing.title = dto.title.trim();
    if (dto.serviceDate !== undefined) existing.serviceDate = dto.serviceDate;
    if (dto.startTime !== undefined) existing.startTime = dto.startTime.trim();
    if (dto.endTime !== undefined) existing.endTime = dto.endTime.trim();
    if (dto.location !== undefined) existing.location = dto.location.trim();
    if (dto.description !== undefined)
      existing.description = dto.description?.trim() || null;
    if (dto.status !== undefined) existing.status = dto.status;

    await this.servicesRepo.save(existing);

    if (dto.tasks !== undefined) {
      await this.tasksRepo.delete({ serviceId: id });
      const newTasks = this.buildTasks(id, dto.tasks);
      if (newTasks.length > 0) {
        await this.tasksRepo.save(newTasks);
      }
    }

    return this.findOne(id);
  }

  async updateStatus(id: string, status: ServiceStatus) {
    const existing = await this.servicesRepo.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Church service schedule not found');
    }
    existing.status = status;
    await this.servicesRepo.save(existing);
    return this.findOne(id);
  }

  async remove(id: string) {
    const existing = await this.servicesRepo.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Church service schedule not found');
    }
    await this.servicesRepo.remove(existing);
    return { message: 'Church service schedule deleted successfully' };
  }

  async generatePdf(id: string) {
    const { churchSettings, ...service } = await this.findOne(id);

    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'portrait',
        margin: 42,
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageWidth = doc.page.width;

      // Header
      doc
        .font('Helvetica-Bold')
        .fontSize(16)
        .fillColor('#1e3a5f')
        .text(churchSettings.churchName.toUpperCase(), 42, 42, {
          align: 'center',
          width: pageWidth - 84,
        });

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#475569')
        .text(
          `${churchSettings.churchAddress} | ${churchSettings.churchContactInfo}`,
          42,
          doc.y + 4,
          { align: 'center', width: pageWidth - 84 },
        );

      let y = doc.y + 12;
      doc
        .moveTo(42, y)
        .lineTo(pageWidth - 42, y)
        .lineWidth(1.5)
        .strokeColor('#c59b27')
        .stroke();

      // Title
      y += 16;
      doc
        .font('Helvetica-Bold')
        .fontSize(15)
        .fillColor('#0f172a')
        .text(`CHURCH SERVICE SCHEDULE: ${service.title.toUpperCase()}`, 42, y, {
          width: pageWidth - 84,
          align: 'center',
        });

      y = doc.y + 14;
      const dateStr = new Date(service.serviceDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      doc
        .roundedRect(42, y, pageWidth - 84, 68, 5)
        .fillAndStroke('#f8fafc', '#cbd5e1');

      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#334155')
        .text(`Date: `, 56, y + 14, { continued: true })
        .font('Helvetica')
        .text(dateStr);

      doc
        .font('Helvetica-Bold')
        .text(`Time: `, 56, y + 32, { continued: true })
        .font('Helvetica')
        .text(`${service.startTime} – ${service.endTime}`)
        .font('Helvetica-Bold')
        .text(`   |   Venue: `, { continued: true })
        .font('Helvetica')
        .text(service.location);

      doc
        .font('Helvetica-Bold')
        .text(`Status: `, 56, y + 48, { continued: true })
        .font('Helvetica')
        .text(service.status);

      y += 82;

      if (service.description) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#1e3a5f')
          .text('Theme / Notes:', 42, y);
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#334155')
          .text(service.description, 42, doc.y + 3, {
            width: pageWidth - 84,
          });
        y = doc.y + 14;
      }

      // Tasks Table Header
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#1e3a5f')
        .text('Order of Service & Assigned Tasks', 42, y);

      y = doc.y + 8;
      const colWidths = [82, 165, 140, 124];
      const headers = ['Time Slot', 'Task / Activity', 'Assigned To', 'Notes'];

      doc.rect(42, y, pageWidth - 84, 24).fill('#1e3a5f');
      let colX = 48;
      headers.forEach((h, i) => {
        doc
          .font('Helvetica-Bold')
          .fontSize(9.5)
          .fillColor('#ffffff')
          .text(h, colX, y + 7, { width: colWidths[i] - 8 });
        colX += colWidths[i];
      });

      y += 24;
      const sortedTasks = [...(service.tasks || [])].sort(
        (a, b) => a.sortOrder - b.sortOrder,
      );

      if (sortedTasks.length === 0) {
        doc
          .font('Helvetica-Oblique')
          .fontSize(10)
          .fillColor('#64748b')
          .text('No tasks assigned yet.', 48, y + 10);
      } else {
        sortedTasks.forEach((task, idx) => {
          if (y > doc.page.height - 90) {
            doc.addPage();
            y = 48;
          }

          const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
          doc
            .rect(42, y, pageWidth - 84, 28)
            .fillAndStroke(rowBg, '#e2e8f0');

          const timeLabel =
            task.startTime && task.endTime
              ? `${task.startTime}–${task.endTime}`
              : task.startTime || '—';

          const vals = [
            timeLabel,
            task.taskName,
            task.assignedTo,
            task.notes || '—',
          ];

          let cx = 48;
          vals.forEach((v, i) => {
            doc
              .font(i === 1 ? 'Helvetica-Bold' : 'Helvetica')
              .fontSize(9)
              .fillColor('#0f172a')
              .text(v, cx, y + 8, {
                width: colWidths[i] - 8,
                height: 16,
                ellipsis: true,
              });
            cx += colWidths[i];
          });

          y += 28;
        });
      }

      doc.end();
    });

    return {
      buffer,
      filename: `service-schedule-${service.serviceDate}.pdf`,
    };
  }
}

