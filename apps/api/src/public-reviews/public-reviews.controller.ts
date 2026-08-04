import { Controller, Get, Param, ParseUUIDPipe, Query } from "@nestjs/common";
import { ListPublicReviewsQueryDto } from "./dto/list-public-reviews-query.dto";
import type { ListPublicReviewsResponseDto } from "./dto/public-review-response.dto";
import { PublicReviewsService } from "./public-reviews.service";

@Controller("products")
export class PublicReviewsController {
  constructor(private readonly publicReviewsService: PublicReviewsService) {}

  @Get(":productId/reviews")
  listByProduct(
    @Param("productId", new ParseUUIDPipe({ version: "4" })) productId: string,
    @Query() query: ListPublicReviewsQueryDto,
  ): Promise<ListPublicReviewsResponseDto> {
    return this.publicReviewsService.listByProduct(productId, query);
  }
}
