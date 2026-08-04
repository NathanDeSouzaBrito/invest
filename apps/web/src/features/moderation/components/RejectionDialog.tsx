import { type FormEvent, useState } from 'react'
import type { ModerationReview } from '../../../shared/types/review'

type RejectionDialogProps = {
  isSubmitting: boolean
  onCancel: () => void
  onSubmit: (reason: string) => void
  review: ModerationReview | null
}

export function RejectionDialog({
  review,
  isSubmitting,
  onCancel,
  onSubmit,
}: RejectionDialogProps) {
  const [reason, setReason] = useState('')
  const hasValidReason = reason.trim().length >= 10

  if (!review) {
    return null
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (hasValidReason) {
      onSubmit(reason.trim())
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-labelledby="rejection-dialog-title"
        aria-modal="true"
        className="rejection-dialog"
        role="dialog"
      >
        <button
          aria-label="Fechar"
          className="modal-close"
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          ×
        </button>
        <div className="modal-icon" aria-hidden="true">
          !
        </div>
        <p className="section-kicker">Reprovar avaliação</p>
        <h2 id="rejection-dialog-title">Registre o motivo da reprovação</h2>
        <p>
          Esse motivo fica disponível no histórico de moderação e ajuda a manter as
          decisões consistentes.
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="rejection-reason">
            Motivo <span>obrigatório</span>
          </label>
          <textarea
            autoFocus
            id="rejection-reason"
            maxLength={500}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Ex.: o conteúdo contém dados pessoais ou não se refere à experiência de investimento."
            rows={5}
            value={reason}
          />
          <div className="field-support-row">
            <span>Seja objetivo e respeitoso.</span>
            <span>{reason.length}/500</span>
          </div>
          {reason.length > 0 && !hasValidReason ? (
            <p className="field-error" role="alert">
              Informe ao menos 10 caracteres para justificar a reprovação.
            </p>
          ) : null}
          <div className="modal-actions">
            <button
              className="button button-secondary"
              disabled={isSubmitting}
              onClick={onCancel}
              type="button"
            >
              Cancelar
            </button>
            <button
              className="button button-danger"
              disabled={!hasValidReason || isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Salvando...' : 'Confirmar reprovação'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
