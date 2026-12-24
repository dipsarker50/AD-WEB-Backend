import { Readable } from 'node:stream';

export interface StoredFile {
  stream: Readable;
  contentType?: string;
  contentLength?: number;
}

export abstract class StorageProvider {
  abstract upload(
    bucket: string,
    key: string,
    file: Buffer,
    contentType: string,
  ): Promise<string>;

  abstract delete(
    bucket: string,
    key: string,
  ): Promise<void>;

  abstract get(
    bucket: string,
    key: string,
  ): Promise<StoredFile>;
}
