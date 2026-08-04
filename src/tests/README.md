# Testes da aplicação

```text
tests/
  unit/        regras, schemas, utilitários, sessão e serviços
  components/  interação React em JSDOM
  e2e/         fluxos Playwright
  setup.ts     configuração comum do Vitest
```

Comandos:

```console
npm test
npm run test:coverage
npm run test:e2e
```

Use somente dados sintéticos. Simulações do Supabase devem preservar seus contratos importantes: filtros por proprietário, erros, payloads em `snake_case`, Storage privado e limpeza de canais.

A estratégia, matriz e checklist manual estão em [../../docs/testing.md](../../docs/testing.md).
