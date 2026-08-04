import { ConflictException } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import {
  ClosureReason,
  ModerationDecision,
  RatingCriterion,
  ReviewStatus,
} from "../generated/prisma/enums";
import { ListModerationReviewsQueryDto } from "./dto/list-moderation-reviews-query.dto";
import type { ModerateReviewResponseDto } from "./dto/moderation-review-response.dto";
import { ModerationService } from "./moderation.service";

type ModerationReviewRow = {
  id: string;
  comment: string;
  status: ReviewStatus;
  policyVersion: string;
  policyAcceptedAt: Date;
  createdAt: Date;
  moderatedAt: Date | null;
  investment: {
    id: string;
    amount: {
      toFixed: (fractionDigits: number) => string;
    };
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
};

type FindManyArguments = {
  where: {
    status: ReviewStatus;
  };
  skip: number;
  take: number;
};

type CountArguments = {
  where: {
    status: ReviewStatus;
  };
};

type FindUniqueArguments = {
  where: {
    id: string;
  };
};

type UpdateManyArguments = {
  where: {
    id: string;
    status: typeof ReviewStatus.PENDING;
  };
  data: {
    status: ReviewStatus;
    moderatedAt: Date;
  };
};

type CreateModerationActionArguments = {
  data: {
    reviewId: string;
    moderatorId: string;
    decision: ModerationDecision;
    reason: string | null;
    createdAt: Date;
  };
};

type ModerationActionRow = ModerateReviewResponseDto["moderationAction"];

type ModerationTransactionClient = {
  review: {
    findUnique: jest.Mock<
      Promise<{
        status: ReviewStatus;
      } | null>,
      [FindUniqueArguments]
    >;
    updateMany: jest.Mock<Promise<{ count: number }>, [UpdateManyArguments]>;
  };
  moderationAction: {
    create: jest.Mock<
      Promise<ModerationActionRow>,
      [CreateModerationActionArguments]
    >;
  };
};

type ListTransactionOperations = [
  Promise<ModerationReviewRow[]>,
  Promise<number>,
];

type TransactionCallback = (
  transaction: ModerationTransactionClient,
) => Promise<ModerateReviewResponseDto>;

describe("ModerationService", () => {
  const findMany = jest.fn<
    Promise<ModerationReviewRow[]>,
    [FindManyArguments]
  >();
  const count = jest.fn<Promise<number>, [CountArguments]>();
  const findUnique = jest.fn<
    Promise<{
      status: ReviewStatus;
    } | null>,
    [FindUniqueArguments]
  >();
  const updateMany = jest.fn<
    Promise<{ count: number }>,
    [UpdateManyArguments]
  >();
  const createModerationAction = jest.fn<
    Promise<ModerationActionRow>,
    [CreateModerationActionArguments]
  >();

  const transactionClient: ModerationTransactionClient = {
    review: {
      findUnique,
      updateMany,
    },
    moderationAction: {
      create: createModerationAction,
    },
  };

  const transaction = jest.fn<
    Promise<[ModerationReviewRow[], number] | ModerateReviewResponseDto>,
    [ListTransactionOperations | TransactionCallback]
  >(async (operation) => {
    if (typeof operation === "function") {
      return operation(transactionClient);
    }

    return Promise.all(operation);
  });

  const prismaMock = {
    review: {
      findMany,
      count,
    },
    $transaction: transaction,
  } as unknown as PrismaService;

  const reviewId = "55555555-5555-4555-8555-555555555555";
  let service: ModerationService;

  function createReviewRow(): ModerationReviewRow {
    return {
      id: reviewId,
      comment: "A experiência com o investimento foi positiva.",
      status: ReviewStatus.PENDING,
      policyVersion: "1.0",
      policyAcceptedAt: new Date("2026-08-01T12:00:00.000Z"),
      createdAt: new Date("2026-08-01T12:00:00.000Z"),
      moderatedAt: null,
      investment: {
        id: "33333333-3333-4333-8333-333333333333",
        amount: {
          toFixed: () => "12500.00",
        },
        startedAt: new Date("2025-08-01T12:00:00.000Z"),
        closedAt: new Date("2026-08-01T12:00:00.000Z"),
        closureReason: ClosureReason.MATURITY,
        product: {
          id: "22222222-2222-4222-8222-222222222222",
          name: "Renda Fixa Digital",
          category: "Renda fixa",
        },
        customer: {
          id: "11111111-1111-4111-8111-111111111111",
          name: "Mariana Oliveira",
          email: "cliente.demo@invest.local",
        },
      },
      ratings: [
        {
          criterion: RatingCriterion.INFORMATION_CLARITY,
          score: 5,
        },
        {
          criterion: RatingCriterion.OVERALL_EXPERIENCE,
          score: 4,
        },
      ],
      attachments: [],
    };
  }

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ModerationService(prismaMock);

    findMany.mockResolvedValue([createReviewRow()]);
    count.mockResolvedValue(1);
    findUnique.mockResolvedValue({ status: ReviewStatus.PENDING });
    updateMany.mockResolvedValue({ count: 1 });
    createModerationAction.mockResolvedValue({
      id: "66666666-6666-4666-8666-666666666666",
      moderatorId: "moderator-1",
      decision: ModerationDecision.APPROVED,
      reason: null,
      createdAt: new Date("2026-08-04T12:00:00.000Z"),
    });
  });

  it("lists pending reviews with the default pagination", async () => {
    const result = await service.listReviews(
      new ListModerationReviewsQueryDto(),
    );

    expect(result.pagination).toEqual({
      page: 1,
      limit: 20,
      total: 1,
      totalPages: 1,
    });
    expect(result.data[0]).toMatchObject({
      id: reviewId,
      status: ReviewStatus.PENDING,
      investment: {
        amount: "12500.00",
        product: {
          name: "Renda Fixa Digital",
        },
        customer: {
          email: "cliente.demo@invest.local",
        },
      },
    });

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: ReviewStatus.PENDING,
        },
        skip: 0,
        take: 20,
      }),
    );
  });

  it("approves a pending review and records the moderation action", async () => {
    const result = await service.moderateReview(reviewId, " moderator-1 ", {
      decision: ModerationDecision.APPROVED,
    });

    expect(result.status).toBe(ReviewStatus.APPROVED);

    const updateArguments = updateMany.mock.calls[0][0];
    const moderationActionArguments = createModerationAction.mock.calls[0][0];

    expect(updateArguments.where).toEqual({
      id: reviewId,
      status: ReviewStatus.PENDING,
    });
    expect(updateArguments.data.status).toBe(ReviewStatus.APPROVED);
    expect(updateArguments.data.moderatedAt).toBeInstanceOf(Date);
    expect(moderationActionArguments.data).toMatchObject({
      reviewId,
      moderatorId: "moderator-1",
      decision: ModerationDecision.APPROVED,
      reason: null,
    });
  });

  it("rejects moderation when the review was already moderated", async () => {
    findUnique.mockResolvedValue({ status: ReviewStatus.APPROVED });

    await expect(
      service.moderateReview(reviewId, "moderator-1", {
        decision: ModerationDecision.APPROVED,
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(updateMany).not.toHaveBeenCalled();
    expect(createModerationAction).not.toHaveBeenCalled();
  });
});
