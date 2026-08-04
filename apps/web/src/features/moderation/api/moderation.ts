import { apiRequest } from '../../../shared/api/client'
import type {
  ModerationDecision,
  ModerationResponse,
} from '../../../shared/types/review'

const moderatorId = 'demo-moderator'

type GetPendingReviewsOptions = {
  limit: number
  page: number
  signal: AbortSignal
}

export function getPendingReviews({
  page,
  limit,
  signal,
}: GetPendingReviewsOptions): Promise<ModerationResponse> {
  const query = new URLSearchParams({
    status: 'PENDING',
    page: String(page),
    limit: String(limit),
  })

  return apiRequest<ModerationResponse>(`/moderation/reviews?${query.toString()}`, {
    headers: { 'x-moderator-id': moderatorId },
    signal,
  })
}

export function moderateReview(
  reviewId: string,
  decision: ModerationDecision,
  reason?: string,
): Promise<unknown> {
  return apiRequest<unknown>(
    `/moderation/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-moderator-id': moderatorId,
      },
      body: JSON.stringify({ decision, reason }),
    },
  )
}
