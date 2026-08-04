import { ratingCriteria } from '../../../shared/constants/review'
import type {
  ModerationReview,
  RatingCriterion,
} from '../../../shared/types/review'

export function getReviewProductName(review: ModerationReview): string {
  return review.investment?.product.name ?? 'Investimento não identificado'
}

export function getReviewRating(
  review: ModerationReview,
  criterion: RatingCriterion,
): number | null {
  if (!review.ratings) {
    return null
  }

  if (Array.isArray(review.ratings)) {
    const rating = review.ratings.find(
      (item) =>
        item.criterion === criterion.apiCriterion || item.criterion === criterion.key,
    )

    return rating && Number.isFinite(rating.score) ? rating.score : null
  }

  const value =
    review.ratings[criterion.apiCriterion] ?? review.ratings[criterion.key]

  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export function getAverageRating(review: ModerationReview): string {
  const scores = ratingCriteria
    .map((criterion) => getReviewRating(review, criterion))
    .filter((score): score is number => score !== null)

  if (scores.length === 0) {
    return '—'
  }

  return (scores.reduce((total, score) => total + score, 0) / scores.length)
    .toFixed(1)
    .replace('.', ',')
}
