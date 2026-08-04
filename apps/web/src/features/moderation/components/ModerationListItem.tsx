import { formatDate } from '../../../shared/lib/formatters'
import type { ModerationReview } from '../../../shared/types/review'
import {
  getAverageRating,
  getReviewProductName,
} from '../lib/review-ratings'

type ModerationListItemProps = {
  onSelect: () => void
  review: ModerationReview
  selected: boolean
}

export function ModerationListItem({
  review,
  selected,
  onSelect,
}: ModerationListItemProps) {
  return (
    <li>
      <button
        aria-pressed={selected}
        className={`moderation-list-item${selected ? ' is-selected' : ''}`}
        onClick={onSelect}
        type="button"
      >
        <span className="moderation-item-topline">
          <span className="pending-badge">Pendente</span>
          <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
        </span>
        <strong>{getReviewProductName(review)}</strong>
        <span className="moderation-item-bottomline">
          <span>Nota média {getAverageRating(review)}/5</span>
          <span aria-hidden="true">→</span>
        </span>
      </button>
    </li>
  )
}
