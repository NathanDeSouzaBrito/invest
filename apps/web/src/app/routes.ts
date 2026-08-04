export type AppRoute =
  | {
      name: 'assessment'
      token: string
    }
  | {
      name: 'demo'
    }
  | {
      name: 'moderation'
    }

export function getCurrentRoute(): AppRoute {
  const segments = window.location.pathname.split('/').filter(Boolean)

  if (segments.includes('moderacao')) {
    return { name: 'moderation' }
  }

  if (segments.includes('demonstracao')) {
    return { name: 'demo' }
  }

  const assessmentIndex = segments.lastIndexOf('avaliar')
  const rawToken = assessmentIndex >= 0 ? segments[assessmentIndex + 1] : undefined

  if (!rawToken) {
    return { name: 'demo' }
  }

  try {
    return { name: 'assessment', token: decodeURIComponent(rawToken) }
  } catch {
    return { name: 'assessment', token: '' }
  }
}

export function getAssessmentPath(token: string): string {
  return token ? `/avaliar/${encodeURIComponent(token)}` : '/'
}
