import { apiRequest } from '../../../shared/api/client'
import type {
  CreateReviewResponse,
  ReviewInvitation,
} from '../../../shared/types/review'

export function getReviewInvitation(
  token: string,
  signal: AbortSignal,
): Promise<ReviewInvitation> {
  return apiRequest<ReviewInvitation>(
    `/review-invitations/${encodeURIComponent(token)}`,
    { signal },
  )
}

export function createReview(
  token: string,
  payload: FormData,
): Promise<CreateReviewResponse> {
  return apiRequest<CreateReviewResponse>(
    `/review-invitations/${encodeURIComponent(token)}/reviews`,
    {
      method: 'POST',
      body: payload,
    },
  )
}
