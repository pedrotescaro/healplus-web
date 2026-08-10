# Arquitetura

## Visão geral

O HEAL+ é uma single-page application React executada no navegador. A aplicação se conecta diretamente ao Supabase para autenticação, persistência, eventos em tempo real e armazenamento. Não existe API clínica própria ou servidor Node separado neste repositório.

```mermaid
flowchart LR
    U[Profissional de saúde] --> W[HEAL+ no navegador]
    W --> A[Supabase Auth]
    W --> D[PostgreSQL com RLS]
    W --> R[Supabase Realtime]
    W --> S[Supabase Storage]
    S --> P[Bucket privado wound-images]
    S --> F[Bucket público profile-photos]
```

Essa topologia mantém o produto independente e exige que as políticas do Supabase sejam tratadas como parte da aplicação, não como configuração opcional.

## Responsabilidades por diretório

| Diretório | Responsabilidade |
| --- | --- |
| `src/app/` | composição da aplicação, providers, rotas e páginas públicas de suporte; |
| `src/features/` | páginas, formulários, schemas e serviços organizados por funcionalidade; |
| `src/components/` | componentes reutilizáveis de interface e domínio visual; |
| `src/lib/` | tipos, constantes, validação e utilitários compartilhados; |
| `src/tests/` | testes unitários, de componentes e E2E; |
| `supabase/migrations/` | schema, índices, RLS, buckets e publicação Realtime; |

Dependências devem apontar da página para componentes, schemas, serviços e utilitários. Componentes reutilizáveis não devem importar páginas. Serviços podem usar o cliente Supabase, mas não devem depender de componentes React.

## Composição e rotas

`src/app/router.tsx` define as rotas. `AuthProvider` restaura e isola a sessão; `ProtectedRoute` impede conteúdo clínico antes da autenticação; `AppShell` fornece navegação e layout.

Rotas públicas:

- `/`: landing page;
- `/referencias`: base técnica e acadêmica;
- `/login`, `/register` e `/forgot-password`: acesso;
- `/auth/callback`: retorno do provedor OAuth.

Rotas autenticadas:

- `/onboarding`: conclusão do perfil;
- `/dashboard`: resumo operacional;
- `/patients` e `/patients/:patientId`: cadastro e histórico;
- `/evaluations/new`: avaliação estruturada;
- `/agenda`: compromissos;
- `/reports` e `/reports/compare`: consulta e comparação;
- `/profile`, `/settings`, `/notifications`, `/privacy` e `/about`: conta e preferências.

## Funcionalidades

| Funcionalidade | Página/serviço principal | Dados |
| --- | --- | --- |
| Autenticação | `features/auth` | Supabase Auth e `users` |
| Perfil | `features/profile` | `users` e `profile-photos` |
| Pacientes | `features/patients` | `patients` |
| Avaliações | `features/evaluations` | `evaluations` e `wound-images` |
| Agenda | `features/agenda` | `appointments` |
| Relatórios | `features/reports` | leitura de pacientes e avaliações |
| Dashboard | `features/dashboard` | agregação no cliente das listas autorizadas |

## Modelo de dados

```mermaid
erDiagram
    AUTH_USER ||--|| USER_PROFILE : possui
    AUTH_USER ||--o{ PATIENT : registra
    AUTH_USER ||--o{ EVALUATION : registra
    AUTH_USER ||--o{ APPOINTMENT : agenda
    PATIENT ||--o{ EVALUATION : recebe
    PATIENT ||--o{ APPOINTMENT : possui

    USER_PROFILE {
      uuid uid PK
      text display_name
      text email
      jsonb settings
    }
    PATIENT {
      uuid id PK
      uuid user_id FK
      text name
      boolean archived
    }
    EVALUATION {
      uuid id PK
      uuid user_id FK
      uuid patient_id FK
      text date
      integer pain_level
      jsonb timers
      jsonb images
    }
    APPOINTMENT {
      uuid id PK
      uuid user_id FK
      uuid patient_id FK
      text date
      text time
      text status
    }
```

As migrações versionadas são a fonte executável do schema. O
[dicionário de dados](data-dictionary.md) detalha campos, definições SQL,
relacionamentos, contratos JSON e sensibilidade. Os campos `patient_name` em
avaliações e compromissos são snapshots de apresentação; o vínculo de autoridade
continua sendo `patient_id` mais o proprietário.

## Fluxo de autenticação

```mermaid
sequenceDiagram
    participant P as Profissional
    participant H as HEAL+
    participant A as Supabase Auth
    participant D as PostgreSQL
    P->>H: envia credenciais
    H->>A: signIn
    A-->>H: sessão e user.id
    H->>D: garante perfil users.uid
    D-->>H: perfil autorizado por RLS
    H-->>P: abre área clínica
```

Durante troca rápida de conta, o provider serializa a limpeza de canais e rascunhos antes de publicar a nova identidade. Uma identidade anterior não deve reaparecer durante a transição.

## Fluxo de imagem clínica

1. O formulário aceita JPEG, PNG ou WebP e valida o limite configurado, 10 MB por padrão.
2. O cliente processa uma imagem por vez, reduz o maior lado para no máximo 2560 px e reencoda os pixels em WebP ou, como fallback, JPEG. O novo arquivo não carrega nome original, EXIF ou GPS.
3. O serviço grava o arquivo em `wound-images/<user>/<patient>/<evaluation>/<uuid>.<ext>`, reportando progresso por bytes e respeitando cancelamento.
4. Se o profissional cancelar, a avaliação não é persistida e o serviço remove os objetos enviados pela tentativa.
5. A avaliação persiste caminho e metadados técnicos mínimos, com `downloadURL` vazio.
6. Ao ler a avaliação, o serviço solicita uma URL assinada com duração de uma hora.
7. A URL temporária é usada pela interface, mas não vira fonte persistente.

A política de Storage confere o primeiro segmento da pasta contra `auth.uid()`.
As decisões de limite, formato e qualidade estão registradas no [ADR-0003](decisions/0003-clinical-image-preparation.md).

## Atualização em tempo real

Pacientes, avaliações e compromissos abrem canais filtrados pelo proprietário ou paciente. Eventos disparam uma nova leitura autorizada; o payload do evento não substitui a consulta canônica. Canais são removidos ao desmontar a tela ou trocar a sessão.

## Decisões e limites

- A aplicação não possui backend próprio; lógica privilegiada não pode ser adicionada ao navegador.
- O perfil autenticado atual é `professional`.
- Relatórios são visualizações dos registros e não emitem diagnóstico ou prescrição.
- O bucket de fotos de perfil é público; o bucket clínico é privado.
- Abstrações compartilhadas só devem surgir quando houver consumidores reais.

Consulte [decisions/README.md](decisions/README.md) e [project-status.md](project-status.md).
