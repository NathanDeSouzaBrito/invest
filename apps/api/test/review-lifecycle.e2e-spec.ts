import { ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { createHash, randomUUID } from "node:crypto";
import request from "supertest";
import type { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/database/prisma.service";
import {
  ClosureReason,
  InvestmentStatus,
  ReviewStatus,
} from "../src/generated/prisma/enums";

type InvitationResponse = {
  investment: {
    id: string;
    product: {
      name: string;
    };
  };
};

type CreatedReviewResponse = {
  id: string;
  status: ReviewStatus;
};

type ModerationListResponse = {
  data: Array<{
    id: string;
    status: ReviewStatus;
  }>;
  pagination: {
    total: number;
  };
};

type ModerationResponse = {
  id: string;
  status: ReviewStatus;
  moderationAction: {
    moderatorId: string;
    decision: "APPROVED" | "REJECTED";
  };
};

type PublicReviewsResponse = {
  data: Array<{
    id: string;
    comment: string;
    averageRating: number;
  }>;
};

jest.setTimeout(15_000);

describe("Review lifecycle (e2e)", () => {
  let app: import("@nestjs/common").INestApplication<App>;
  let prisma: PrismaService;

  const customerId = randomUUID();
  const productId = randomUUID();
  const investmentId = randomUUID();
  const token = `e2e-review-token-${randomUUID()}`;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const productName = `Produto E2E ${productId}`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix("api");
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        validationError: {
          target: false,
          value: false,
        },
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);

    await prisma.customer.create({
      data: {
        id: customerId,
        name: "Cliente de teste E2E",
        email: `e2e-${customerId}@invest.local`,
      },
    });
    await prisma.financialProduct.create({
      data: {
        id: productId,
        name: productName,
        category: "Renda fixa",
      },
    });
    await prisma.investment.create({
      data: {
        id: investmentId,
        customerId,
        productId,
        amount: "12500.00",
        startedAt: new Date("2025-08-01T12:00:00.000Z"),
        closedAt: new Date("2026-08-01T12:00:00.000Z"),
        status: InvestmentStatus.CLOSED,
        closureReason: ClosureReason.MATURITY,
      },
    });
    await prisma.reviewInvitation.create({
      data: {
        investmentId,
        tokenHash,
        expiresAt: new Date(Date.now() + 60_000),
      },
    });
  });

  it("loads an invitation, submits a review, approves it, and exposes it publicly", async () => {
    const invitationResponse = await request(app.getHttpServer())
      .get(`/api/review-invitations/${token}`)
      .expect(200);
    const invitation = invitationResponse.body as unknown as InvitationResponse;

    expect(invitation.investment).toMatchObject({
      id: investmentId,
      product: {
        name: productName,
      },
    });

    const createReviewResponse = await request(app.getHttpServer())
      .post(`/api/review-invitations/${token}/reviews`)
      .send({
        comment: "A experiencia do teste de integracao foi positiva e clara.",
        ratings: {
          informationClarity: 5,
          platformUsability: 4,
          support: 4,
          overallExperience: 5,
        },
        policyAccepted: true,
      })
      .expect(201);
    const createdReview =
      createReviewResponse.body as unknown as CreatedReviewResponse;

    expect(createdReview.status).toBe(ReviewStatus.PENDING);

    const pendingReviewsResponse = await request(app.getHttpServer())
      .get("/api/moderation/reviews")
      .query({ status: ReviewStatus.PENDING, page: 1, limit: 20 })
      .expect(200);
    const pendingReviews =
      pendingReviewsResponse.body as unknown as ModerationListResponse;

    expect(pendingReviews.pagination.total).toBeGreaterThanOrEqual(1);
    expect(pendingReviews.data).toContainEqual(
      expect.objectContaining({
        id: createdReview.id,
        status: ReviewStatus.PENDING,
      }),
    );

    const moderationResponse = await request(app.getHttpServer())
      .patch(`/api/moderation/reviews/${createdReview.id}`)
      .set("x-moderator-id", "moderator-e2e")
      .send({ decision: "APPROVED" })
      .expect(200);
    const moderation = moderationResponse.body as unknown as ModerationResponse;

    expect(moderation).toMatchObject({
      id: createdReview.id,
      status: ReviewStatus.APPROVED,
      moderationAction: {
        moderatorId: "moderator-e2e",
        decision: "APPROVED",
      },
    });

    const publicReviewsResponse = await request(app.getHttpServer())
      .get(`/api/products/${productId}/reviews`)
      .query({ page: 1, limit: 10 })
      .expect(200);
    const publicReviews =
      publicReviewsResponse.body as unknown as PublicReviewsResponse;
    const publicReview = publicReviews.data.find(
      (review) => review.id === createdReview.id,
    );

    expect(publicReview).toMatchObject({
      id: createdReview.id,
      comment: "A experiencia do teste de integracao foi positiva e clara.",
      averageRating: 4.5,
    });
    expect(publicReview).not.toHaveProperty("customer");
    expect(publicReview).not.toHaveProperty("attachments");
  });

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.moderationAction.deleteMany({
          where: {
            review: {
              investmentId,
            },
          },
        });
        await prisma.reviewRating.deleteMany({
          where: {
            review: {
              investmentId,
            },
          },
        });
        await prisma.attachment.deleteMany({
          where: {
            review: {
              investmentId,
            },
          },
        });
        await prisma.review.deleteMany({
          where: {
            investmentId,
          },
        });
        await prisma.reviewInvitation.deleteMany({
          where: {
            investmentId,
          },
        });
        await prisma.investment.deleteMany({
          where: {
            id: investmentId,
          },
        });
        await prisma.customer.deleteMany({
          where: {
            id: customerId,
          },
        });
        await prisma.financialProduct.deleteMany({
          where: {
            id: productId,
          },
        });
      }
    } finally {
      if (app) {
        await app.close();
      }
    }
  });
});
