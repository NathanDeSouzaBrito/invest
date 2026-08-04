# API

## Consultar convite

`GET /api/review-invitations/:token`

Retorna as informações de um investimento elegível para avaliação.

### Possíveis respostas

| Status | Código | Situação |
| --- | --- | --- |
| 200 | - | Convite válido |
| 404 | INVITATION_NOT_FOUND | Token inválido |
| 409 | INVITATION_ALREADY_USED | Convite utilizado |
| 410 | INVITATION_EXPIRED | Convite expirado |
| 422 | INVESTMENT_NOT_ELIGIBLE | Investimento não encerrado |

Dados pessoais do cliente não são retornados por este endpoint.