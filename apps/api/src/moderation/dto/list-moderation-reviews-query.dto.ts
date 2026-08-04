import { Type } from "class-transformer";
import { IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";
import { ReviewStatus } from "../../generated/prisma/enums";

export class ListModerationReviewsQueryDto {
  @IsOptional()
  @IsEnum(ReviewStatus)
  status: ReviewStatus = ReviewStatus.PENDING;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;
}
