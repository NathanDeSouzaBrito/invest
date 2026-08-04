import {
  Body,
  Controller,
  Param,
  Post,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { CreateReviewDto } from "./dto/create-review.dto";
import type { CreateReviewResponseDto } from "./dto/create-review-response.dto";
import { NormalizeReviewBodyInterceptor } from "./normalize-review-body.interceptor";
import {
  MAX_ATTACHMENTS,
  MAX_FILE_SIZE_BYTES,
} from "./review-attachments.service";
import { ReviewsService } from "./reviews.service";

@Controller("review-invitations/:token/reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor("attachments", MAX_ATTACHMENTS, {
      storage: memoryStorage(),
      limits: {
        files: MAX_ATTACHMENTS,
        fileSize: MAX_FILE_SIZE_BYTES,
      },
    }),
    NormalizeReviewBodyInterceptor,
  )
  create(
    @Param("token") token: string,
    @Body() createReviewDto: CreateReviewDto,
    @UploadedFiles() attachments: Express.Multer.File[] = [],
  ): Promise<CreateReviewResponseDto> {
    return this.reviewsService.create(token, createReviewDto, attachments);
  }
}
