import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DemoModule } from "./demo/demo.module";
import { HealthModule } from "./health/health.module";
import { ModerationModule } from "./moderation/moderation.module";
import { PublicReviewsModule } from "./public-reviews/public-reviews.module";
import { ReviewInvitationsModule } from "./review-invitations/review-invitations.module";
import { ReviewsModule } from "./reviews/reviews.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    DemoModule,
    HealthModule,
    ModerationModule,
    PublicReviewsModule,
    ReviewInvitationsModule,
    ReviewsModule,
  ],
})
export class AppModule {}
