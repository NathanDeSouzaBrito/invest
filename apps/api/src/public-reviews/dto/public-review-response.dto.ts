import type { RatingCriterion } from "../../generated/prisma/enums";

export interface PublicReviewDto {
  id: string;
  comment: string;
  createdAt: Date;
  ratings: Array<{
    criterion: RatingCriterion;
    score: number;
  }>;
  averageRating: number;
}

export interface ListPublicReviewsResponseDto {
  data: PublicReviewDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
