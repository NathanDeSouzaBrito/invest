import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import { PrismaService } from "../database/prisma.service";
import { RatingCriterion, ReviewStatus } from "../generated/prisma/enums";
import { ReviewInvitationsService } from "../review-invitations/review-invitations.service";
import type { CreateReviewDto } from "./dto/create-review.dto";
import type { CreateReviewResponseDto } from "./dto/create-review-response.dto";
import { ReviewAttachmentsService } from "./review-attachments.service";
import { CURRENT_REVIEW_POLICY_VERSION } from "./review-policy.constants";

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reviewInvitationsService: ReviewInvitationsService,
    private readonly reviewAttachmentsService: ReviewAttachmentsService,
  ) {}

  async create(
    token: string,
    createReviewDto: CreateReviewDto,
    attachments: Express.Multer.File[] = [],
  ): Promise<CreateReviewResponseDto> {
    if (createReviewDto.policyAccepted !== true) {
      throw new BadRequestException({
        statusCode: 400,
        code: "POLICY_NOT_ACCEPTED",
        message: "É necessário aceitar a política de avaliações.",
      });
    }

    const invitation = await this.reviewInvitationsService.findByToken(token);

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const submittedAt = new Date();
    const storedAttachments =
      await this.reviewAttachmentsService.store(attachments);

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const claimedInvitation = await transaction.reviewInvitation.updateMany(
          {
            where: {
              tokenHash,
              usedAt: null,
              expiresAt: {
                gt: submittedAt,
              },
            },
            data: {
              usedAt: submittedAt,
            },
          },
        );

        if (claimedInvitation.count !== 1) {
          throw new ConflictException({
            statusCode: 409,
            code: "INVITATION_ALREADY_USED",
            message:
              "Este convite já foi utilizado ou não está mais disponível.",
          });
        }

        const review = await transaction.review.create({
          data: {
            investmentId: invitation.investment.id,
            comment: createReviewDto.comment.trim(),
            status: ReviewStatus.PENDING,
            policyVersion: CURRENT_REVIEW_POLICY_VERSION,
            policyAcceptedAt: submittedAt,
            ratings: {
              create: [
                {
                  criterion: RatingCriterion.INFORMATION_CLARITY,
                  score: createReviewDto.ratings.informationClarity,
                },
                {
                  criterion: RatingCriterion.PLATFORM_USABILITY,
                  score: createReviewDto.ratings.platformUsability,
                },
                {
                  criterion: RatingCriterion.SUPPORT,
                  score: createReviewDto.ratings.support,
                },
                {
                  criterion: RatingCriterion.OVERALL_EXPERIENCE,
                  score: createReviewDto.ratings.overallExperience,
                },
              ],
            },
            attachments:
              storedAttachments.length > 0
                ? {
                    create: storedAttachments.map((attachment) => ({
                      originalName: attachment.originalName,
                      storageKey: attachment.storageKey,
                      mimeType: attachment.mimeType,
                      sizeBytes: attachment.sizeBytes,
                    })),
                  }
                : undefined,
          },
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        });

        return {
          id: review.id,
          status: review.status,
          submittedAt: review.createdAt,
          message: "Avaliação enviada e encaminhada para moderação.",
        };
      });
    } catch (error) {
      await this.reviewAttachmentsService.remove(storedAttachments);
      throw error;
    }
  }
}
