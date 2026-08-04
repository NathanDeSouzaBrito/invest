import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthModule } from "./health/health.module";
import { ReviewInvitationsModule } from "./review-invitations/review-invitations.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    HealthModule,
    ReviewInvitationsModule,
  ],
})
export class AppModule {}
