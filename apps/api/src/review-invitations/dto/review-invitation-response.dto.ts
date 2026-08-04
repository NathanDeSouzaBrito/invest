import type { ClosureReason } from "../../generated/prisma/enums";

export interface ReviewInvitationResponseDto {
  expiresAt: Date;
  investment: {
    id: string;
    amount: string;
    startedAt: Date;
    closedAt: Date;
    closureReason: ClosureReason;
    product: {
      name: string;
      category: string;
    };
  };
}
