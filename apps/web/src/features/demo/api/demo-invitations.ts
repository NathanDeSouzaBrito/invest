import { apiRequest } from '../../../shared/api/client'

export type DemoReviewInvitation = {
  expiresAt: string
  token: string
  url: string
}

export function createDemoReviewInvitation(): Promise<DemoReviewInvitation> {
  return apiRequest<DemoReviewInvitation>('/demo/review-invitations', {
    method: 'POST',
  })
}
