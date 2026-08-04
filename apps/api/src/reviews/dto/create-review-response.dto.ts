import type { ReviewStatus } from "../../generated/prisma/enums";

export interface CreateReviewResponseDto {
  id: string;
  status: ReviewStatus;
  submittedAt: Date;
  message: string;
}
