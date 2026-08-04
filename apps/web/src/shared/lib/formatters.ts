export function formatCurrency(amount: string | number | undefined): string {
  const value = Number(amount)

  if (!Number.isFinite(value)) {
    return '—'
  }

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDate(value: string | undefined): string {
  if (!value || Number.isNaN(new Date(value).getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatDateTime(value: string | undefined): string {
  if (!value || Number.isNaN(new Date(value).getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

export function formatClosureReason(reason: string | undefined): string {
  const labels: Record<string, string> = {
    MATURITY: 'Vencimento do investimento',
    EARLY_REDEMPTION: 'Resgate antecipado',
    OTHER: 'Outro motivo de encerramento',
  }

  return reason ? (labels[reason] ?? 'Encerramento do investimento') : '—'
}
