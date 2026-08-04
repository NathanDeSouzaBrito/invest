import type { RatingCriterion, RatingValues } from '../types/review'

export const ratingCriteria: RatingCriterion[] = [
  {
    key: 'informationClarity',
    apiCriterion: 'INFORMATION_CLARITY',
    label: 'Clareza das informações',
    description: 'As condições e os resultados do investimento foram fáceis de entender?',
  },
  {
    key: 'platformUsability',
    apiCriterion: 'PLATFORM_USABILITY',
    label: 'Facilidade da plataforma',
    description: 'Foi simples acompanhar seu investimento pela plataforma?',
  },
  {
    key: 'support',
    apiCriterion: 'SUPPORT',
    label: 'Atendimento e suporte',
    description: 'Quando precisou, você recebeu o suporte esperado?',
  },
  {
    key: 'overallExperience',
    apiCriterion: 'OVERALL_EXPERIENCE',
    label: 'Experiência geral',
    description: 'Considerando toda a jornada, como foi sua experiência?',
  },
]

export const emptyRatings: RatingValues = {
  informationClarity: null,
  platformUsability: null,
  support: null,
  overallExperience: null,
}

export const maximumAttachments = 3
export const maximumAttachmentSize = 5 * 1024 * 1024
export const acceptedAttachmentTypes = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
])
