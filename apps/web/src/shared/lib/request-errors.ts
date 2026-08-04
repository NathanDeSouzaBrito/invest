import { ApiRequestError } from '../api/client'

export function getRequestErrorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    switch (error.status) {
      case 400:
        return error.message || 'Revise os campos informados e tente novamente.'
      case 404:
        return 'Este convite não foi encontrado. Confira o link recebido.'
      case 409:
        return 'Esta avaliação já foi enviada e não pode ser alterada.'
      case 410:
        return 'O prazo para enviar esta avaliação expirou.'
      case 422:
        return 'Este investimento não está disponível para avaliação.'
      case 0:
        return error.message
      default:
        return error.message || 'Não foi possível enviar sua avaliação agora.'
    }
  }

  return 'Não foi possível concluir esta ação. Tente novamente em instantes.'
}
