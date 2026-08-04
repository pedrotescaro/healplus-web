# Código da aplicação

`src/` contém a SPA React do HEAL+. O código é organizado por composição, funcionalidades, componentes compartilhados, utilitários e testes.

```text
src/
  app/          providers, rotas e composição
  features/     fluxos de produto por domínio
  components/   interface reutilizável
  lib/          tipos, validação e utilitários
  tests/        testes unitários, componentes e E2E
  styles/       estilos globais
  assets/       assets importados pelo bundle
  compat/       adaptadores temporários de compatibilidade
```

## Fluxo de dependências

```text
app/routes
  → feature pages
    → feature forms + schemas + services
      → shared components + lib
        → Supabase client
```

- `app` pode compor qualquer funcionalidade.
- uma funcionalidade não deve importar página de outra funcionalidade; extraia um contrato ou componente quando houver necessidade real;
- componentes compartilhados não importam páginas;
- `lib` não depende de React quando a utilidade puder ser pura;
- testes podem importar o código sob teste e simular fronteiras remotas.

## Onde adicionar código

| Necessidade | Local |
| --- | --- |
| nova rota ou provider global | `app/`; |
| página, formulário ou serviço de um fluxo | `features/<feature>/`; |
| componente usado por mais de uma página | `components/`; |
| tipo, constante ou função pura compartilhada | `lib/`; |
| teste unitário | `tests/unit/`; |
| teste de interação React | `tests/components/`; |
| fluxo de navegador | `tests/e2e/`; |

Leia [features/README.md](features/README.md), [components/README.md](components/README.md), [lib/README.md](lib/README.md) e [tests/README.md](tests/README.md). A arquitetura completa está em [../docs/architecture.md](../docs/architecture.md).
