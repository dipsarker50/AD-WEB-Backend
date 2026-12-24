import {
  Controller,
  Get,
  Param,
  Header,
  StreamableFile,
} from '@nestjs/common';

import { StorageService } from './storage.service';

@Controller('storage')
export class StorageController {
  constructor(
    private readonly storageService: StorageService,
  ) {}

  @Get('products/:filename')
  @Header('Cache-Control', 'public, max-age=300')
  @Header('X-Content-Type-Options', 'nosniff')
  async getProductImage(
    @Param('filename') filename: string,
  ): Promise<StreamableFile> {
    const file =
      await this.storageService.getProductImage(filename);

    return new StreamableFile(file.stream, {
      type: file.contentType,
      length: file.contentLength,
    });
  }
}
