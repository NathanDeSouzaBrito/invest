import { BadRequestException, ConflictException } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import { RatingCriterion, ReviewStatus } from "../generated/prisma/enums";
import { ReviewInvitationsService } from "../review-invitations/review-invitations.service";
import type { CreateReviewDto } from "./dto/create-review.dto";
import { ReviewAttachmentsService } from "./review-attachments.service";
import { ReviewsService } from "./reviews.service";

type CreateReviewCall = {
  data: {
    ratings: {
      create: Array<{
        criterion: RatingCriterion;
        score: number;
      }>;
    };
  };
};

type CreatedReview = {
  id: string;
  status: ReviewStatus;
  createdAt: Date;
};

describe("ReviewsService", () => {
  const findByToken = jest.fn();
  const updateMany = jest.fn();
  const createReview = jest.fn<Promise<CreatedReview>, [CreateReviewCall]>();
  const storeAttachments = jest.fn().mockResolvedValue([]);
  const removeAttachments = jest.fn().mockResolvedValue(undefined);

  const transactionClient = {
    reviewInvitation: {
      updateMany,
    },
    review: {
      create: createReview,
    },
  };

  const transaction = jest.fn(
    async (callback: (client: typeof transactionClient) => Promise<unknown>) =>
      callback(transactionClient),
  );

  const prismaMock = {
    $transaction: transaction,
  } as unknown as PrismaService;

  const invitationServiceMock = {
    findByToken,
  } as unknown as ReviewInvitationsService;

  const reviewAttachmentsServiceMock = {
    store: storeAttachments,
    remove: removeAttachments,
  } as unknown as ReviewAttachmentsService;

  let service: ReviewsService;

  const token = "demo-review-token-9f0c7a5b2d4e8a1c";

  const dto: CreateReviewDto = {
    comment: "A experiência com o investimento foi positiva.",
    ratings: {
      informationClarity: 5,
      platformUsability: 4,
      support: 4,
      overallExperience: 5,
    },
    policyAccepted: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new ReviewsService(
      prismaMock,
      invitationServiceMock,
      reviewAttachmentsServiceMock,
    );

    findByToken.mockResolvedValue({
      expiresAt: new Date(Date.now() + 60_000),
      investment: {
        id: "33333333-3333-4333-8333-333333333333",
      },
    });

    updateMany.mockResolvedValue({
      count: 1,
    });

    createReview.mockResolvedValue({
      id: "55555555-5555-4555-8555-555555555555",
      status: ReviewStatus.PENDING,
      createdAt: new Date(),
    });
  });

  it("should create the review and consume the invitation", async () => {
    const result = await service.create(token, dto);

    expect(updateMany).toHaveBeenCalledTimes(1);
    expect(createReview).toHaveBeenCalledTimes(1);
    expect(result.status).toBe(ReviewStatus.PENDING);

    const createArguments = createReview.mock.calls[0][0];

    expect(createArguments.data.ratings.create).toHaveLength(4);
  });

  it("should reject when the invitation cannot be claimed", async () => {
    updateMany.mockResolvedValue({
      count: 0,
    });

    await expect(service.create(token, dto)).rejects.toBeInstanceOf(
      ConflictException,
    );

    expect(createReview).not.toHaveBeenCalled();
  });

  it("should reject when the policy is not accepted", async () => {
    await expect(
      service.create(token, {
        ...dto,
        policyAccepted: false,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(findByToken).not.toHaveBeenCalled();
  });
});
