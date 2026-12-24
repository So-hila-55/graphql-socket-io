

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import {
  AWS_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_BUCKET_NAME,
} from "../../config/config.service";
import { AppError } from "../utils/globalErrorHandling";

class S3Service {
  private _client?: S3Client;

  
  private get client(): S3Client {
    if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_BUCKET_NAME) {
      throw new AppError("File storage (S3) is not configured", 503);
    }
    if (!this._client) {
      this._client = new S3Client({
        region: AWS_REGION,
        credentials: {
          accessKeyId: AWS_ACCESS_KEY_ID,
          secretAccessKey: AWS_SECRET_ACCESS_KEY,
        },
      });
    }
    return this._client;
  }

  async createSignedUrl({
    fileName,
    path = "General",
    ContentType,
    expiresIn = 60,
  }: {
    fileName: string;
    ContentType: string;
    path?: string;
    expiresIn?: number;
  }) {
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const Key = `social_media_app/${path}/${randomUUID()}__${safeName}`;

    const command = new PutObjectCommand({ Bucket: AWS_BUCKET_NAME, Key, ContentType });
    const url = await getSignedUrl(this.client, command, { expiresIn });

    return { url, key: Key };
  }

  async getSignedUrl(Key: string, expiresIn: number = 60 * 5) {
    const command = new GetObjectCommand({ Bucket: AWS_BUCKET_NAME, Key });
    return getSignedUrl(this.client, command, { expiresIn });
  }

  async deleteFile(Key: string) {
    return this.client.send(new DeleteObjectCommand({ Bucket: AWS_BUCKET_NAME, Key }));
  }
}

export default new S3Service();