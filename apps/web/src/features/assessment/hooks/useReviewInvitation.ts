import { useEffect, useState } from 'react'
import { getReviewInvitation } from '../api/review-invitations'
import type { ReviewInvitation } from '../../../shared/types/review'

export type InvitationViewState = 'loading' | 'ready' | 'error'

type UseReviewInvitationResult = {
  invitation: ReviewInvitation | null
  loadError: unknown
  viewState: InvitationViewState
}

export function useReviewInvitation(token: string): UseReviewInvitationResult {
  const [viewState, setViewState] = useState<InvitationViewState>('loading')
  const [invitation, setInvitation] = useState<ReviewInvitation | null>(null)
  const [loadError, setLoadError] = useState<unknown>(null)

  useEffect(() => {
    if (!token) {
      return
    }

    const controller = new AbortController()

    async function loadInvitation() {
      setViewState('loading')
      setLoadError(null)

      try {
        const response = await getReviewInvitation(token, controller.signal)

        if (!controller.signal.aborted) {
          setInvitation(response)
          setViewState('ready')
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error)
          setViewState('error')
        }
      }
    }

    void loadInvitation()

    return () => controller.abort()
  }, [token])

  return { invitation, loadError, viewState }
}
