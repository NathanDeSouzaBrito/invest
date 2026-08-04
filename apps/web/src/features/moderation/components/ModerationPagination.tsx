import type { ModerationPagination as ModerationPaginationData } from '../../../shared/types/review'

type ModerationPaginationProps = {
  disabled: boolean
  onNextPage: () => void
  onPreviousPage: () => void
  pagination: ModerationPaginationData
}

export function ModerationPagination({
  disabled,
  onNextPage,
  onPreviousPage,
  pagination,
}: ModerationPaginationProps) {
  const { limit, page, total, totalPages } = pagination
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1
  const lastItem = Math.min(page * limit, total)
  const displayedTotalPages = Math.max(1, totalPages)
  const isFirstPage = page <= 1
  const isLastPage = totalPages === 0 || page >= totalPages

  return (
    <nav className="moderation-pagination" aria-label="Paginação da fila">
      <p aria-live="polite" className="pagination-summary">
        Exibindo <strong>{firstItem}–{lastItem}</strong> de <strong>{total}</strong>{' '}
        {total === 1 ? 'avaliação' : 'avaliações'}
      </p>
      <div className="pagination-controls">
        <button
          aria-label="Página anterior"
          className="button button-small button-secondary"
          disabled={disabled || isFirstPage}
          onClick={onPreviousPage}
          type="button"
        >
          <span aria-hidden="true">←</span>
          Anterior
        </button>
        <span className="pagination-page" aria-current="page">
          Página <strong>{page}</strong> de {displayedTotalPages}
        </span>
        <button
          aria-label="Próxima página"
          className="button button-small button-secondary"
          disabled={disabled || isLastPage}
          onClick={onNextPage}
          type="button"
        >
          Próxima
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </nav>
  )
}
