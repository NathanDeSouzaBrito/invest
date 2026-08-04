import {
  formatClosureReason,
  formatCurrency,
  formatDate,
  formatDateTime,
} from '../../../shared/lib/formatters'
import type { ReviewInvitation } from '../../../shared/types/review'

type InvestmentSummaryProps = {
  invitation: ReviewInvitation
}

export function InvestmentSummary({ invitation }: InvestmentSummaryProps) {
  const { investment } = invitation

  return (
    <aside className="investment-card" aria-labelledby="investment-summary-title">
      <div className="card-eyebrow">
        <span className="eyebrow-icon" aria-hidden="true">
          ↗
        </span>
        Investimento encerrado
      </div>
      <h2 id="investment-summary-title">{investment.product.name}</h2>
      <p className="investment-category">{investment.product.category}</p>

      <div className="investment-amount">
        <span>Valor aplicado</span>
        <strong>{formatCurrency(investment.amount)}</strong>
      </div>

      <dl className="investment-details">
        <div>
          <dt>Início</dt>
          <dd>{formatDate(investment.startedAt)}</dd>
        </div>
        <div>
          <dt>Encerramento</dt>
          <dd>{formatDate(investment.closedAt)}</dd>
        </div>
        <div className="investment-detail-wide">
          <dt>Motivo</dt>
          <dd>{formatClosureReason(investment.closureReason)}</dd>
        </div>
      </dl>

      <div className="deadline-note">
        <span className="deadline-icon" aria-hidden="true">
          ◷
        </span>
        <span>
          Este convite é válido até{' '}
          <strong>{formatDateTime(invitation.expiresAt)}</strong>.
        </span>
      </div>
    </aside>
  )
}
