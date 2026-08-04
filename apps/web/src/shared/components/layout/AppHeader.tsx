type AppHeaderProps = {
  assessmentPath: string
  moderation?: boolean
  moderationLinkLabel?: string
}

export function AppHeader({
  assessmentPath,
  moderation = false,
  moderationLinkLabel = 'Área do cliente',
}: AppHeaderProps) {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="topbar">
        <div className="topbar-content">
          <a className="brand" href={assessmentPath} aria-label="allu invest">
            <span className="brand-mark" aria-hidden="true">
              a
            </span>
            <span>allu</span>
            <span className="brand-divider" aria-hidden="true" />
            <span className="brand-product">invest</span>
          </a>

          {moderation ? (
            <a className="topbar-link" href={assessmentPath}>
              {moderationLinkLabel}
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="secure-indicator">
              <span className="secure-dot" aria-hidden="true" />
              Ambiente seguro
            </span>
          )}
        </div>
      </header>
    </>
  )
}
