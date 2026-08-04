import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { PublicReviewsController } from "./public-reviews.controller";
import { PublicReviewsService } from "./public-reviews.service";

@Module({
  imports: [DatabaseModule],
  controllers: [PublicReviewsController],
  providers: [PublicReviewsService],
})
export class PublicReviewsModule {}
