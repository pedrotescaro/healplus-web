# Como contribuir com o HEAL+

O HEAL+ usa um fluxo baseado em Issue, branch curta, Pull Request, validação e revisão. A branch `main` deve permanecer utilizável.

## Antes de começar

1. Leia [AGENTS.md](AGENTS.md) e o [índice da documentação](docs/README.md).
2. Procure uma Issue existente ou abra uma com contexto, escopo e critérios de aceite.
3. Para mudanças em dados, segurança ou arquitetura, consulte as decisões em [`docs/decisions/`](docs/decisions/README.md).
4. Não use dados reais de pacientes, credenciais ou arquivos de ambiente em nenhum artefato de colaboração.

## Ambiente local

Use Node.js 24 LTS e npm. O `package-lock.json` e a CI tornam npm o gerenciador canônico deste repositório. A versão mínima aceita é Node.js 22.22.

```console
npm ci
copy .env.example .env
npm run dev
```

Configure o Supabase conforme [supabase/README.md](supabase/README.md). O frontend aceita somente credenciais públicas.

## Branches

Use nomes curtos em minúsculas e kebab-case:

```text
feat/patient-search
fix/private-image-refresh
docs/security-guide
refactor/evaluation-mapper
test/cross-user-access
chore/update-tooling
```

Não misture tarefas independentes na mesma branch.

## Commits

Use Conventional Commits:

```text
tipo(escopo opcional): descrição no imperativo
```

Exemplos:

```text
feat(agenda): add appointment status filter
fix(storage): refresh signed wound image URLs
test(auth): cover rapid account switching
docs(supabase): explain RLS verification
```

Commits devem ser pequenos, revisáveis e livres de segredos ou artefatos gerados desnecessários.

## Qualidade obrigatória

Antes do Pull Request:

```console
npm run doctor
npm run docs:check
npm run docs:data:check
npm run lint
npm test
npm run build
```

Execute `npm run test:e2e` para alterações que atravessam páginas, autenticação ou formulários principais. Consulte [docs/testing.md](docs/testing.md) para a matriz completa.

## Banco, Storage e segurança

- Crie uma nova migração para cada mudança de schema.
- Atualize `docs/data-dictionary.json` e execute `npm run docs:data:refresh` na mesma mudança de schema ou contrato persistido.
- Inclua RLS, políticas e índices junto das tabelas clínicas.
- Não grave URLs temporárias de fotografias no banco.
- Não afrouxe uma política para fazer a interface funcionar; corrija o vínculo ou a consulta.
- Não inclua `service_role` no navegador, nos testes do frontend ou no repositório.
- Explique no Pull Request como a migração foi aplicada e conferida.
- Incidentes e vulnerabilidades seguem [SECURITY.md](SECURITY.md), não uma Issue pública.

## Pull Requests

Um Pull Request deve ter um objetivo principal e informar:

- problema e resultado;
- Issue relacionada;
- mudanças observáveis;
- comandos e cenários testados;
- impacto em dados, segurança, acessibilidade e interface;
- migrações e passos operacionais;
- documentação atualizada;
- limitações ou trabalho posterior.

Abra como rascunho quando a decisão ainda estiver em andamento. Resolva verificações da CI e comentários de revisão antes do merge. Prefira squash merge quando a branch contiver commits intermediários.

## Revisão

Revisores devem verificar:

- aderência ao escopo independente do produto;
- isolamento por usuário e proteção de dados clínicos;
- consistência entre schema, serviços, tipos e testes;
- acessibilidade e estados de erro;
- ausência de dependências ou abstrações sem necessidade;
- documentação proporcional ao impacto.

Use o template em [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md) e os formulários de Issue em [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/).
