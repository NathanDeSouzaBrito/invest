import { useState } from 'react'
import { AppHeader } from '../../../shared/components/layout/AppHeader'
import { PageFooter } from '../../../shared/components/layout/PageFooter'
import { formatDateTime } from '../../../shared/lib/formatters'
import type { CreateReviewResponse } from '../../../shared/types/review'
import { InvestmentSummary } from '../components/InvestmentSummary'
import { ReviewPolicy } from '../components/ReviewPolicy'
import { ReviewForm } from '../components/ReviewForm'
import { useReviewInvitation } from '../hooks/useReviewInvitation'
import { getInvitationIssue } from '../lib/invite-issue'

type AssessmentPageProps = {
  customerAreaPath: string
  token: string
}

export function AssessmentPage({ token, customerAreaPath }: AssessmentPageProps) {
  const { invitation, loadError, viewState } = useReviewInvitation(token)
  const [submission, setSubmission] = useState<CreateReviewResponse | null>(null)
  const invitationIssue = getInvitationIssue(
    token ? loadError : new Error('missing-token'),
  )

  return (
    <div className="app-shell assessment-shell">
      <AppHeader assessmentPath={customerAreaPath} />
      <main className="page-content assessment-content" id="conteudo">
        {viewState === 'loading' && token ? (
          <section className="page-state loading-state" aria-busy="true" aria-live="polite">
            <div className="loading-emblem" aria-hidden="true" />
            <h1>Carregando seu convite</h1>
            <p>Estamos preparando os dados do seu investimento.</p>
            <div className="loading-lines" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </section>
        ) : null}

        {!token || viewState === 'error' ? (
          <section className="page-state error-state" aria-labelledby="invite-error-title">
            <div className="state-icon state-icon-error" aria-hidden="true">
              !
            </div>
            <h1 id="invite-error-title">{invitationIssue.title}</h1>
            <p>{invitationIssue.description}</p>
            {token ? (
              <button
                className="button button-secondary"
                onClick={() => window.location.reload()}
                type="button"
              >
                Tentar novamente
              </button>
            ) : null}
          </section>
        ) : null}

        {viewState === 'ready' && invitation && submission ? (
          <section className="page-state success-state" aria-labelledby="submission-success-title">
            <div className="state-icon state-icon-success" aria-hidden="true">
              ✓
            </div>
            <p className="section-kicker">Avaliação recebida</p>
            <h1 id="submission-success-title">
              Obrigado por compartilhar sua experiência.
            </h1>
            <p>
              Sua avaliação sobre{' '}
              <strong>{invitation.investment.product.name}</strong> foi enviada e agora
              aguarda moderação antes de qualquer publicação.
            </p>
            <div className="success-meta">
              <span>Enviada em {formatDateTime(submission.submittedAt)}</span>
              <span className="success-status">Em análise</span>
            </div>
          </section>
        ) : null}

        {viewState === 'ready' && invitation && !submission ? (
          <>
            <section className="assessment-intro" aria-labelledby="assessment-title">
              <p className="section-kicker">Sua opinião faz a diferença</p>
              <h1 id="assessment-title">
                Como foi sua experiência com este investimento?
              </h1>
              <p>
                Leva menos de dois minutos. Seu feedback nos ajuda a tornar decisões
                financeiras mais transparentes.
              </p>
            </section>

            <div className="assessment-grid">
              <InvestmentSummary invitation={invitation} />
              <ReviewForm onSuccess={setSubmission} token={token} />
            </div>
            <ReviewPolicy />
          </>
        ) : null}
      </main>
      <PageFooter />
    </div>
  )
}
