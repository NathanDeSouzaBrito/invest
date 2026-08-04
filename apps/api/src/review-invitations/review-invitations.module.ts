import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { ReviewInvitationsController } from "./review-invitations.controller";
import { ReviewInvitationsService } from "./review-invitations.service";

@Module({
  imports: [DatabaseModule],
  controllers: [ReviewInvitationsController],
  providers: [ReviewInvitationsService],
  exports: [ReviewInvitationsService],
})
export class ReviewInvitationsModule {}
