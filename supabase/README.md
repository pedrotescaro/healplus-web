# Supabase

Este diretório versiona a infraestrutura de dados necessária ao HEAL+: tabelas, relacionamentos, índices, RLS, buckets, políticas e publicação Realtime.

## Migrações

- [`migrations/202608030001_initial_schema.sql`](migrations/202608030001_initial_schema.sql): schema inicial independente do HEAL+.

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

Ou abra o SQL Editor, revise e execute a migração inteira no ambiente correto. A chave pública do frontend não pode aplicar DDL.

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

## Nova migração

- use timestamp crescente no nome;
- não edite migração já aplicada;
- mantenha mudanças idempotentes quando apropriado;
- adicione RLS e políticas junto de nova tabela clínica;
- inclua índice para filtros de autorização;
- documente compatibilidade e rollback;
- teste primeiro em desenvolvimento ou homologação.

## Segurança

A chave `service_role` nunca pertence ao frontend. Fotografias clínicas usam caminho iniciado pelo `uid` e URLs assinadas temporárias. Leia [../docs/security-and-privacy.md](../docs/security-and-privacy.md).
