# Supabase

Este diretório versiona a infraestrutura de dados necessária ao HEAL+: tabelas, relacionamentos, índices, RLS, buckets, políticas e publicação Realtime.

O [dicionário de dados](../docs/data-dictionary.md) apresenta os campos,
contratos JSON, relacionamentos e classificações de sensibilidade correspondentes.
As migrações permanecem a fonte executável do schema.

## Migrações

- [`migrations/202608030001_initial_schema.sql`](migrations/202608030001_initial_schema.sql): schema inicial independente do HEAL+.
- [`migrations/202608040002_repair_clinical_rls_policies.sql`](migrations/202608040002_repair_clinical_rls_policies.sql): reparo idempotente das políticas RLS de perfil e dados clínicos.

A migração cria:

- `public.users`;
- `public.patients`;
- `public.evaluations`;
- `public.appointments`;
- triggers de `updated_at`;
- índices por proprietário, paciente e data;
- políticas RLS;
- buckets `wound-images` e `profile-photos`;
- políticas de Storage;
- publicação Realtime para as listas operacionais.

## Aplicar

Com Supabase CLI configurado e vinculado ao projeto:

```console
supabase db push
```

Ou abra o SQL Editor, revise e execute a migração inteira no ambiente correto. A
estratégia de separação está em [../docs/environments.md](../docs/environments.md):
desenvolvimento, homologação e produção não compartilham projeto Supabase,
credenciais, buckets ou dados. A chave pública do frontend não pode aplicar DDL.

## Reparar erro 403 de RLS

Quando o frontend receber `new row violates row-level security policy`, aplique
todas as migrações pendentes no projeto correspondente a `VITE_SUPABASE_URL` do
ambiente em uso. A migração de reparo recria somente as políticas versionadas, não
altera registros clínicos e aceita identificadores `uuid` ou `text` de schemas anteriores:

```console
supabase db push
```

No SQL Editor, também é possível revisar e executar [`migrations/202608040002_repair_clinical_rls_policies.sql`](migrations/202608040002_repair_clinical_rls_policies.sql). Depois, encerre e inicie a sessão do usuário para renovar o token antes de repetir o cadastro com dados sintéticos.

Rollback: reaplique as políticas da migração inicial. Não desative RLS e não crie uma política permissiva para `anon`.

## Verificar

Depois da aplicação:

1. confirme que as quatro tabelas existem;
2. confirme RLS habilitada em cada tabela;
3. confira políticas para `authenticated`;
4. confirme `wound-images` privado e `profile-photos` público;
5. confira limite de 10 MB e MIME permitidos;
6. confirme as três tabelas na publicação `supabase_realtime`;
7. execute teste cruzado com dois usuários sintéticos.

Consultas de inspeção úteis no SQL Editor:

```sql
select schemaname, tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('users', 'patients', 'evaluations', 'appointments');

select schemaname, tablename, policyname, cmd
from pg_policies
where schemaname in ('public', 'storage')
order by schemaname, tablename, policyname;

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id in ('wound-images', 'profile-photos');
```

Se o upload de uma imagem clínica retornar HTTP 400, confirme também que o
bucket aceita `image/webp` e que a migração
`20260811005338_repair_storage_buckets_and_policies.sql` foi aplicada. Ela
remove políticas anônimas legadas, restaura o isolamento por `auth.uid()` e
garante o limite de 10 MB para JPEG, PNG e WebP. O cliente envia o arquivo como
`multipart/form-data`, conforme o contrato atual do Supabase Storage.

A migração `20260811005855_allow_profile_photo_owner_select.sql` complementa
as políticas de `profile-photos` com o `SELECT` do próprio titular, necessário
para o `upsert` da foto de perfil.

## Nova migração

- use timestamp crescente no nome;
- não edite migração já aplicada;
- mantenha mudanças idempotentes quando apropriado;
- adicione RLS e políticas junto de nova tabela clínica;
- inclua índice para filtros de autorização;
- documente compatibilidade e rollback;
- atualize `docs/data-dictionary.json` e execute `npm run docs:data:refresh`;
- confirme a correspondência com `npm run docs:data:check`;
- teste primeiro em desenvolvimento ou homologação.

## Backup e restauração

O PostgreSQL e os bytes dos buckets formam um único lote de recuperação. O dump
do banco não contém os arquivos do Storage. Frequência, retenção, RPO/RTO,
procedimento operacional e evidências estão em
[../docs/backup-and-recovery.md](../docs/backup-and-recovery.md).

Para validar o procedimento somente na stack local dedicada:

```console
npm run test:backup-restore
```

O script exige Docker e Supabase CLI `2.113.0`, recria
`healplus-backup-restore-drill` e usa apenas fixtures sintéticas. Não adapte o
comando para produção. Uma restauração real deve começar em projeto novo,
isolado e explicitamente autorizado.

## Segurança

A chave `service_role` nunca pertence ao frontend. Fotografias clínicas usam caminho iniciado pelo `uid` e URLs assinadas temporárias. Leia [../docs/security-and-privacy.md](../docs/security-and-privacy.md).
