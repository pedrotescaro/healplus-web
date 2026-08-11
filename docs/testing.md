# Testes

A estratégia combina validação estática, testes unitários, testes de componentes, fluxos E2E e verificação manual proporcional ao risco.

## Comandos

| Comando | Cobertura |
| --- | --- |
| `npm run doctor` | Node.js, npm e configuração pública do ambiente. |
| `npm run docs:check` | Links Markdown e atualidade dos documentos operacionais. |
| `npm run docs:data:check` | Correspondência entre migrações, dicionário canônico e Markdown gerado. |
| `npm run lint` | TypeScript estrito e resolução de módulos. |
| `npm test` | Testes unitários, de componentes e dos utilitários de engenharia. |
| `npm run test:coverage` | Mesma suíte com relatório de cobertura. |
| `npm run test:e2e` | Fluxos Playwright em `src/tests/e2e`. |
| `npm run test:backup-restore` | Restauração local de PostgreSQL e Storage com dados sintéticos. |
| `npm run build` | TypeScript e bundle de produção. |

Antes de um Pull Request, execute ao menos:

```console
npm run doctor
npm run docs:check
npm run docs:data:check
npm run lint
npm test
npm run build
```

## Camadas

### Unitários

Arquivos em `src/tests/unit` cobrem schemas, formatação, ROI, mensagens de autenticação, ciclo de sessão e serviços. Dependências remotas são simuladas; nenhum teste deve alcançar dados reais.

### Componentes

Arquivos em `src/tests/components` usam Testing Library e JSDOM. Eles verificam renderização, interação, foco, mensagens, rotas protegidas e comportamentos acessíveis.

Prefira consultas por papel, rótulo ou texto visível. `data-testid` deve ser exceção.

### Utilitários de engenharia

Arquivos em `scripts/tests` verificam ambiente, documentação e invariantes das
migrações. O reparo de Storage possui teste estático próprio para confirmar que
`wound-images` continua privado, políticas anônimas são removidas e todas as
operações clínicas exigem a pasta do usuário autenticado.

### E2E

`src/tests/e2e/smoke.spec.ts` usa Playwright e intercepta o Supabase para cenários sintéticos. Instale os navegadores quando necessário:

```console
npx playwright install
npm run test:e2e
```

Os cenários críticos incluem login, stepper acessível, sessão ausente em deep link e negação de identificador pertencente a outro usuário.

## Matriz por tipo de mudança

| Mudança | Validação esperada |
| --- | --- |
| Schema Zod ou regra pura | teste unitário e lint; |
| Componente | teste de componente, teclado e estados; |
| Página ou rota | componente e E2E quando cruzar navegação; |
| Serviço Supabase | sucesso, erro, filtro por `user_id` e payload persistido; |
| Sessão/autenticação | sessão ausente, expirada, troca rápida e acesso cruzado; |
| Imagem/ROI | validação de arquivo, caminho privado, URL temporária e desenho manual; |
| Migração/RLS | projeto de desenvolvimento com dois usuários e tentativa cruzada; |
| Backup, Storage ou recuperação | ensaio local sintético e checklist trimestral de [backup e recuperação](backup-and-recovery.md); |
| Ambiente, deploy ou release | `docs:check`, `doctor` no ambiente alvo, smoke test, RLS sintético e checklist de [environments.md](environments.md); |
| Dicionário ou contrato persistido | `npm run docs:data:check` e teste dos utilitários; |
| Mudança visual | desktop, móvel, tema claro/escuro e movimento reduzido; |

## Teste manual de segurança entre usuários

Use somente dados sintéticos.

1. Crie usuário A e usuário B.
2. Com A, crie paciente, avaliação, imagem e compromisso.
3. Copie os identificadores sintéticos.
4. Entre como B e tente URLs e consultas com esses identificadores.
5. O resultado deve ser não encontrado ou negado, sem revelar conteúdo.
6. Volte a A e confirme que os registros continuam íntegros.

Repita após qualquer mudança em RLS, filtros de serviço ou relacionamentos.

## Evidência por ambiente

Ao promover entre desenvolvimento, homologação e produção, registre no Pull
Request ou release:

- ambiente validado e proprietário responsável;
- commit ou tag promovido;
- arquivo ou provedor de variáveis usado, sem valores;
- redirects conferidos;
- resultado do smoke test;
- resultado do teste cruzado de RLS com usuários sintéticos.

Siga a estratégia em [environments.md](environments.md). Nunca inclua dados reais,
tokens, URLs assinadas ou prints com informação clínica.

Para recuperação, registre também lote, hashes, contagens, RPO/RTO observado e
aprovações conforme [backup-and-recovery.md](backup-and-recovery.md). O artifact
semanal da CI contém apenas dados sintéticos; a evidência do ensaio trimestral
com backup real permanece privada.

## Checklist manual de interface

- landing e autenticação em viewport móvel e desktop;
- navegação por teclado e foco após troca de rota;
- erros associados aos campos;
- avaliação completa por todas as etapas;
- upload válido, arquivo inválido, progresso, cancelamento e falha remota;
- preparo de JPEG, PNG e WebP sintéticos; confira dimensão máxima, novo nome, formato de saída e ausência de EXIF/GPS;
- ROI com mouse e touch quando disponível;
- arquivar e reativar paciente;
- criar, editar status e excluir compromisso;
- histórico, comparação e impressão;
- troca de tema e `prefers-reduced-motion`.

## CI

`.github/workflows/ci.yml` instala com `npm ci`, verifica ambiente e documentação e
executa lint, testes e build em pushes e Pull Requests configurados. A CI é
necessária, mas não substitui a validação manual de interface, RLS e operação do
ambiente.

`.github/workflows/backup-restore-drill.yml` executa semanalmente e em mudanças
do procedimento uma restauração destrutiva restrita à stack local dedicada. O
artifact sanitizado é retido por 90 dias. Esse ensaio não substitui a restauração
trimestral do último lote real em projeto isolado.

## Dados de teste

Use nomes como `Paciente Sintético A` e domínios reservados como `.invalid`. Nunca salve fotografias, nomes, e-mails, telefones ou anotações de pessoas reais.
