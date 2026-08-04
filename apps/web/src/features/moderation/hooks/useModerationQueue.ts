import { useEffect, useMemo, useState } from 'react'
import { getRequestErrorMessage } from '../../../shared/lib/request-errors'
import type {
  ModerationDecision,
  ModerationPagination,
  ModerationReview,
} from '../../../shared/types/review'
import { getPendingReviews, moderateReview } from '../api/moderation'

type ModerationViewState = 'loading' | 'ready' | 'error'

const pageLimit = 20

const initialPagination: ModerationPagination = {
  page: 1,
  limit: pageLimit,
  total: 0,
  totalPages: 0,
}

type UseModerationQueueResult = {
  actionError: string | null
  actionReviewId: string | null
  closeRejectionDialog: () => void
  dismissNotice: () => void
  loadError: string | null
  nextPage: () => void
  notice: string | null
  page: number
  pagination: ModerationPagination
  previousPage: () => void
  rejectReview: (reason: string) => void
  rejectionReview: ModerationReview | null
  reload: () => void
  selectReview: (reviewId: string) => void
  selectedReview: ModerationReview | null
  startRejection: (review: ModerationReview) => void
  submitApproval: (reviewId: string) => void
  viewState: ModerationViewState
  reviews: ModerationReview[]
}

export function useModerationQueue(): UseModerationQueueResult {
  const [viewState, setViewState] = useState<ModerationViewState>('loading')
  const [reviews, setReviews] = useState<ModerationReview[]>([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<ModerationPagination>(
    initialPagination,
  )
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [actionReviewId, setActionReviewId] = useState<string | null>(null)
  const [rejectionReview, setRejectionReview] = useState<ModerationReview | null>(
    null,
  )
  const [reloadVersion, setReloadVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadReviews() {
      setViewState('loading')
      setLoadError(null)

      try {
        const response = await getPendingReviews({
          page,
          limit: pageLimit,
          signal: controller.signal,
        })
        const data = Array.isArray(response.data) ? response.data : []

        if (!controller.signal.aborted) {
          const lastAvailablePage = Math.max(1, response.pagination.totalPages)

          if (page > lastAvailablePage) {
            setPage(lastAvailablePage)
            return
          }

          setReviews(data)
          setPagination(response.pagination)
          setSelectedReviewId((current) => {
            if (current && data.some((review) => review.id === current)) {
              return current
            }

            return data[0]?.id ?? null
          })
          setViewState('ready')
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(getRequestErrorMessage(error))
          setViewState('error')
        }
      }
    }

    void loadReviews()

    return () => controller.abort()
  }, [page, reloadVersion])

  const selectedReview = useMemo(
    () => reviews.find((review) => review.id === selectedReviewId) ?? null,
    [reviews, selectedReviewId],
  )

  async function moderate(
    reviewId: string,
    decision: ModerationDecision,
    reason?: string,
  ) {
    setActionReviewId(reviewId)
    setActionError(null)

    try {
      await moderateReview(reviewId, decision, reason)

      setReviews((current) =>
        current.filter((review) => review.id !== reviewId),
      )
      setSelectedReviewId((current) => (current === reviewId ? null : current))
      setRejectionReview(null)
      setNotice(
        decision === 'APPROVED'
          ? 'Avaliação aprovada e removida da fila pendente.'
          : 'Avaliação reprovada e decisão registrada no histórico.',
      )
      if (reviews.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        setReloadVersion((value) => value + 1)
      }
    } catch (error) {
      setActionError(getRequestErrorMessage(error))
    } finally {
      setActionReviewId(null)
    }
  }

  function reload() {
    setReloadVersion((value) => value + 1)
  }

  function dismissNotice() {
    setNotice(null)
  }

  function selectReview(reviewId: string) {
    setActionError(null)
    setSelectedReviewId(reviewId)
  }

  function previousPage() {
    if (page > 1) {
      setActionError(null)
      setPage((current) => current - 1)
    }
  }

  function nextPage() {
    if (page < pagination.totalPages) {
      setActionError(null)
      setPage((current) => current + 1)
    }
  }

  function startRejection(review: ModerationReview) {
    setRejectionReview(review)
  }

  function closeRejectionDialog() {
    if (actionReviewId === null) {
      setRejectionReview(null)
    }
  }

  function submitApproval(reviewId: string) {
    void moderate(reviewId, 'APPROVED')
  }

  function rejectReview(reason: string) {
    if (rejectionReview) {
      void moderate(rejectionReview.id, 'REJECTED', reason)
    }
  }

  return {
    actionError,
    actionReviewId,
    closeRejectionDialog,
    dismissNotice,
    loadError,
    nextPage,
    notice,
    page,
    pagination,
    previousPage,
    rejectReview,
    rejectionReview,
    reload,
    selectReview,
    selectedReview,
    startRejection,
    submitApproval,
    viewState,
    reviews,
  }
}
