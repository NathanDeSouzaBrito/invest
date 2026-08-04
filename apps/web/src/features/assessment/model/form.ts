import type {
  CompletedRatingValues,
  RatingKey,
  RatingValues,
} from '../../../shared/types/review'

export type AssessmentFieldErrorKey =
  | RatingKey
  | 'comment'
  | 'policy'
  | 'attachments'

export type AssessmentFieldErrors = Partial<
  Record<AssessmentFieldErrorKey, string>
>

export function getCompletedRatings(
  ratings: RatingValues,
): CompletedRatingValues | null {
  const {
    informationClarity,
    platformUsability,
    support,
    overallExperience,
  } = ratings

  if (
    informationClarity === null ||
    platformUsability === null ||
    support === null ||
    overallExperience === null
  ) {
    return null
  }

  return {
    informationClarity,
    platformUsability,
    support,
    overallExperience,
  }
}
