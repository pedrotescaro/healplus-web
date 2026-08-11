# Estado do projeto

Atualizado em 10 de agosto de 2026 para a versão `2.0.0` do pacote.

## Base técnica

- React e React DOM 19.2.8;
- React Router 8.3.0 em modo declarativo/data para SPA;
- TypeScript 5.7 e Vite 6;
- Node.js 24 LTS na CI, com versão mínima 22.22.

## Implementado

- landing page responsiva em português e inglês;
- cadastro, login por e-mail, Google OAuth e recuperação de senha;
- onboarding, perfil, foto e preferências;
- rotas protegidas e isolamento do ciclo de sessão;
- cadastro, edição, pesquisa, arquivamento e histórico de pacientes;
- avaliação clínica estruturada com TIMERS;
- imagens clínicas privadas e ROI manual;
- preparo local de imagens clínicas com redução, remoção de metadados, progresso e cancelamento do envio;
- dashboard, agenda, relatórios e comparação;
- Realtime para pacientes, avaliações e compromissos;
- migração inicial com tabelas, índices, RLS, Storage e publicação Realtime;
- migração idempotente para reparar políticas RLS divergentes em ambientes implantados;
- testes unitários, de componentes e smoke E2E;
- CI com lint, testes e build;
- estratégia de ambientes desenvolvimento, homologação e produção documentada;
- política de backup de PostgreSQL e Storage com RPO/RTO, retenção e runbook de restauração;
- ensaio automatizado semanal de backup e restauração local com dados sintéticos e hashes;
- documentação formal de engenharia de software.

## Verificado neste repositório

- TypeScript estrito e build de produção;
- suíte unitária e de componentes;
- dependências de produção sem vulnerabilidades conhecidas no audit executado em 4 de agosto de 2026;
- documentos `.docx` abertos e auditados estruturalmente;
- ausência de dependência de uma API clínica própria.

Resultados de execução são evidência temporal, não garantia permanente. A CI deve repetir as verificações em cada Pull Request.

## Ações externas necessárias

- aplicar a migração no projeto Supabase de cada ambiente;
- registrar e manter os ambientes conforme [environments.md](environments.md);
- habilitar provedores de autenticação e redirects;
- executar teste RLS entre dois usuários no Supabase real;
- escolher e configurar hospedagem estática;
- configurar o repositório externo de backups e seus alertas em produção;
- executar e aprovar trimestralmente a restauração do último lote real em projeto isolado;
- definir o processo completo de resposta a incidentes;
- validar a interface com profissionais usando dados sintéticos.

## Limitações atuais

- um único perfil autenticado: profissional;
- sem administração multiempresa ou múltiplos papéis;
- sem portal do paciente;
- sem modo offline;
- sem exclusão completa de conta e fluxo de direitos do titular;
- sem trilha de auditoria clínica imutável;
- sem política implementada de retenção e descarte;
- relatórios preparados para visualização/impressão, sem geração de PDF no servidor;
- E2E usa respostas Supabase sintéticas e não substitui teste de integração real;
- sem configuração de provedor de hospedagem ou monitoramento versionada;
- política e ensaio sintético de recuperação versionados, mas rotina externa de produção ainda não provisionada;
- fotos de perfil são públicas por decisão atual;
- o bundle principal recebe aviso de tamanho superior a 500 kB após minificação.

## Débitos conhecidos

- `profileService.ts` é importado de forma estática e dinâmica, impedindo separação desse chunk;
- existem lockfiles de pnpm históricos, enquanto npm e `package-lock.json` são canônicos;
- falta automação de versionamento, changelog e release.

## Próximos passos candidatos

1. validar e aplicar a migração em homologação;
2. adicionar teste de integração real para RLS e Storage;
3. definir implantação e observabilidade sem coleta clínica;
4. implementar ciclo de vida e direitos sobre dados;
5. reduzir o bundle por divisão de rotas;
6. estabelecer releases e changelog.

Esses itens são candidatos, não compromissos. Cada um precisa de Issue, critérios de aceite e avaliação de risco.
