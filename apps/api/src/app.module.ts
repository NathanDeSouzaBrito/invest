import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthModule } from "./health/health.module";
import { ReviewInvitationsModule } from "./review-invitations/review-invitations.module";
import { ReviewsModule } from "./reviews/reviews.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    HealthModule,
    ReviewInvitationsModule,
    ReviewsModule,
  ],
})
export class AppModule {}
