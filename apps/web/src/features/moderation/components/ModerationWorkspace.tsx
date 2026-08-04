import type {
  ModerationPagination,
  ModerationReview,
} from '../../../shared/types/review'
import { ModerationDetails } from './ModerationDetails'
import { ModerationListItem } from './ModerationListItem'
import { ModerationPagination as ModerationPaginationControls } from './ModerationPagination'

type ModerationWorkspaceProps = {
  actionError: string | null
  isActioning: boolean
  onApprove: (reviewId: string) => void
  onNextPage: () => void
  onPreviousPage: () => void
  onReject: (review: ModerationReview) => void
  onSelect: (reviewId: string) => void
  pagination: ModerationPagination
  reviews: ModerationReview[]
  selectedReview: ModerationReview | null
}

export function ModerationWorkspace({
  actionError,
  isActioning,
  onApprove,
  onNextPage,
  onPreviousPage,
  onReject,
  onSelect,
  pagination,
  reviews,
  selectedReview,
}: ModerationWorkspaceProps) {
  return (
    <section className="moderation-workspace" aria-label="Fila de moderação">
      <aside className="moderation-queue" aria-label="Avaliações pendentes">
        <div className="queue-heading">
          <div>
            <h2>Aguardando revisão</h2>
            <p>
              {reviews.length}{' '}
              {reviews.length === 1 ? 'avaliação' : 'avaliações'} na fila
            </p>
          </div>
        </div>
        <ul className="moderation-list">
          {reviews.map((review) => (
            <ModerationListItem
              key={review.id}
              onSelect={() => onSelect(review.id)}
              review={review}
              selected={review.id === selectedReview?.id}
            />
          ))}
        </ul>
        <ModerationPaginationControls
          disabled={isActioning}
          onNextPage={onNextPage}
          onPreviousPage={onPreviousPage}
          pagination={pagination}
        />
      </aside>

      <ModerationDetails
        actionError={actionError}
        isActioning={isActioning}
        onApprove={onApprove}
        onReject={onReject}
        review={selectedReview}
      />
    </section>
  )
}
