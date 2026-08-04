import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import { ReviewStatus } from "../generated/prisma/enums";
import { ListPublicReviewsQueryDto } from "./dto/list-public-reviews-query.dto";
import {
  type ListPublicReviewsResponseDto,
  type PublicReviewDto,
} from "./dto/public-review-response.dto";

@Injectable()
export class PublicReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async listByProduct(
    productId: string,
    query: ListPublicReviewsQueryDto,
  ): Promise<ListPublicReviewsResponseDto> {
    const product = await this.prisma.financialProduct.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException({
        statusCode: 404,
        code: "PRODUCT_NOT_FOUND",
        message: "Produto financeiro não encontrado.",
      });
    }

    const skip = (query.page - 1) * query.limit;
    const where = {
      status: ReviewStatus.APPROVED,
      investment: {
        productId,
      },
    };

    const [reviews, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          comment: true,
          createdAt: true,
          ratings: {
            select: {
              criterion: true,
              score: true,
            },
            orderBy: {
              criterion: "asc",
            },
          },
        },
      }),
      this.prisma.review.count({ where }),
    ]);

    return {
      data: reviews.map((review): PublicReviewDto => {
        const ratingsTotal = review.ratings.reduce(
          (totalScore, rating) => totalScore + rating.score,
          0,
        );

        return {
          id: review.id,
          comment: review.comment,
          createdAt: review.createdAt,
          ratings: review.ratings,
          averageRating:
            review.ratings.length === 0
              ? 0
              : ratingsTotal / review.ratings.length,
        };
      }),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }
}
