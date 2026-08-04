# Funcionalidades

Cada diretório representa uma capacidade do produto. Mantenha páginas, formulários, schemas e serviços próximos quando compartilham o mesmo vocabulário.

| Diretório | Responsabilidade | Persistência principal |
| --- | --- | --- |
| `home/` | landing page e apresentação pública | nenhuma; |
| `auth/` | cadastro, login, callback, recuperação, onboarding e sessão | Supabase Auth e `users`; |
| `dashboard/` | resumo de pacientes, avaliações e agenda | leitura agregada no cliente; |
| `patients/` | cadastro, pesquisa, edição, arquivamento e histórico | `patients`; |
| `evaluations/` | formulário TIMERS, imagens, ROI e gravação | `evaluations` e `wound-images`; |
| `agenda/` | compromissos e status | `appointments`; |
| `reports/` | listagem, detalhes e comparação | leitura de pacientes e avaliações; |
| `profile/` | perfil e foto profissional | `users` e `profile-photos`; |
| `settings/` | preferências, privacidade, notificações e sobre | `users.settings`; |

## Convenções

- Nomeie o serviço como `<feature>Service.ts` quando ele acessar uma fronteira remota.
- Nomeie validação de formulário como `<feature>Schema.ts`.
- Mapeie `snake_case` do banco para `camelCase` da interface dentro do serviço.
- A página coordena estado e navegação; regras puras devem ficar no schema ou em `lib`.
- Consultas clínicas sempre recebem o `uid` atual e filtram por proprietário.
- Não exponha erro bruto do provedor quando ele puder conter detalhe sensível.
- Não crie um diretório de funcionalidade vazio para trabalho futuro.

## Nova funcionalidade

Antes de adicionar:

1. confirme que ela pertence ao escopo do produto;
2. identifique ator, dados e critério de aceite;
3. defina rota e autorização;
4. crie schema e serviço somente se necessários;
5. adicione testes proporcionais ao risco;
6. atualize arquitetura e estado do projeto.
