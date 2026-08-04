import { useState } from 'react'
import { AppHeader } from '../../../shared/components/layout/AppHeader'
import { PageFooter } from '../../../shared/components/layout/PageFooter'
import { ApiRequestError } from '../../../shared/api/client'
import { formatDateTime } from '../../../shared/lib/formatters'
import {
  createDemoReviewInvitation,
  type DemoReviewInvitation,
} from '../api/demo-invitations'

function getErrorMessage(error: unknown): string {
  if (
    error instanceof ApiRequestError &&
    error.code === 'DEMO_ENDPOINTS_DISABLED'
  ) {
    return 'O gerador de convites está desabilitado neste ambiente.'
  }

  if (error instanceof ApiRequestError) {
    return error.message || 'Não foi possível gerar um convite agora.'
  }

  return 'Não foi possível gerar um convite agora. Tente novamente.'
}

export function DemoPage() {
  const [invitation, setInvitation] = useState<DemoReviewInvitation | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'success' | 'error'>('idle')

  async function handleCreateInvitation() {
    setIsCreating(true)
    setError(null)
    setCopyState('idle')

    try {
      const response = await createDemoReviewInvitation()
      setInvitation(response)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsCreating(false)
    }
  }

  async function copyInvitationUrl() {
    if (!invitation) {
      return
    }

    try {
      await navigator.clipboard.writeText(invitation.url)
      setCopyState('success')
    } catch {
      setCopyState('error')
    }
  }

  return (
    <div className="app-shell demo-shell">
      <AppHeader assessmentPath="/demonstracao" />
      <main className="page-content demo-content" id="conteudo">
        <section className="demo-intro" aria-labelledby="demo-title">
          <p className="section-kicker">Ambiente de demonstração</p>
          <h1 id="demo-title">Gere um novo convite para testar a avaliação.</h1>
          <p>
            Cada convite representa um investimento encerrado e pode ser usado uma
            única vez. Gere outro sempre que precisar repetir o fluxo.
          </p>
        </section>

        <section className="demo-card" aria-labelledby="demo-card-title">
          <div className="demo-card-heading">
            <div className="demo-icon" aria-hidden="true">↗</div>
            <div>
              <h2 id="demo-card-title">Novo cenário de avaliação</h2>
              <p>
                O convite é válido por sete dias e será criado apenas para este
                ambiente de demonstração.
              </p>
            </div>
          </div>

          <ol className="demo-steps">
            <li>Gere um convite inédito.</li>
            <li>Abra a URL criada em uma nova aba.</li>
            <li>Envie a avaliação e acompanhe-a na moderação.</li>
          </ol>

          <button
            className="button button-primary demo-create-button"
            disabled={isCreating}
            onClick={() => void handleCreateInvitation()}
            type="button"
          >
            {isCreating ? 'Gerando convite...' : 'Gerar convite de demonstração'}
            {!isCreating ? <span aria-hidden="true">→</span> : null}
          </button>

          {error ? (
            <div className="form-alert" role="alert">
              <span aria-hidden="true">!</span>
              <p>{error}</p>
            </div>
          ) : null}

          {invitation ? (
            <div className="demo-result" aria-live="polite">
              <div className="demo-result-heading">
                <div>
                  <p className="section-kicker">Convite criado</p>
                  <h3>URL pronta para avaliação</h3>
                </div>
                <span className="success-status">Disponível</span>
              </div>
              <p>
                Válido até <strong>{formatDateTime(invitation.expiresAt)}</strong>.
              </p>
              <label htmlFor="demo-invitation-url">Link de avaliação</label>
              <div className="demo-url-field">
                <input id="demo-invitation-url" readOnly value={invitation.url} />
                <button
                  className="button button-small button-secondary"
                  onClick={() => void copyInvitationUrl()}
                  type="button"
                >
                  Copiar
                </button>
              </div>
              {copyState === 'success' ? (
                <p className="demo-copy-feedback" role="status">Link copiado.</p>
              ) : null}
              {copyState === 'error' ? (
                <p className="field-error" role="alert">
                  Não foi possível copiar automaticamente. Selecione e copie o link.
                </p>
              ) : null}
              <a className="button button-primary demo-open-link" href={invitation.url}>
                Abrir avaliação
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          ) : null}
        </section>
      </main>
      <PageFooter />
    </div>
  )
}
