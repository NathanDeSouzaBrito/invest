import {
  ConflictException,
  GoneException,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import { PrismaService } from "../database/prisma.service";
import { ClosureReason, InvestmentStatus } from "../generated/prisma/enums";
import { ReviewInvitationsService } from "./review-invitations.service";

describe("ReviewInvitationsService", () => {
  const findUnique = jest.fn();

  const prismaMock = {
    reviewInvitation: {
      findUnique,
    },
  } as unknown as PrismaService;

  let service: ReviewInvitationsService;

  const validToken = "demo-review-token-9f0c7a5b2d4e8a1c";

  function createValidInvitation() {
    return {
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      investment: {
        id: "33333333-3333-4333-8333-333333333333",
        amount: {
          toFixed: () => "12500.00",
        },
        startedAt: new Date("2025-08-02T12:00:00.000Z"),
        closedAt: new Date("2026-08-02T12:00:00.000Z"),
        status: InvestmentStatus.CLOSED,
        closureReason: ClosureReason.MATURITY,
        review: null,
        product: {
          name: "Renda Fixa Digital",
          category: "Renda fixa",
        },
      },
    };
  }

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ReviewInvitationsService(prismaMock);
  });

  it("should return the investment for a valid invitation", async () => {
    findUnique.mockResolvedValue(createValidInvitation());

    const result = await service.findByToken(validToken);

    expect(result.investment.amount).toBe("12500.00");
    expect(result.investment.product.name).toBe("Renda Fixa Digital");
  });

  it("should search using the token hash", async () => {
    findUnique.mockResolvedValue(createValidInvitation());

    await service.findByToken(validToken);

    const expectedHash = createHash("sha256").update(validToken).digest("hex");

    expect(findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          tokenHash: expectedHash,
        },
      }),
    );
  });

  it("should reject a token with an invalid format", async () => {
    await expect(service.findByToken("short-token")).rejects.toBeInstanceOf(
      NotFoundException,
    );

    expect(findUnique).not.toHaveBeenCalled();
  });

  it("should reject an unknown invitation", async () => {
    findUnique.mockResolvedValue(null);

    await expect(service.findByToken(validToken)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("should reject an expired invitation", async () => {
    findUnique.mockResolvedValue({
      ...createValidInvitation(),
      expiresAt: new Date(Date.now() - 60_000),
    });

    await expect(service.findByToken(validToken)).rejects.toBeInstanceOf(
      GoneException,
    );
  });

  it("should reject an invitation already used", async () => {
    findUnique.mockResolvedValue({
      ...createValidInvitation(),
      usedAt: new Date(),
    });

    await expect(service.findByToken(validToken)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it("should reject an investment that is still active", async () => {
    const validInvitation = createValidInvitation();

    findUnique.mockResolvedValue({
      ...validInvitation,
      investment: {
        ...validInvitation.investment,
        status: InvestmentStatus.ACTIVE,
        closedAt: null,
        closureReason: null,
      },
    });

    await expect(service.findByToken(validToken)).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
  });

  it("should reject an investment that already has a review", async () => {
    const invitation = createValidInvitation();

    invitation.investment.review = {
      id: "55555555-5555-4555-8555-555555555555",
    } as never;

    findUnique.mockResolvedValue(invitation);

    await expect(service.findByToken(validToken)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
