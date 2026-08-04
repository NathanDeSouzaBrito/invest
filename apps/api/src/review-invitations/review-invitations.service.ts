import {
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import { PrismaService } from "../database/prisma.service";
import { InvestmentStatus } from "../generated/prisma/enums";
import type { ReviewInvitationResponseDto } from "./dto/review-invitation-response.dto";

const MINIMUM_TOKEN_LENGTH = 20;
const MAXIMUM_TOKEN_LENGTH = 200;

@Injectable()
export class ReviewInvitationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByToken(token: string): Promise<ReviewInvitationResponseDto> {
    this.validateTokenFormat(token);

    const tokenHash = this.hashToken(token);

    const invitation = await this.prisma.reviewInvitation.findUnique({
      where: {
        tokenHash,
      },
      select: {
        expiresAt: true,
        usedAt: true,
        investment: {
          select: {
            id: true,
            amount: true,
            startedAt: true,
            closedAt: true,
            status: true,
            closureReason: true,
            review: {
              select: {
                id: true,
              },
            },
            product: {
              select: {
                name: true,
                category: true,
              },
            },
          },
        },
      },
    });

    if (!invitation) {
      throw this.createInvalidInvitationException();
    }

    if (invitation.usedAt || invitation.investment.review) {
      throw new ConflictException({
        statusCode: 409,
        code: "INVITATION_ALREADY_USED",
        message: "Este convite já foi utilizado.",
      });
    }

    if (invitation.expiresAt.getTime() <= Date.now()) {
      throw new GoneException({
        statusCode: 410,
        code: "INVITATION_EXPIRED",
        message: "Este convite expirou.",
      });
    }

    const { investment } = invitation;

    if (
      investment.status !== InvestmentStatus.CLOSED ||
      !investment.closedAt ||
      !investment.closureReason
    ) {
      throw new UnprocessableEntityException({
        statusCode: 422,
        code: "INVESTMENT_NOT_ELIGIBLE",
        message: "Este investimento ainda não está disponível para avaliação.",
      });
    }

    return {
      expiresAt: invitation.expiresAt,
      investment: {
        id: investment.id,
        amount: investment.amount.toFixed(2),
        startedAt: investment.startedAt,
        closedAt: investment.closedAt,
        closureReason: investment.closureReason,
        product: {
          name: investment.product.name,
          category: investment.product.category,
        },
      },
    };
  }

  private validateTokenFormat(token: string): void {
    if (
      !token ||
      token.length < MINIMUM_TOKEN_LENGTH ||
      token.length > MAXIMUM_TOKEN_LENGTH
    ) {
      throw this.createInvalidInvitationException();
    }
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private createInvalidInvitationException(): NotFoundException {
    return new NotFoundException({
      statusCode: 404,
      code: "INVITATION_NOT_FOUND",
      message: "Convite de avaliação inválido.",
    });
  }
}
