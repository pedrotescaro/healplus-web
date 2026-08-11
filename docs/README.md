# Documentação técnica

Este diretório é a fonte canônica para arquitetura, operação e manutenção da implementação do HEAL+.

## Guias

- [Arquitetura](architecture.md): contexto, módulos, rotas, dados e fluxos principais.
- [Dicionário de dados](data-dictionary.md): tabelas, campos, contratos JSON, relacionamentos e classificação dos dados persistidos.
- [Desenvolvimento local](development.md): requisitos, configuração, Supabase e comandos.
- [Estratégia de ambientes](environments.md): finalidade, proprietários, dados, credenciais, redirects e promoção entre ambientes.
- [Testes](testing.md): estratégia, matriz de validação, CI e checklist manual.
- [Segurança e privacidade](security-and-privacy.md): dados sensíveis, fronteiras de confiança e controles.
- [Implantação](deployment.md): ambientes, build, configuração do host e verificação.
- [Backup e recuperação](backup-and-recovery.md): RPO/RTO, retenção, restauração e evidências periódicas.
- [Estado do projeto](project-status.md): recursos disponíveis, limitações e débitos conhecidos.
- [Decisões arquiteturais](decisions/README.md): decisões duradouras e seu contexto.

## Documentação relacionada

- [`../README.md`](../README.md): visão curta e entrada do repositório.
- [`../AGENTS.md`](../AGENTS.md): regras para modificar o projeto.
- [`../CONTRIBUTING.md`](../CONTRIBUTING.md): fluxo de contribuição.
- [`../SECURITY.md`](../SECURITY.md): relato responsável de vulnerabilidades.
- [`../supabase/README.md`](../supabase/README.md): banco, RLS, buckets e migrações.
- [`../documentacao/README.md`](../documentacao/README.md): entregáveis formais de engenharia de software.

## Regra de manutenção

Cada assunto deve ter uma fonte principal. O README raiz permanece curto; detalhes pertencem aqui ou no diretório responsável. Ao alterar comportamento, configuração, schema, segurança ou operação, atualize o documento canônico na mesma mudança.

Novas decisões arquiteturais relevantes devem ser registradas como ADR em `decisions/`. Notas temporárias e planos sem decisão não devem ser tratados como arquitetura aprovada.

## Responsáveis e revisão

O arquivo [`documentation-manifest.json`](documentation-manifest.json) registra o
responsável, a última revisão e o intervalo máximo de revisão dos documentos
operacionais. Ao revisar um documento, atualize `lastReviewed` no mesmo Pull
Request; uma troca de responsabilidade também deve ser registrada no manifesto.

Execute `npm run docs:check` e `npm run docs:data:check` antes do Pull Request. O primeiro comando valida todos os
destinos relativos dos arquivos Markdown e bloqueia documentos operacionais sem
responsável, inexistentes ou com revisão vencida. A CI executa a mesma verificação
e informa o arquivo, a linha e o destino inválido quando encontra uma falha.

O segundo compara o dicionário de dados com todas as migrações e com o Markdown
gerado. Ao criar uma migração, atualize `data-dictionary.json` e execute
`npm run docs:data:refresh` na mesma mudança.
