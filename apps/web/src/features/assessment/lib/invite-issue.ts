import { ApiRequestError } from '../../../shared/api/client'

export type InvitationIssue = {
  title: string
  description: string
}

export function getInvitationIssue(error: unknown): InvitationIssue {
  if (error instanceof ApiRequestError) {
    switch (error.status) {
      case 404:
        return {
          title: 'Convite não encontrado',
          description: 'Confira se o link está completo ou solicite um novo convite.',
        }
      case 409:
        return {
          title: 'Avaliação já enviada',
          description:
            'Este convite já foi utilizado. Agradecemos por compartilhar sua experiência.',
        }
      case 410:
        return {
          title: 'Este convite expirou',
          description:
            'O prazo para enviar sua avaliação terminou. Se precisar, entre em contato com nosso atendimento.',
        }
      case 422:
        return {
          title: 'Avaliação indisponível',
          description:
            'Este investimento ainda não está elegível para receber uma avaliação.',
        }
      case 0:
        return {
          title: 'Não foi possível carregar o convite',
          description: error.message,
        }
      default:
        return {
          title: 'Não foi possível abrir este convite',
          description: error.message || 'Tente novamente em alguns instantes.',
        }
    }
  }

  return {
    title: 'Convite de avaliação necessário',
    description: 'Acesse o link de avaliação que foi enviado para você.',
  }
}
