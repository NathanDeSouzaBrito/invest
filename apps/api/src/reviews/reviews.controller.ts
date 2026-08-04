import { Body, Controller, Param, Post } from "@nestjs/common";
import { CreateReviewDto } from "./dto/create-review.dto";
import type { CreateReviewResponseDto } from "./dto/create-review-response.dto";
import { ReviewsService } from "./reviews.service";

@Controller("review-invitations/:token/reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  create(
    @Param("token") token: string,
    @Body() createReviewDto: CreateReviewDto,
  ): Promise<CreateReviewResponseDto> {
    return this.reviewsService.create(token, createReviewDto);
  }
}
