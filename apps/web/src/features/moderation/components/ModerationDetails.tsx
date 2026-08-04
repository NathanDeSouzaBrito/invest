import { ratingCriteria } from '../../../shared/constants/review'
import {
  formatClosureReason,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatFileSize,
} from '../../../shared/lib/formatters'
import type { ModerationReview } from '../../../shared/types/review'
import {
  getAverageRating,
  getReviewProductName,
  getReviewRating,
} from '../lib/review-ratings'

type ModerationDetailsProps = {
  actionError: string | null
  isActioning: boolean
  onApprove: (reviewId: string) => void
  onReject: (review: ModerationReview) => void
  review: ModerationReview | null
}

export function ModerationDetails({
  review,
  actionError,
  isActioning,
  onApprove,
  onReject,
}: ModerationDetailsProps) {
  if (!review) {
    return (
      <aside className="moderation-details empty-details">
        <div className="empty-details-icon" aria-hidden="true">
          ⌁
        </div>
        <h2>Selecione uma avaliação</h2>
        <p>Escolha um item da fila para ler o comentário e tomar uma decisão.</p>
      </aside>
    )
  }

  const attachments = Array.isArray(review.attachments) ? review.attachments : []
  const averageRating = getAverageRating(review)

  return (
    <aside className="moderation-details" aria-labelledby="moderation-details-title">
      <div className="detail-header">
        <div>
          <p className="section-kicker">Avaliação pendente</p>
          <h2 id="moderation-details-title">{getReviewProductName(review)}</h2>
          <p>Recebida em {formatDateTime(review.createdAt)}</p>
        </div>
        <span
          className="average-score"
          aria-label={`Nota média ${averageRating} de 5`}
        >
          {averageRating}
          <small>/5</small>
        </span>
      </div>

      <dl className="moderation-investment-summary">
        <div>
          <dt>Valor aplicado</dt>
          <dd>{formatCurrency(review.investment?.amount)}</dd>
        </div>
        <div>
          <dt>Encerramento</dt>
          <dd>{formatDate(review.investment?.closedAt)}</dd>
        </div>
        <div>
          <dt>Motivo</dt>
          <dd>{formatClosureReason(review.investment?.closureReason)}</dd>
        </div>
      </dl>

      <section className="detail-section" aria-labelledby="ratings-title">
        <div className="detail-section-title">
          <h3 id="ratings-title">Notas atribuídas</h3>
          <span>Escala de 1 a 5</span>
        </div>
        <div className="moderation-ratings">
          {ratingCriteria.map((criterion) => {
            const score = getReviewRating(review, criterion)

            return (
              <div className="moderation-rating" key={criterion.key}>
                <span>{criterion.label}</span>
                <strong>
                  {score ?? '—'}
                  <small>/5</small>
                </strong>
              </div>
            )
          })}
        </div>
      </section>

      <section className="detail-section" aria-labelledby="comment-title">
        <div className="detail-section-title">
          <h3 id="comment-title">Comentário do cliente</h3>
        </div>
        <blockquote className="review-comment">
          {review.comment || 'Nenhum comentário informado.'}
        </blockquote>
      </section>

      <section className="detail-section" aria-labelledby="attachments-title">
        <div className="detail-section-title">
          <h3 id="attachments-title">Anexos</h3>
          <span>{attachments.length}</span>
        </div>
        {attachments.length > 0 ? (
          <ul className="moderation-attachments">
            {attachments.map((attachment) => (
              <li key={attachment.id}>
                <span className="attachment-file-icon" aria-hidden="true">
                  ⌁
                </span>
                <span>
                  <strong>{attachment.originalName}</strong>
                  <small>
                    {attachment.mimeType} · {formatFileSize(attachment.sizeBytes)}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-attachments">Nenhum arquivo foi anexado.</p>
        )}
      </section>

      {actionError ? (
        <div className="form-alert" role="alert">
          <span aria-hidden="true">!</span>
          <p>{actionError}</p>
        </div>
      ) : null}

      <div className="moderation-actions">
        <button
          className="button button-danger"
          disabled={isActioning}
          onClick={() => onReject(review)}
          type="button"
        >
          Reprovar
        </button>
        <button
          className="button button-primary"
          disabled={isActioning}
          onClick={() => onApprove(review.id)}
          type="button"
        >
          {isActioning ? 'Salvando decisão...' : 'Aprovar avaliação'}
        </button>
      </div>
    </aside>
  )
}
