# Premissas e decisões de produto

## Elegibilidade e convite

- Apenas investimentos com status `CLOSED`, data de encerramento e motivo de encerramento podem receber avaliação.
- Cada investimento possui, no máximo, um convite e uma avaliação.
- O convite é identificado por token único, válido por sete dias e utilizável uma única vez.
- O token em texto puro não é persistido: a busca é feita pelo hash SHA-256 do token.
- A criação da avaliação reivindica o convite em transação. Assim, duas requisições simultâneas não podem criar duas avaliações para o mesmo investimento.
- Para viabilizar a avaliação local do desafio, `POST /demo/review-invitations` cria um novo investimento encerrado e um convite aleatório a cada solicitação. A rota é condicionada a `ENABLE_DEMO_ENDPOINTS=true`, preserva o uso único de cada link e deve permanecer desabilitada em produção.

## Conteúdo da avaliação

- As notas são obrigatórias, inteiras e variam de 1 a 5 nos critérios: clareza das informações, usabilidade da plataforma, atendimento e experiência geral.
- O comentário é obrigatório, com 10 a 1.000 caracteres. A obrigatoriedade foi adotada para que a moderação e análises futuras tenham contexto além da nota.
- O aceite da política é obrigatório e sua versão/data ficam registradas com a avaliação.
- A interface disponibiliza a Política de avaliações versão 1.0 antes do envio. O conteúdo é demonstrativo para o desafio; em produção, a fonte da política e sua versão seriam gerenciadas pelo domínio jurídico/compliance.
- Anexos são opcionais. São aceitos no máximo três arquivos PDF, PNG ou JPEG, de até 5 MB cada.

## Moderação

- Toda avaliação nasce como `PENDING` e não é elegível à publicação até ser aprovada.
- Uma avaliação pode ser `APPROVED` ou `REJECTED` uma única vez.
- Rejeições exigem justificativa de 10 a 500 caracteres.
- Cada decisão registra moderador, data, decisão e justificativa para auditoria.
- O header `x-moderator-id` é uma simplificação para demonstração; em produção ele seria substituído pela identidade validada via autenticação e autorização.

## Persistência de anexos

- No ambiente local, arquivos são armazenados no volume Docker `uploads_data`.
- Em produção, os arquivos devem ir para object storage privado, com URL assinada, varredura antivírus, retenção definida e trilha de auditoria.

## Fora do escopo deste MVP

- Integração com custodiante, instituição financeira ou disparo real de e-mail.
- Autenticação corporativa e perfis de acesso completos.
- Exibição pública na interface; a API já disponibiliza apenas avaliações aprovadas, sem identificar o cliente.
- Detecção automática de fraude, toxicidade ou dados pessoais no comentário.
- Antivírus e armazenamento em nuvem para anexos.

## Evoluções recomendadas

- Emitir um evento de domínio no encerramento do investimento para gerar e enviar o convite de forma assíncrona.
- Adicionar rate limiting e proteção contra enumeração de tokens.
- Criar observabilidade com logs estruturados, métricas, alertas e rastreabilidade ponta a ponta.
- Definir política de retenção, anonimização e exclusão de dados de acordo com a LGPD.
- Construir a etapa de publicação pública apenas sobre avaliações aprovadas e revisadas.
