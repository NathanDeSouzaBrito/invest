export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export type ModerationDecision = 'APPROVED' | 'REJECTED'

export type RatingKey =
  | 'informationClarity'
  | 'platformUsability'
  | 'support'
  | 'overallExperience'

export type RatingValues = Record<RatingKey, number | null>

export type CompletedRatingValues = Record<RatingKey, number>

export type RatingCriterion = {
  key: RatingKey
  apiCriterion: string
  label: string
  description: string
}

export type Investment = {
  id: string
  amount: string
  startedAt: string
  closedAt: string
  closureReason: string
  product: {
    name: string
    category: string
  }
}

export type ReviewInvitation = {
  expiresAt: string
  investment: Investment
}

export type CreateReviewResponse = {
  id: string
  status: ReviewStatus
  submittedAt: string
  message: string
}

export type ModerationRating = {
  criterion: string
  score: number
}

export type ReviewAttachment = {
  id: string
  originalName: string
  mimeType: string
  sizeBytes: number
}

export type ModerationReview = {
  id: string
  comment: string
  status: ReviewStatus
  createdAt: string
  investment?: Investment
  ratings?: ModerationRating[] | Record<string, number>
  attachments?: ReviewAttachment[]
}

export type ModerationResponse = {
  data: ModerationReview[]
  pagination: ModerationPagination
}

export type ModerationPagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}
