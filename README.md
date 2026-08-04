# Avaliação da Experiência de Investimento

Aplicação full stack para coletar a avaliação de um cliente após o encerramento de um investimento e encaminhá-la para moderação. O projeto foi construído como um MVP demonstrável, com decisões documentadas para facilitar sua evolução em um contexto financeiro.

## Stack

- Frontend: React, TypeScript e Vite.
- Backend: NestJS e TypeScript.
- Persistência: PostgreSQL e Prisma.
- Ambiente local: Docker Compose.

## Arquitetura

```text
Navegador
   │
   ├── React/Vite (porta 5173)
   │       │ HTTP
   │       ▼
   └── NestJS (porta 3000, prefixo /api)
           ├── Prisma ──► PostgreSQL
           └── anexos ─► volume Docker uploads_data
```

O convite é acessado por um token. Apenas o hash SHA-256 desse token é persistido. Ao enviar a avaliação, a API consome o convite e cria a avaliação dentro de uma transação; isso evita envios duplicados em acessos concorrentes.

## Como executar

Pré-requisitos: Docker Desktop com Docker Compose v2 e Node.js 20+ para executar os atalhos `npm` da raiz.

1. Crie seu arquivo de ambiente a partir do exemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Suba os serviços:

   ```powershell
   npm run docker:up
   ```

Na primeira inicialização, a API executa automaticamente, nesta ordem:

1. `prisma generate`;
2. `prisma migrate deploy`;
3. `prisma db seed`;
4. inicialização do NestJS em modo de desenvolvimento.

Migrations e seed são seguros para reinicializações normais e não removem o banco nem os volumes Docker.

Após os containers ficarem prontos, acesse:

- Gerador de convites de demonstração: `http://localhost:5173/demonstracao` (a raiz `http://localhost:5173/` também abre essa tela).
- Aplicação do cliente: gere um convite e abra a URL apresentada nessa tela.
- Área de moderação: `http://localhost:5173/moderacao`
- Health check: `http://localhost:3000/api/health`

Cada URL gerada representa um investimento encerrado e pode ser usada uma única vez. Para repetir a avaliação, basta voltar ao gerador e criar outro convite. O link fixo do seed (`demo-review-token-9f0c7a5b2d4e8a1c`) existe apenas como cenário inicial e não deve ser usado como roteiro principal da demonstração.

Os valores de `.env.example` são exclusivamente para desenvolvimento. Troque senha, token e URLs antes de usar qualquer outro ambiente. `ENABLE_DEMO_ENDPOINTS` deve permanecer `false` fora do ambiente local de demonstração.

## Banco de dados e cenário de demonstração

Os comandos abaixo devem ser executados com os containers ativos:

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
```

O gerador em `/demonstracao` é a forma recomendada para criar novos cenários sem apagar avaliações anteriores. Para restaurar completamente o banco e o cenário inicial do seed, execute:

```powershell
npm run db:reset
```

Esse comando recria o schema e executa o seed configurado pelo Prisma. Ele apaga os dados do banco, mas preserva os volumes Docker; use-o apenas em desenvolvimento.

Se uma dependência for adicionada ou atualizada enquanto os containers já existirem, atualize o volume de dependências antes de rodar testes:

```powershell
docker compose exec api npm ci
docker compose exec web npm ci
```

Para parar o ambiente sem remover os dados:

```powershell
npm run docker:down
```

## Testes e verificações

Com o ambiente iniciado e as dependências atualizadas, execute:

```powershell
docker compose exec api npm test -- --runInBand
docker compose exec api npm run test:e2e
docker compose exec api npm run lint
docker compose exec web npm run lint
docker compose exec web npm run build
```

Os testes unitários cobrem regras que não podem regredir: validade e uso único do convite, elegibilidade do investimento, aceite da política e criação transacional da avaliação. Os testes de integração validam o health check e o ciclo HTTP completo com PostgreSQL: convite, envio da avaliação, fila pendente, aprovação e consulta pública.

## Funcionalidades

- Consulta segura de um investimento encerrado a partir de convite com token.
- Avaliação com quatro critérios de 1 a 5, comentário e aceite obrigatório da política.
- Anexos opcionais: até três arquivos PNG, JPEG ou PDF, de até 5 MB cada.
- Estado inicial `PENDING` para toda avaliação enviada.
- Gerador local de convites inéditos para repetir a demonstração sem reutilizar tokens.
- Fila de moderação com paginação, aprovação e rejeição justificada.
- Registro de cada decisão de moderação para auditoria.
- Consulta pública preparada para evolução, expondo somente avaliações `APPROVED` sem dados do cliente.

Consulte [as premissas](docs/assumptions.md) para as decisões de negócio e [a documentação da API](docs/api.md) para os contratos HTTP.

## Limitações conhecidas e próximos passos

Este desafio usa token de convite, o endpoint local de geração de convites e o header `x-moderator-id` como mecanismos demonstrativos. Em produção, os próximos passos seriam autenticação e autorização corporativa, geração assíncrona de convites após o encerramento e envio por canal confiável, armazenamento de anexos em object storage, antivírus, rate limiting, logs/auditoria centralizados, métricas e adequação operacional à LGPD.
