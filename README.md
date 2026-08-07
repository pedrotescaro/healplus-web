# HEAL+

O HEAL+ é um sistema web independente para profissionais de saúde registrarem e acompanharem feridas. Ele reúne pacientes, avaliações clínicas estruturadas, imagens com marcação manual de regiões de interesse, histórico evolutivo, agenda, comparação e relatórios em uma única aplicação.

O produto apoia a documentação do cuidado. Ele não emite diagnóstico, prescrição ou decisão clínica e não depende de plataformas ou módulos externos para funcionar.

## Estado atual

A aplicação React e a integração com Supabase estão implementadas. O repositório inclui autenticação, políticas de acesso por usuário, armazenamento privado de imagens clínicas, testes automatizados, migração inicial do banco e documentação de engenharia de software.

A migração precisa ser aplicada a um projeto Supabase antes do primeiro uso. Consulte o [estado do projeto](docs/project-status.md) para limitações e próximos passos conhecidos.

## Começar

Requisitos: Node.js 24 LTS (mínimo 22.22), npm e um projeto Supabase.

```console
npm ci
copy .env.example .env
npm run dev
```

Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com valores do ambiente
correto, conforme [docs/environments.md](docs/environments.md), e aplique a
migração descrita em [supabase/README.md](supabase/README.md). Nunca use uma chave
`service_role` no frontend.

## Comandos

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o Vite em modo de desenvolvimento. |
| `npm run docs:check` | Valida links Markdown, responsáveis e prazos de revisão. |
| `npm run doctor` | Verifica Node, npm e configuração pública sem exibir valores. |
| `npm run lint` | Valida o TypeScript sem emitir arquivos. |
| `npm test` | Executa testes unitários, de componentes e dos utilitários. |
| `npm run test:e2e` | Executa os fluxos Playwright. |
| `npm run build` | Gera o build de produção em `dist/`. |
| `npm run preview` | Serve localmente o build gerado. |

## Estrutura

- [`src/`](src/README.md): aplicação React, funcionalidades, componentes, integrações e testes.
- [`supabase/`](supabase/README.md): schema, políticas RLS, buckets e migrações versionadas.
- [`docs/`](docs/README.md): arquitetura, ambientes, desenvolvimento, testes, segurança, implantação e decisões técnicas.
- [`documentacao/`](documentacao/README.md): documentos formais da disciplina, modelos e diagramas.
- [`scripts/`](scripts/README.md): utilitários reproduzíveis para gerar e conferir documentação.
- [`.github/`](.github/GOVERNANCE.md): CI, templates de Issues e Pull Requests e governança do repositório.

## Documentação e contribuição

Comece pelo [índice técnico](docs/README.md). Mudanças devem seguir [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md) e a [política de segurança](SECURITY.md).
