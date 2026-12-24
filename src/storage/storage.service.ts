import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { StorageProvider } from './storage.interface';

@Injectable()
export class StorageService {
  private readonly productBucket: string;
private readonly agentBucket: string;
  private readonly publicApiUrl: string;

  constructor(
    private readonly provider: StorageProvider,
    config: ConfigService,
  ) {
    this.productBucket = config.get(
      'S3_PRODUCT_BUCKET',
      'product-images',
    );


this.agentBucket = config.get(

  'S3_AGENT_BUCKET',

  'agent-images',

);

    this.publicApiUrl = config
      .getOrThrow<string>('PUBLIC_API_URL')
      .replace(/\/+$/, '');
  }

  async uploadProductImage(
    file: Express.Multer.File,
  ): Promise<string> {
    const extension = this.validateImage(file);

    const key = `products/${randomUUID()}.${extension}`;

    await this.provider.upload(
      this.productBucket,
      key,
      file.buffer,
      file.mimetype,
    );

    return key;
  }

  toProductDisplayUrl(value: string): string {
    if (!value) return value;

    let key = value;

    if (/^https?:\/\//i.test(value)) {
      const pathname = new URL(value).pathname;

      const match = pathname.match(
        /\/object\/(?:public|sign)\/uploads\/(products\/.+)$/,
      );

      if (!match) return value;

      key = decodeURIComponent(match[1]);
    }

    key = key.replace(/^\/+/, '');
    key = key.replace(/^uploads\//, '');

    if (!key.startsWith('products/')) {
      return value;
    }

    const filename = key.substring('products/'.length);

    this.validateFilename(filename);

    return `${this.publicApiUrl}/storage/products/${encodeURIComponent(filename)}`;
  }

  async getProductImage(filename: string) {
    this.validateFilename(filename);

    try {
      const file = await this.provider.get(
        this.productBucket,
        `products/${filename}`,
      );

      const permittedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
      ];

      if (!permittedTypes.includes(file.contentType || '')) {
        file.stream.destroy();
        throw new NotFoundException('Image unavailable');
      }

      return file;
    } catch (error) {
      const storageError = error as {
        name?: string;
        $metadata?: { httpStatusCode?: number };
      };

      if (
        storageError.name === 'NoSuchKey' ||
        storageError.$metadata?.httpStatusCode === 404
      ) {
        throw new NotFoundException('Image not found');
      }

      throw error;
    }
  }

  private validateFilename(filename: string): void {
    if (
      !filename ||
      filename.includes('/') ||
      filename.includes('\\') ||
      filename === '.' ||
      filename === '..' ||
      /[\x00-\x1F\x7F]/.test(filename)
    ) {
      throw new BadRequestException('Invalid filename');
    }
  }

  private validateImage(file: Express.Multer.File): string {
    if (!file?.buffer?.length) {
      throw new BadRequestException('No image provided');
    }

    if (file.buffer.length > 2 * 1024 * 1024) {
      throw new BadRequestException('Maximum image size is 2 MB');
    }

    const buffer = file.buffer;

    const isJpeg =
      buffer.subarray(0, 3).equals(
        Buffer.from([0xff, 0xd8, 0xff]),
      );

    const isPng =
      buffer.subarray(0, 8).equals(
        Buffer.from('89504e470d0a1a0a', 'hex'),
      );

    const isWebp =
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP';

    if (isJpeg && file.mimetype === 'image/jpeg') return 'jpg';
    if (isPng && file.mimetype === 'image/png') return 'png';
    if (isWebp && file.mimetype === 'image/webp') return 'webp';

    throw new BadRequestException('Invalid image format');
  }

async uploadAgentImage(
  agentId: number,
  file: Express.Multer.File,
): Promise<string> {
  const extension = this.validateImage(file);

  const key = `agent/${agentId}/${randomUUID()}.${extension}`;

  await this.provider.upload(
    this.agentBucket,
    key,
    file.buffer,
    file.mimetype,
  );

  return key;
}

getAgentDisplayUrl(agentId: number): string {
  return `${this.publicApiUrl}/agent/getimage/${agentId}/file`;
}

private resolveAgentKey(
  storedValue: string,
  agentId: number,
): string {
  let key = storedValue.replace(/^\/+/, '');

  // Existing migrated database references
  if (key.startsWith('uploads/')) {
    const filename = key.substring('uploads/'.length);

    this.validateFilename(filename);

    return `agent/${filename}`;
  }

  // Existing migrated objects
  if (key.startsWith('agent/')) {
    const parts = key.split('/');

    if (parts.length === 2) {
      this.validateFilename(parts[1]);

      return key;
    }

    // New agent-specific objects
    if (
      parts.length === 3 &&
      parts[1] === String(agentId)
    ) {
      this.validateFilename(parts[2]);

      return key;
    }
  }

  throw new BadRequestException(
    'Invalid agent image reference',
  );
}

async getAgentImage(
  storedValue: string,
  agentId: number,
) {
  const key = this.resolveAgentKey(
    storedValue,
    agentId,
  );

  try {
    const file = await this.provider.get(
      this.agentBucket,
      key,
    );

    const permittedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!permittedTypes.includes(file.contentType || '')) {
      file.stream.destroy();

      throw new NotFoundException('Image unavailable');
    }

    return file;
  } catch (error) {
    const storageError = error as {
      name?: string;
      $metadata?: {
        httpStatusCode?: number;
      };
    };

    if (
      storageError.name === 'NoSuchKey' ||
      storageError.$metadata?.httpStatusCode === 404
    ) {
      throw new NotFoundException('Image not found');
    }

    throw error;
  }
}




}

