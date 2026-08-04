# Contratos da API

URL base local: `http://localhost:3000/api`.

As respostas de erro de regra de negócio seguem o formato abaixo:

```json
{
  "statusCode": 409,
  "code": "INVITATION_ALREADY_USED",
  "message": "Este convite já foi utilizado."
}
```

Erros de validação de campos retornam `400 Bad Request` pelo `ValidationPipe` do NestJS.

## Health check

`GET /health`

Verifica a conectividade da API com o banco de dados.

Resposta de sucesso: `200 OK`.

```json
{
  "status": "ok",
  "services": {
    "database": "up"
  }
}
```

## Gerar convite de demonstração

`POST /demo/review-invitations`

Rota disponível somente quando `ENABLE_DEMO_ENDPOINTS=true`. Ela existe para facilitar a avaliação local do desafio: cria um investimento encerrado novo e retorna um convite inédito, sem reutilizar ou apagar avaliações anteriores. Não deve ser habilitada em produção.

Resposta de sucesso: `201 Created`.

```json
{
  "token": "token-gerado-aleatoriamente",
  "url": "http://localhost:5173/avaliar/token-gerado-aleatoriamente",
  "expiresAt": "2026-08-11T12:00:00.000Z"
}
```

Retorna `403 Forbidden` com o código `DEMO_ENDPOINTS_DISABLED` quando a rota de demonstração não estiver habilitada.

## Consultar convite

`GET /review-invitations/:token`

Retorna os dados necessários para o cliente reconhecer o investimento antes de enviar a avaliação.

Resposta de sucesso: `200 OK`.

```json
{
  "expiresAt": "2026-08-11T12:00:00.000Z",
  "investment": {
    "id": "33333333-3333-4333-8333-333333333333",
    "amount": "12500.00",
    "startedAt": "2025-08-02T12:00:00.000Z",
    "closedAt": "2026-08-02T12:00:00.000Z",
    "closureReason": "MATURITY",
    "product": {
      "name": "Renda Fixa Digital",
      "category": "Renda fixa"
    }
  }
}
```

Possíveis erros:

| Código HTTP | Código de domínio | Situação |
| --- | --- | --- |
| 404 | `INVITATION_NOT_FOUND` | Token ausente, inválido ou desconhecido. |
| 409 | `INVITATION_ALREADY_USED` | Convite já consumido ou investimento já avaliado. |
| 410 | `INVITATION_EXPIRED` | Convite fora da validade. |
| 422 | `INVESTMENT_NOT_ELIGIBLE` | Investimento não está encerrado ou não possui motivo de encerramento. |

## Enviar avaliação

`POST /review-invitations/:token/reviews`

Aceita `application/json` para uma avaliação sem anexos e `multipart/form-data` quando houver anexos. A avaliação é criada com status `PENDING` e o convite é consumido na mesma transação.

### Corpo JSON

```json
{
  "comment": "A experiência foi positiva e as informações estavam claras.",
  "ratings": {
    "informationClarity": 5,
    "platformUsability": 4,
    "support": 4,
    "overallExperience": 5
  },
  "policyAccepted": true
}
```

### Corpo multipart

Campos de texto:

- `comment`: texto entre 10 e 1.000 caracteres;
- `ratings[informationClarity]`, `ratings[platformUsability]`, `ratings[support]` e `ratings[overallExperience]`: notas de 1 a 5;
- `policyAccepted`: `true`;
- `attachments`: zero a três arquivos PNG, JPEG ou PDF, com até 5 MB cada.

Exemplo com `curl`:

```bash
curl -X POST "http://localhost:3000/api/review-invitations/SEU_TOKEN/reviews" \
  -F "comment=A experiência foi positiva e as informações estavam claras." \
  -F "ratings[informationClarity]=5" \
  -F "ratings[platformUsability]=4" \
  -F "ratings[support]=4" \
  -F "ratings[overallExperience]=5" \
  -F "policyAccepted=true" \
  -F "attachments=@comprovante.pdf;type=application/pdf"
```

Resposta de sucesso: `201 Created`.

```json
{
  "id": "55555555-5555-4555-8555-555555555555",
  "status": "PENDING",
  "submittedAt": "2026-08-04T12:00:00.000Z",
  "message": "Avaliação enviada e encaminhada para moderação."
}
```

Além dos erros de convite, a rota pode retornar `400 Bad Request` para corpo inválido, anexos fora da política ou `policyAccepted` diferente de `true`. Para o aceite não realizado, o código de domínio é `POLICY_NOT_ACCEPTED`.

## Listar avaliações para moderação

`GET /moderation/reviews?status=PENDING&page=1&limit=20`

O parâmetro `status` pode ser `PENDING`, `APPROVED` ou `REJECTED` e, quando omitido, assume `PENDING`. `page` começa em 1; `limit` aceita de 1 a 100 e assume 20.

Resposta de sucesso: `200 OK`.

```json
{
  "data": [
    {
      "id": "55555555-5555-4555-8555-555555555555",
      "status": "PENDING",
      "comment": "A experiência foi positiva e as informações estavam claras.",
      "investment": {
        "id": "33333333-3333-4333-8333-333333333333",
        "customer": {
          "name": "Mariana Oliveira"
        },
        "product": {
          "name": "Renda Fixa Digital"
        }
      },
      "ratings": [],
      "attachments": []
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

## Moderar uma avaliação

`PATCH /moderation/reviews/:id`

Header obrigatório para a demonstração:

```http
x-moderator-id: moderator-demo
```

Corpo para aprovar:

```json
{
  "decision": "APPROVED"
}
```

Corpo para rejeitar:

```json
{
  "decision": "REJECTED",
  "reason": "O comentário contém dados pessoais e precisa ser revisado."
}
```

`reason` é obrigatório na rejeição, com 10 a 500 caracteres. A rota atualiza o status, registra a data de moderação e cria uma ação de auditoria com o identificador do moderador.

Resposta de sucesso: `200 OK`.

```json
{
  "id": "55555555-5555-4555-8555-555555555555",
  "status": "APPROVED",
  "moderatedAt": "2026-08-04T12:10:00.000Z",
  "moderationAction": {
    "moderatorId": "moderator-demo",
    "decision": "APPROVED",
    "reason": null
  }
}
```

Retorna `400 Bad Request` para header ou corpo inválidos, `404 Not Found` para avaliação inexistente e `409 Conflict` quando a avaliação já foi moderada.

## Consultar avaliações públicas de um produto

`GET /products/:productId/reviews?limit=10&page=1`

Retorna exclusivamente avaliações `APPROVED`. Não expõe cliente, e-mail, anexos ou dados que identifiquem quem avaliou. `productId` deve ser UUID, `page` começa em 1 e `limit` aceita de 1 a 50.

Resposta de sucesso: `200 OK`.

```json
{
  "data": [
    {
      "id": "55555555-5555-4555-8555-555555555555",
      "comment": "A experiência foi positiva e as informações estavam claras.",
      "createdAt": "2026-08-04T12:00:00.000Z",
      "ratings": [
        {
          "criterion": "INFORMATION_CLARITY",
          "score": 5
        }
      ],
      "averageRating": 4.5
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

Retorna `400 Bad Request` para parâmetros inválidos e `404 Not Found` com o código `PRODUCT_NOT_FOUND` quando o produto não existir.
