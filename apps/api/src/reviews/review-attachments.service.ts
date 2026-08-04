import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";

export const MAX_ATTACHMENTS = 3;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

export interface StoredReviewAttachment {
  originalName: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  path: string;
}

@Injectable()
export class ReviewAttachmentsService {
  constructor(private readonly configService: ConfigService) {}

  async store(files: Express.Multer.File[]): Promise<StoredReviewAttachment[]> {
    this.validateFiles(files);

    if (files.length === 0) {
      return [];
    }

    const uploadDirectory = this.getUploadDirectory();

    await mkdir(uploadDirectory, { recursive: true });

    const storedAttachments: StoredReviewAttachment[] = [];

    try {
      for (const file of files) {
        const originalName = this.sanitizeFileName(file.originalname);
        const storageKey = `${randomUUID()}${this.getSafeExtension(originalName)}`;
        const path = join(uploadDirectory, storageKey);

        await writeFile(path, file.buffer);

        storedAttachments.push({
          originalName,
          storageKey,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          path,
        });
      }

      return storedAttachments;
    } catch (error) {
      await this.remove(storedAttachments);
      throw error;
    }
  }

  async remove(attachments: StoredReviewAttachment[]): Promise<void> {
    await Promise.all(
      attachments.map(async (attachment) => {
        await rm(attachment.path, { force: true });
      }),
    );
  }

  private validateFiles(files: Express.Multer.File[]): void {
    if (files.length > MAX_ATTACHMENTS) {
      throw new BadRequestException({
        statusCode: 400,
        code: "TOO_MANY_ATTACHMENTS",
        message: `Envie no máximo ${MAX_ATTACHMENTS} anexos.`,
      });
    }

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        throw new BadRequestException({
          statusCode: 400,
          code: "UNSUPPORTED_ATTACHMENT_TYPE",
          message: "São aceitos apenas arquivos PDF, PNG ou JPEG.",
        });
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        throw new BadRequestException({
          statusCode: 400,
          code: "ATTACHMENT_TOO_LARGE",
          message: "Cada anexo pode ter no máximo 5 MB.",
        });
      }
    }
  }

  private getUploadDirectory(): string {
    const configuredDirectory =
      this.configService.get<string>("UPLOAD_DIRECTORY");

    return resolve(configuredDirectory ?? "uploads");
  }

  private sanitizeFileName(fileName: string): string {
    const normalizedFileName = basename(fileName).replace(
      /[^\p{L}\p{N}._ -]/gu,
      "_",
    );

    return normalizedFileName.slice(0, 120) || "anexo";
  }

  private getSafeExtension(fileName: string): string {
    const extension = extname(fileName).toLowerCase();

    return [".pdf", ".png", ".jpg", ".jpeg"].includes(extension)
      ? extension
      : "";
  }
}
