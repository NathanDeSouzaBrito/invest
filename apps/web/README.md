# Frontend — allu invest

Aplicação React + TypeScript responsável pela avaliação de investimentos e pela
fila de moderação.

## Estrutura

```text
src/
├── app/                  # composição da aplicação e roteamento manual
├── features/
│   ├── assessment/       # fluxo de avaliação do cliente
│   └── moderation/       # fluxo interno de moderação
├── shared/
│   ├── api/              # cliente HTTP reutilizável
│   ├── components/       # componentes compartilhados
│   ├── config/           # variáveis e configurações de ambiente
│   ├── constants/        # constantes de domínio
│   ├── lib/              # formatadores e helpers
│   └── types/            # contratos compartilhados
└── styles/               # tokens, layout e estilos globais
```

Cada feature concentra sua API, componentes, hooks, regras de apresentação e
estilos. Itens usados por mais de uma feature ficam em `shared`.

## Scripts

```bash
npm run dev
npm run lint
npm run build
```

Por padrão, a aplicação utiliza `VITE_API_URL=http://localhost:3000/api`.
Consulte o `.env.example` na raiz do repositório para a configuração completa.
