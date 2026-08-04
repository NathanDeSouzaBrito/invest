import { AppHeader } from '../../../shared/components/layout/AppHeader'
import { PageFooter } from '../../../shared/components/layout/PageFooter'
import { ModerationWorkspace } from '../components/ModerationWorkspace'
import { RejectionDialog } from '../components/RejectionDialog'
import { useModerationQueue } from '../hooks/useModerationQueue'

type ModerationPageProps = {
  customerAreaPath: string
}

export function ModerationPage({ customerAreaPath }: ModerationPageProps) {
  const {
    actionError,
    actionReviewId,
    closeRejectionDialog,
    dismissNotice,
    loadError,
    nextPage,
    notice,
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
  } = useModerationQueue()

  return (
    <div className="app-shell moderation-shell">
      <AppHeader
        assessmentPath={customerAreaPath}
        moderation
        moderationLinkLabel="Gerar convite"
      />
      <main className="page-content moderation-content" id="conteudo">
        <section className="moderation-intro" aria-labelledby="moderation-title">
          <div>
            <p className="section-kicker">Operação interna</p>
            <h1 id="moderation-title">Moderação de avaliações</h1>
            <p>
              Revise cada conteúdo antes de disponibilizá-lo para publicação.
            </p>
          </div>
          <div className="moderation-toolbar">
            <span className="pending-badge pending-badge-large">Fila pendente</span>
            <button
              className="button button-small button-secondary"
              onClick={reload}
              type="button"
            >
              Atualizar
            </button>
          </div>
        </section>

        {notice ? (
          <div className="success-notice" role="status">
            <span aria-hidden="true">✓</span>
            {notice}
            <button aria-label="Fechar aviso" onClick={dismissNotice} type="button">
              ×
            </button>
          </div>
        ) : null}

        {viewState === 'loading' ? (
          <section
            className="moderation-loading"
            aria-busy="true"
            aria-live="polite"
          >
            <div className="moderation-skeleton-list" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="moderation-skeleton-detail" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          </section>
        ) : null}

        {viewState === 'error' ? (
          <section
            className="page-state error-state moderation-error"
            aria-labelledby="moderation-error-title"
          >
            <div className="state-icon state-icon-error" aria-hidden="true">
              !
            </div>
            <h2 id="moderation-error-title">Não foi possível carregar a fila</h2>
            <p>{loadError}</p>
            <button className="button button-secondary" onClick={reload} type="button">
              Tentar novamente
            </button>
          </section>
        ) : null}

        {viewState === 'ready' && reviews.length === 0 ? (
          <section
            className="page-state empty-state"
            aria-labelledby="empty-moderation-title"
          >
            <div className="state-icon state-icon-empty" aria-hidden="true">
              ✓
            </div>
            <h2 id="empty-moderation-title">A fila está em dia</h2>
            <p>Não há avaliações pendentes de moderação neste momento.</p>
          </section>
        ) : null}

        {viewState === 'ready' && reviews.length > 0 ? (
          <ModerationWorkspace
            actionError={actionError}
            isActioning={actionReviewId !== null}
            onApprove={submitApproval}
            onNextPage={nextPage}
            onPreviousPage={previousPage}
            onReject={startRejection}
            onSelect={selectReview}
            pagination={pagination}
            reviews={reviews}
            selectedReview={selectedReview}
          />
        ) : null}
      </main>
      <PageFooter />
      <RejectionDialog
        isSubmitting={actionReviewId !== null}
        key={rejectionReview?.id ?? 'no-review'}
        onCancel={closeRejectionDialog}
        onSubmit={rejectReview}
        review={rejectionReview}
      />
    </div>
  )
}
