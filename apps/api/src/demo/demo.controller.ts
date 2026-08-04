import { Controller, Post } from "@nestjs/common";
import type { CreateDemoReviewInvitationResponseDto } from "./dto/create-demo-review-invitation-response.dto";
import { DemoService } from "./demo.service";

@Controller("demo")
export class DemoController {
  constructor(private readonly demoService: DemoService) {}

  @Post("review-invitations")
  createReviewInvitation(): Promise<CreateDemoReviewInvitationResponseDto> {
    return this.demoService.createReviewInvitation();
  }
}
