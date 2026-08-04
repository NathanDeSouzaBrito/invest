import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from "@nestjs/common";
import { ListModerationReviewsQueryDto } from "./dto/list-moderation-reviews-query.dto";
import {
  type ListModerationReviewsResponseDto,
  type ModerateReviewResponseDto,
} from "./dto/moderation-review-response.dto";
import { ModerateReviewDto } from "./dto/moderate-review.dto";
import { ModerationService } from "./moderation.service";

@Controller("moderation")
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  @Get("reviews")
  listReviews(
    @Query() query: ListModerationReviewsQueryDto,
  ): Promise<ListModerationReviewsResponseDto> {
    return this.moderationService.listReviews(query);
  }

  @Patch("reviews/:id")
  moderateReview(
    @Param("id", new ParseUUIDPipe({ version: "4" })) reviewId: string,
    @Headers("x-moderator-id") moderatorId: string | undefined,
    @Body() moderateReviewDto: ModerateReviewDto,
  ): Promise<ModerateReviewResponseDto> {
    return this.moderationService.moderateReview(
      reviewId,
      moderatorId,
      moderateReviewDto,
    );
  }
}
