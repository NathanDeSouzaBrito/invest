import { Transform, Type } from "class-transformer";
import {
  Equals,
  IsBoolean,
  IsDefined,
  IsInt,
  IsObject,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator";

export class CreateReviewRatingsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  informationClarity!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  platformUsability!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  support!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  overallExperience!: number;
}

export class CreateReviewDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value,
  )
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  comment!: string;

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateReviewRatingsDto)
  ratings!: CreateReviewRatingsDto;

  @IsBoolean()
  @Equals(true, {
    message: "É necessário aceitar a política de avaliações.",
  })
  policyAccepted!: boolean;
}
