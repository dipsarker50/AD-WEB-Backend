import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { StorageProvider } from './storage.interface';
import { S3StorageProvider } from './providers/s3-storage.provider';
import { StorageService } from './storage.service';
import { StorageController } from './storage.controller';

@Module({
  imports: [ConfigModule],

  controllers: [StorageController],

  providers: [
    {
      provide: StorageProvider,
      useClass: S3StorageProvider,
    },
    StorageService,
  ],

  exports: [
    StorageProvider,
    StorageService,
  ],
})
export class StorageModule {}
