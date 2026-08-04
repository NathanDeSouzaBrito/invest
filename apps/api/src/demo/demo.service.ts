import { ForbiddenException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomBytes, createHash } from "node:crypto";
import { PrismaService } from "../database/prisma.service";
import { ClosureReason, InvestmentStatus } from "../generated/prisma/enums";
import type { CreateDemoReviewInvitationResponseDto } from "./dto/create-demo-review-invitation-response.dto";

const DEMO_CUSTOMER_EMAIL = "recrutador.demo@invest.local";
const DEMO_PRODUCT_ID = "b9d91cfb-61cc-4c8c-8bab-df7e2b7e2f7d";
const INVITATION_LIFETIME_DAYS = 7;

@Injectable()
export class DemoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async createReviewInvitation(): Promise<CreateDemoReviewInvitationResponseDto> {
    this.ensureDemoEndpointsAreEnabled();

    const token = randomBytes(32).toString("base64url");
    const expiresAt = this.createExpirationDate();
    const tokenHash = createHash("sha256").update(token).digest("hex");

    await this.prisma.$transaction(async (transaction) => {
      const customer = await transaction.customer.upsert({
        where: {
          email: DEMO_CUSTOMER_EMAIL,
        },
        update: {
          name: "Cliente de demonstração",
        },
        create: {
          name: "Cliente de demonstração",
          email: DEMO_CUSTOMER_EMAIL,
        },
      });

      const product = await transaction.financialProduct.upsert({
        where: {
          id: DEMO_PRODUCT_ID,
        },
        update: {
          name: "CDB Allu Invest Demo",
          category: "Renda fixa",
          description:
            "Produto utilizado para criar avaliações no ambiente de demonstração.",
        },
        create: {
          id: DEMO_PRODUCT_ID,
          name: "CDB Allu Invest Demo",
          category: "Renda fixa",
          description:
            "Produto utilizado para criar avaliações no ambiente de demonstração.",
        },
      });

      const investment = await transaction.investment.create({
        data: {
          customerId: customer.id,
          productId: product.id,
          amount: "12500.00",
          startedAt: this.createDateFromNow(-365),
          closedAt: this.createDateFromNow(-2),
          status: InvestmentStatus.CLOSED,
          closureReason: ClosureReason.MATURITY,
        },
      });

      await transaction.reviewInvitation.create({
        data: {
          investmentId: investment.id,
          tokenHash,
          expiresAt,
        },
      });
    });

    return {
      token,
      url: this.createAssessmentUrl(token),
      expiresAt,
    };
  }

  private ensureDemoEndpointsAreEnabled(): void {
    const enabled =
      this.configService
        .get<string>("ENABLE_DEMO_ENDPOINTS", "false")
        .trim()
        .toLowerCase() === "true";

    if (!enabled) {
      throw new ForbiddenException({
        statusCode: 403,
        code: "DEMO_ENDPOINTS_DISABLED",
        message: "Os endpoints de demonstração estão desabilitados.",
      });
    }
  }

  private createExpirationDate(): Date {
    return this.createDateFromNow(INVITATION_LIFETIME_DAYS);
  }

  private createDateFromNow(days: number): Date {
    const date = new Date();

    date.setUTCDate(date.getUTCDate() + days);

    return date;
  }

  private createAssessmentUrl(token: string): string {
    const frontendUrl = this.configService
      .get<string>("FRONTEND_URL", "http://localhost:5173")
      .replace(/\/+$/, "");

    return `${frontendUrl}/avaliar/${encodeURIComponent(token)}`;
  }
}
