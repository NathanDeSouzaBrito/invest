import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { ReviewInvitationsModule } from "../review-invitations/review-invitations.module";
import { ReviewsController } from "./reviews.controller";
import { ReviewsService } from "./reviews.service";

@Module({
  imports: [DatabaseModule, ReviewInvitationsModule],
  controllers: [ReviewsController],
  providers: [ReviewsService],
})
export class ReviewsModule {}
