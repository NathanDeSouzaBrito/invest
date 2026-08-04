import type {
  ClosureReason,
  ModerationDecision,
  RatingCriterion,
  ReviewStatus,
} from "../../generated/prisma/enums";

export interface ModerationReviewDto {
  id: string;
  comment: string;
  status: ReviewStatus;
  policyVersion: string;
  policyAcceptedAt: Date;
  createdAt: Date;
  moderatedAt: Date | null;
  investment: {
    id: string;
    amount: string;
    startedAt: Date;
    closedAt: Date | null;
    closureReason: ClosureReason | null;
    product: {
      id: string;
      name: string;
      category: string;
    };
    customer: {
      id: string;
      name: string;
      email: string;
    };
  };
  ratings: Array<{
    criterion: RatingCriterion;
    score: number;
  }>;
  attachments: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: Date;
  }>;
}

export interface ListModerationReviewsResponseDto {
  data: ModerationReviewDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ModerateReviewResponseDto {
  id: string;
  status: ReviewStatus;
  moderatedAt: Date;
  moderationAction: {
    id: string;
    moderatorId: string;
    decision: ModerationDecision;
    reason: string | null;
    createdAt: Date;
  };
}
