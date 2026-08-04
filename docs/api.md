## Enviar avaliação

`POST /api/review-invitations/:token/reviews`

### Corpo

- `comment`: texto entre 10 e 1000 caracteres;
- `ratings`: quatro notas obrigatórias entre 1 e 5;
- `policyAccepted`: deve ser `true`.

### Respostas

| Status | Código | Situação |
| --- | --- | --- |
| 201 | - | Avaliação enviada |
| 400 | - | Corpo inválido |
| 400 | POLICY_NOT_ACCEPTED | Política não aceita |
| 404 | INVITATION_NOT_FOUND | Token inválido |
| 409 | INVITATION_ALREADY_USED | Convite utilizado |
| 410 | INVITATION_EXPIRED | Convite expirado |
| 422 | INVESTMENT_NOT_ELIGIBLE | Investimento não elegível |