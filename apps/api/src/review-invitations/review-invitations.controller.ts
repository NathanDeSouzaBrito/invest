import { Controller, Get, Param } from "@nestjs/common";
import type { ReviewInvitationResponseDto } from "./dto/review-invitation-response.dto";
import { ReviewInvitationsService } from "./review-invitations.service";

@Controller("review-invitations")
export class ReviewInvitationsController {
  constructor(
    private readonly reviewInvitationsService: ReviewInvitationsService,
  ) {}

  @Get(":token")
  findByToken(
    @Param("token") token: string,
  ): Promise<ReviewInvitationResponseDto> {
    return this.reviewInvitationsService.findByToken(token);
  }
}
