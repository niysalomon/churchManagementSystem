import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { LessThan, Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Photo } from './entities/photo.entity';

export const ALLOWED_PHOTO_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const PHOTO_RETENTION_DAYS = 7;

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export interface PhotoDto {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  url: string;
}

export interface GallerySummaryResponse {
  totalCount: number;
  totalBytes: number;
  photos: PhotoDto[];
}

@Injectable()
export class MediaService implements OnModuleInit {
  private readonly logger = new Logger(MediaService.name);
  private readonly uploadDir = path.resolve(
    process.cwd(),
    'uploads',
    'gallery',
  );

  constructor(
    @InjectRepository(Photo)
    private readonly photosRepo: Repository<Photo>,
  ) {}

  onModuleInit() {
    fs.mkdirSync(this.uploadDir, { recursive: true });
  }

  private toDto(photo: Photo): PhotoDto {
    return {
      id: photo.id,
      originalName: photo.originalName,
      mimeType: photo.mimeType,
      sizeBytes: Number(photo.sizeBytes),
      uploadedAt: photo.uploadedAt
        ? new Date(photo.uploadedAt).toISOString()
        : new Date().toISOString(),
      url: `/api/media/photos/${photo.id}/file`,
    };
  }

  private getSafeFilePath(filename: string): string {
    const safeName = path.basename(filename);
    return path.join(this.uploadDir, safeName);
  }

  private removeFileFromDisk(filename: string) {
    const filePath = this.getSafeFilePath(filename);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      this.logger.warn(
        `Failed to delete photo file ${filePath}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async findAllPublic(): Promise<PhotoDto[]> {
    const photos = await this.photosRepo.find({
      order: { uploadedAt: 'DESC' },
    });
    return photos.map((p) => this.toDto(p));
  }

  async getGallerySummary(): Promise<GallerySummaryResponse> {
    const photos = await this.photosRepo.find({
      order: { uploadedAt: 'DESC' },
    });
    const totalBytes = photos.reduce(
      (sum, item) => sum + Number(item.sizeBytes || 0),
      0,
    );
    return {
      totalCount: photos.length,
      totalBytes,
      photos: photos.map((p) => this.toDto(p)),
    };
  }

  async uploadPhotos(
    files: Express.Multer.File[],
    userId?: string | null,
  ): Promise<{ uploaded: PhotoDto[]; totalCount: number; totalBytes: number }> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Please select at least one photo to upload');
    }

    for (const file of files) {
      if (!ALLOWED_PHOTO_MIME_TYPES.has(file.mimetype)) {
        throw new BadRequestException(
          `Unsupported file type for "${file.originalname}". Allowed types: JPG, PNG, WebP.`,
        );
      }
      if (file.size > MAX_PHOTO_SIZE_BYTES) {
        throw new BadRequestException(
          `"${file.originalname}" exceeds the 5 MB maximum file size.`,
        );
      }
    }

    fs.mkdirSync(this.uploadDir, { recursive: true });

    const savedPhotos: Photo[] = [];
    const writtenFiles: string[] = [];

    try {
      for (const file of files) {
        const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
        const id = uuidv4();
        const filename = `${id}${ext}`;
        const filePath = this.getSafeFilePath(filename);

        if (file.buffer) {
          fs.writeFileSync(filePath, file.buffer);
        } else if (file.path && fs.existsSync(file.path)) {
          fs.copyFileSync(file.path, filePath);
          fs.unlinkSync(file.path);
        } else {
          throw new BadRequestException(
            `Unable to read uploaded file "${file.originalname}".`,
          );
        }
        writtenFiles.push(filename);

        const entity = this.photosRepo.create({
          id,
          filename,
          originalName: file.originalname.slice(0, 255),
          mimeType: file.mimetype,
          sizeBytes: file.size,
          uploadedBy: userId || null,
        });
        const saved = await this.photosRepo.save(entity);
        savedPhotos.push(saved);
      }
    } catch (err) {
      for (const filename of writtenFiles) {
        this.removeFileFromDisk(filename);
      }
      this.logger.error(
        `Photo upload failed: ${err instanceof Error ? err.message : String(err)}`,
        err instanceof Error ? err.stack : undefined,
      );
      throw err;
    }

    const summary = await this.getGallerySummary();
    return {
      uploaded: savedPhotos.map((p) => this.toDto(p)),
      totalCount: summary.totalCount,
      totalBytes: summary.totalBytes,
    };
  }

  async getPhotoFile(id: string): Promise<{ photo: Photo; filePath: string }> {
    const photo = await this.photosRepo.findOne({ where: { id } });
    if (!photo) {
      throw new NotFoundException('Photo not found');
    }
    const filePath = this.getSafeFilePath(photo.filename);
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('Photo file not found in storage');
    }
    return { photo, filePath };
  }

  async deletePhoto(id: string): Promise<{ deletedId: string }> {
    const photo = await this.photosRepo.findOne({ where: { id } });
    if (!photo) {
      throw new NotFoundException('Photo not found');
    }
    this.removeFileFromDisk(photo.filename);
    await this.photosRepo.remove(photo);
    return { deletedId: id };
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanupExpiredPhotos(): Promise<{ deletedCount: number }> {
    const cutoff = new Date(
      Date.now() - PHOTO_RETENTION_DAYS * 24 * 60 * 60 * 1000,
    );
    const expiredPhotos = await this.photosRepo.find({
      where: {
        uploadedAt: LessThan(cutoff),
      },
    });

    if (expiredPhotos.length === 0) {
      return { deletedCount: 0 };
    }

    for (const photo of expiredPhotos) {
      this.removeFileFromDisk(photo.filename);
    }

    await this.photosRepo.remove(expiredPhotos);
    this.logger.log(
      `Auto-cleanup permanently deleted ${expiredPhotos.length} gallery photo(s) older than ${PHOTO_RETENTION_DAYS} days.`,
    );

    return { deletedCount: expiredPhotos.length };
  }
}

