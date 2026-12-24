import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';

import { Readable } from 'node:stream';
import {
  StorageProvider,
  StoredFile,
} from '../storage.interface';

@Injectable()
export class S3StorageProvider implements StorageProvider {
  private readonly client: S3Client;

  constructor(config: ConfigService) {
    this.client = new S3Client({
      endpoint: config.getOrThrow<string>('S3_ENDPOINT'),
      region: config.get<string>('S3_REGION', 'garage'),

      forcePathStyle: true,

      credentials: {
        accessKeyId: config.getOrThrow<string>(
          'S3_ACCESS_KEY_ID',
        ),
        secretAccessKey: config.getOrThrow<string>(
          'S3_SECRET_ACCESS_KEY',
        ),
      },
    });
  }

  async upload(
    bucket: string,
    key: string,
    file: Buffer,
    contentType: string,
  ): Promise<string> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: file,
        ContentType: contentType,
      }),
    );

    return key;
  }

  async delete(
    bucket: string,
    key: string,
  ): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  }

  async get(
    bucket: string,
    key: string,
  ): Promise<StoredFile> {
    const result = await this.client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );

    if (!(result.Body instanceof Readable)) {
      throw new Error('Invalid storage response');
    }

    return {
      stream: result.Body,
      contentType: result.ContentType,
      contentLength: result.ContentLength,
    };
  }
}
