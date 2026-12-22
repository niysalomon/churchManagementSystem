import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import {
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_SIZE_BYTES,
  MediaService,
} from './media.service';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Public()
  @Get('photos')
  findAllPublic() {
    return this.mediaService.findAllPublic();
  }

  @Public()
  @Get('photos/:id/file')
  async servePhotoFile(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query('download') download: string | undefined,
    @Res() res: Response,
  ) {
    const { photo, filePath } = await this.mediaService.getPhotoFile(id);
    res.setHeader('Content-Type', photo.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    if (download === '1' || download === 'true') {
      const safeName = photo.originalName.replace(/["\r\n]/g, '_');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${safeName}"`,
      );
    }
    return res.sendFile(filePath);
  }

  @Get('gallery')
  getGallerySummary() {
    return this.mediaService.getGallerySummary();
  }

  @Post('gallery/upload')
  @UseInterceptors(
    FilesInterceptor('files', 20, {
      storage: memoryStorage(),
      limits: {
        fileSize: MAX_PHOTO_SIZE_BYTES,
      },
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_PHOTO_MIME_TYPES.has(file.mimetype)) {
          cb(
            new BadRequestException(
              `Unsupported file type "${file.originalname}". Allowed types: JPG, PNG, WebP.`,
            ),
            false,
          );
          return;
        }
        cb(null, true);
      },
    }),
  )
  uploadPhotos(
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user?: { id?: string },
  ) {
    return this.mediaService.uploadPhotos(files, user?.id ?? null);
  }

  @Delete('gallery/:id')
  deletePhoto(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.mediaService.deletePhoto(id);
  }
}

