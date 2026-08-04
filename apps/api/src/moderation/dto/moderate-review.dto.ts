import { Transform } from "class-transformer";
import {
  IsEnum,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from "class-validator";
import { ModerationDecision } from "../../generated/prisma/enums";

export class ModerateReviewDto {
  @IsEnum(ModerationDecision)
  decision!: ModerationDecision;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value,
  )
  @ValidateIf(
    (review: ModerateReviewDto, value: unknown) =>
      review.decision === ModerationDecision.REJECTED || value !== undefined,
  )
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  reason?: string;
}
