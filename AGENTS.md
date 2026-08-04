# Diretrizes de desenvolvimento do HEAL+

Este arquivo orienta pessoas e agentes automatizados que modificam o repositório. Leia também [CONTRIBUTING.md](CONTRIBUTING.md), [docs/architecture.md](docs/architecture.md) e [docs/security-and-privacy.md](docs/security-and-privacy.md).

## Identidade e limites do produto

- O HEAL+ é uma aplicação web independente de registro e acompanhamento de feridas.
- O usuário autenticado é o profissional responsável pelos registros da própria conta.
- O sistema apoia documentação, histórico, agenda, comparação e relatórios.
- Não implemente diagnóstico, prescrição, classificação automática ou decisão clínica.
- Não introduza dependência operacional de plataformas, redes, instituições ou serviços clínicos externos sem uma decisão arquitetural explícita.
- Não crie perfis de administrador, paciente ou organização até existir requisito aprovado, modelo de autorização e migração correspondente.

## Fontes de verdade

Quando documentos divergirem, use esta ordem:

1. Migrações e políticas versionadas em `supabase/migrations/` para o modelo persistido.
2. Schemas Zod, tipos e serviços em `src/` para o comportamento implementado.
3. Testes automatizados para contratos e regressões verificáveis.
4. Documentos técnicos em `docs/` para arquitetura e operação.
5. Documentos formais em `documentacao/` para a visão acadêmica do produto.

Corrija a documentação na mesma mudança sempre que o comportamento ou uma fronteira deixar de corresponder ao texto.

## Segurança e dados clínicos

- Trate nomes, contatos, avaliações, fotografias e anotações como dados sensíveis.
- Nunca use dados reais de pacientes em testes, fixtures, screenshots, logs, Issues ou Pull Requests.
- Nunca versione `.env`, tokens, credenciais, links temporários de imagens ou chaves administrativas.
- O frontend pode receber apenas a URL do projeto e a chave pública do Supabase.
- Tabelas clínicas devem manter `user_id`, RLS habilitada e política que confira `auth.uid()`.
- Pacientes referenciados por avaliações ou compromissos devem pertencer ao mesmo usuário.
- Fotografias de feridas permanecem no bucket privado `wound-images`; persista o caminho do objeto, não a URL temporária.
- Mensagens de erro não devem revelar se um recurso de outra conta existe.
- Troca ou encerramento de sessão deve remover rascunhos clínicos locais e canais ativos.
- Mudanças em autenticação, RLS, Storage, migrações ou ciclo de sessão exigem testes de fronteira entre usuários.

## Arquitetura do código

- `src/app/` concentra composição, providers e rotas.
- `src/features/<feature>/` reúne páginas, formulários, schemas e serviços de uma funcionalidade.
- `src/components/` contém componentes reutilizáveis; componentes não devem se tornar uma segunda camada de regras de negócio.
- `src/lib/` contém tipos e utilitários independentes de páginas.
- Acesso ao Supabase deve permanecer em serviços da funcionalidade ou em uma integração claramente nomeada.
- Validação de entrada pertence aos schemas Zod e aos validadores compartilhados.
- Não crie abstrações, packages ou novas camadas sem consumidores e necessidade concretos.
- Prefira funções pequenas, tipos explícitos e nomes do domínio. Comentários devem registrar motivos ou restrições, não narrar o código.
- Não misture refatorações amplas com uma correção funcional sem necessidade.

## Interface e acessibilidade

- Mantenha a interface profissional, direta e responsiva.
- Toda ação assíncrona deve comunicar progresso ou resultado sem apagar conteúdo estável desnecessariamente.
- Controles somente com ícone precisam de nome acessível.
- Formulários precisam associar rótulo, campo, erro e etapa atual.
- Preserve navegação por teclado, foco previsível e regiões de anúncio.
- Respeite `prefers-reduced-motion`; animações devem ser curtas e funcionais.
- Não use cor como único indicador de estado.
- Textos clínicos devem ser objetivos e deixar claro o papel do profissional.

## Banco e migrações

- Toda mudança de schema entra como nova migração; não reescreva uma migração já aplicada.
- Inclua índices compatíveis com os filtros por usuário, paciente e data.
- Defina RLS e políticas no mesmo arquivo que cria uma nova tabela clínica.
- Buckets e políticas de objetos devem ser idempotentes quando possível.
- Descreva aplicação, verificação e risco de rollback no Pull Request.
- Não execute migração destrutiva em ambiente compartilhado sem backup, plano de recuperação e autorização explícita.

## Testes e validação

Execute proporcionalmente ao risco:

```console
npm run lint
npm test
npm run build
```

Use também `npm run test:e2e` quando alterar rotas, autenticação, formulários completos ou fluxos entre páginas.

Requisitos mínimos por mudança:

- regra ou utilitário: teste unitário;
- componente interativo: teste de componente e acessibilidade relevante;
- correção de bug: teste que falha antes da correção;
- autenticação ou isolamento: cenários de sessão ausente, usuário atual e acesso cruzado;
- migração: inspeção das políticas e teste no projeto Supabase de desenvolvimento;
- mudança visual: validação manual em viewport móvel e desktop, tema claro e escuro.

Não declare sucesso se um comando não foi executado. Registre limitações e avisos relevantes no resumo final.

## Documentação obrigatória

Atualize:

| Mudança | Documento mínimo |
| --- | --- |
| Novo comando, requisito ou setup | `README.md` ou `docs/development.md` |
| Fronteira ou fluxo arquitetural | `docs/architecture.md` e, se duradouro, um ADR |
| Tabela, política ou bucket | `supabase/README.md` e `docs/security-and-privacy.md` |
| Estratégia de testes | `docs/testing.md` |
| Implantação ou variável de ambiente | `docs/deployment.md` e `.env.example` |
| Funcionalidade ou limitação importante | `docs/project-status.md` |
| Documento acadêmico | `documentacao/README.md` e o gerador correspondente |

Use links relativos. Não copie a mesma explicação extensa em vários arquivos: mantenha uma fonte canônica e aponte para ela.

## Processo de trabalho

Antes de uma mudança de alto risco, informe objetivo, arquivos afetados, riscos e validações previstas. Mudanças rotineiras e reversíveis podem seguir diretamente quando já estiverem autorizadas pela tarefa.

Preserve alterações do usuário e mantenha cada Pull Request coeso. Ao terminar, entregue:

- resultado alcançado;
- arquivos e decisões relevantes;
- comandos executados e resultados;
- migrações ou ações externas ainda necessárias;
- riscos, avisos ou validações manuais pendentes.
