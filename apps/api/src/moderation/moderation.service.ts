import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import { ModerationDecision, ReviewStatus } from "../generated/prisma/enums";
import { ListModerationReviewsQueryDto } from "./dto/list-moderation-reviews-query.dto";
import {
  type ListModerationReviewsResponseDto,
  type ModerateReviewResponseDto,
  type ModerationReviewDto,
} from "./dto/moderation-review-response.dto";
import { ModerateReviewDto } from "./dto/moderate-review.dto";

@Injectable()
export class ModerationService {
  constructor(private readonly prisma: PrismaService) {}

  async listReviews(
    query: ListModerationReviewsQueryDto,
  ): Promise<ListModerationReviewsResponseDto> {
    const skip = (query.page - 1) * query.limit;
    const where = { status: query.status };

    const [reviews, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          comment: true,
          status: true,
          policyVersion: true,
          policyAcceptedAt: true,
          createdAt: true,
          moderatedAt: true,
          investment: {
            select: {
              id: true,
              amount: true,
              startedAt: true,
              closedAt: true,
              closureReason: true,
              product: {
                select: {
                  id: true,
                  name: true,
                  category: true,
                },
              },
              customer: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          ratings: {
            select: {
              criterion: true,
              score: true,
            },
            orderBy: {
              criterion: "asc",
            },
          },
          attachments: {
            select: {
              id: true,
              originalName: true,
              mimeType: true,
              sizeBytes: true,
              createdAt: true,
            },
            orderBy: {
              createdAt: "asc",
            },
          },
        },
      }),
      this.prisma.review.count({ where }),
    ]);

    return {
      data: reviews.map((review): ModerationReviewDto => ({
        id: review.id,
        comment: review.comment,
        status: review.status,
        policyVersion: review.policyVersion,
        policyAcceptedAt: review.policyAcceptedAt,
        createdAt: review.createdAt,
        moderatedAt: review.moderatedAt,
        investment: {
          id: review.investment.id,
          amount: review.investment.amount.toFixed(2),
          startedAt: review.investment.startedAt,
          closedAt: review.investment.closedAt,
          closureReason: review.investment.closureReason,
          product: review.investment.product,
          customer: review.investment.customer,
        },
        ratings: review.ratings,
        attachments: review.attachments,
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async moderateReview(
    reviewId: string,
    moderatorId: string | undefined,
    dto: ModerateReviewDto,
  ): Promise<ModerateReviewResponseDto> {
    const normalizedModeratorId = this.normalizeModeratorId(moderatorId);
    const moderatedAt = new Date();
    const status = this.getReviewStatus(dto.decision);
    const reason = dto.reason?.trim() ?? null;

    return this.prisma.$transaction(async (transaction) => {
      const existingReview = await transaction.review.findUnique({
        where: { id: reviewId },
        select: { status: true },
      });

      if (!existingReview) {
        throw new NotFoundException({
          statusCode: 404,
          code: "REVIEW_NOT_FOUND",
          message: "Avaliação não encontrada.",
        });
      }

      if (existingReview.status !== ReviewStatus.PENDING) {
        throw this.createReviewAlreadyModeratedException();
      }

      const updatedReview = await transaction.review.updateMany({
        where: {
          id: reviewId,
          status: ReviewStatus.PENDING,
        },
        data: {
          status,
          moderatedAt,
        },
      });

      if (updatedReview.count !== 1) {
        throw this.createReviewAlreadyModeratedException();
      }

      const moderationAction = await transaction.moderationAction.create({
        data: {
          reviewId,
          moderatorId: normalizedModeratorId,
          decision: dto.decision,
          reason,
          createdAt: moderatedAt,
        },
        select: {
          id: true,
          moderatorId: true,
          decision: true,
          reason: true,
          createdAt: true,
        },
      });

      return {
        id: reviewId,
        status,
        moderatedAt,
        moderationAction,
      };
    });
  }

  private getReviewStatus(decision: ModerationDecision): ReviewStatus {
    return decision === ModerationDecision.APPROVED
      ? ReviewStatus.APPROVED
      : ReviewStatus.REJECTED;
  }

  private normalizeModeratorId(moderatorId: string | undefined): string {
    const normalizedModeratorId = moderatorId?.trim();

    if (!normalizedModeratorId) {
      throw new BadRequestException({
        statusCode: 400,
        code: "MODERATOR_ID_REQUIRED",
        message: "O cabeçalho x-moderator-id é obrigatório.",
      });
    }

    if (normalizedModeratorId.length > 100) {
      throw new BadRequestException({
        statusCode: 400,
        code: "MODERATOR_ID_INVALID",
        message:
          "O cabeçalho x-moderator-id deve ter no máximo 100 caracteres.",
      });
    }

    return normalizedModeratorId;
  }

  private createReviewAlreadyModeratedException(): ConflictException {
    return new ConflictException({
      statusCode: 409,
      code: "REVIEW_ALREADY_MODERATED",
      message: "Esta avaliação já foi moderada.",
    });
  }
}
