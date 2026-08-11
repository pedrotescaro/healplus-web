# Desenvolvimento local

## Pré-requisitos

- Node.js 24 LTS (a mesma versão principal usada pela CI; mínimo 22.22);
- npm compatível com o Node;
- Git;
- Docker e Supabase CLI `2.113.0` para o ensaio de backup e restauração;
- projeto Supabase para fluxos autenticados;
- navegador atual.

O fluxo validado e a CI usam npm e `package-lock.json`. Os arquivos de pnpm existentes são históricos e não são a fonte canônica de instalação; não os atualize isoladamente.

## Instalação

```console
git clone https://github.com/pedrotescaro/healplus-web.git
cd healplus-web
npm ci
```

Copie o arquivo de ambiente:

```powershell
Copy-Item .env.example .env
```

Em shells compatíveis com POSIX:

```bash
cp .env.example .env
```

Preencha esse arquivo somente com valores do ambiente de desenvolvimento. A
separação entre desenvolvimento, homologação e produção está descrita em
[environments.md](environments.md); não use URL, chave pública, OAuth app ou
Redirect URL de produção no Vite local.

Antes de iniciar o Vite, valide o ambiente local:

```console
npm run doctor
```

O verificador confere a versão do Node.js, a disponibilidade do npm e as variáveis
públicas do Vite. A saída cita somente os nomes das configurações e instruções de
correção; valores nunca são impressos. Para conferir outro arquivo, use
`npm run doctor -- --env-file caminho/.env`. A CI executa o mesmo script com
`--ci` e valores públicos sintéticos definidos no workflow.

## Variáveis de ambiente

| Variável | Obrigatória | Uso |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Sim para rotas clínicas | URL pública do projeto Supabase. |
| `VITE_SUPABASE_ANON_KEY` | Sim para rotas clínicas | Chave pública/anon ou publishable key usada pelo navegador. |
| `VITE_MAX_IMAGE_UPLOAD_MB` | Não | Limite do cliente; padrão documentado: `10`. |

Variáveis `VITE_*` são incorporadas ao build e são visíveis ao navegador. Nunca coloque `service_role`, senha de banco ou segredo privado nelas.

Sem Supabase configurado, landing page e rotas públicas continuam disponíveis. Rotas clínicas exibem uma mensagem de configuração.

## Preparar o Supabase

1. Crie ou selecione um projeto Supabase de desenvolvimento, separado de
   homologação e produção.
2. Aplique `supabase/migrations/202608030001_initial_schema.sql` pelo SQL Editor ou Supabase CLI.
3. Ative e-mail/senha em Authentication.
4. Opcionalmente configure Google OAuth.
5. Adicione `http://localhost:<porta>/auth/callback` às URLs autorizadas. A
   porta padrão do Vite é `5173`, mas o servidor pode usar outra porta quando a
   padrão estiver ocupada.
6. Confira tabelas, RLS, buckets e políticas conforme [../supabase/README.md](../supabase/README.md).

Não reutilize um projeto com dados de produção para desenvolvimento.

## Ensaio local de backup e restauração

Com Docker em execução e a Supabase CLI `2.113.0` disponível no `PATH`, execute:

```console
npm run test:backup-restore
```

O comando é destrutivo apenas para a stack local dedicada
`healplus-backup-restore-drill`; uma guarda rejeita outro `project_id` e todos os
acessos ao banco usam o alvo local. O ensaio cria dados sintéticos, exporta dados
clínicos e Storage, apaga a cópia ativa, restaura os dois escopos e confere hashes. A
evidência sanitizada fica em `test-results/backup-restore/evidence.json` e não é
versionada.

Não altere a guarda para apontar a um projeto remoto. O procedimento operacional
e os testes trimestrais estão em [backup-and-recovery.md](backup-and-recovery.md).

## Executar

```console
npm run dev
```

O Vite escuta em todas as interfaces por configuração do script. Evite expor a porta em redes não confiáveis.

Para conferir o artefato de produção:

```console
npm run build
npm run preview
```

## Organização do trabalho

- adicione páginas e serviços dentro da funcionalidade correspondente;
- mantenha schemas de formulário próximos do fluxo;
- promova utilitários para `src/lib` somente quando forem realmente compartilhados;
- reutilize componentes em `src/components` quando não dependerem de uma página;
- registre decisões duradouras em `docs/decisions`;
- atualize `.env.example` e a documentação quando criar configuração.

## Solução de problemas

### Rotas clínicas mostram erro de configuração

Execute `npm run doctor`, confirme se `.env` está na raiz e reinicie o Vite após
alterá-lo. O comando aponta a variável inválida sem revelar seu conteúdo.

### Login retorna para uma URL incorreta

Revise Site URL e Redirect URLs no Supabase Authentication. O callback local esperado é `/auth/callback`.

### Consulta falha com permissão

Não desative RLS. Confirme a sessão, `user_id`, vínculo do paciente e migração aplicada.

### Imagem envia, mas não aparece

Confira se `wound-images` é privado, se o objeto começa com o `uid` atual e se a política de leitura permite gerar URL assinada.

### Vitest ou Vite falha com `spawn EPERM` no Windows

Isso costuma indicar bloqueio do subprocesso `esbuild` por política ou antivírus. Execute o terminal com permissões adequadas e mantenha o repositório em um diretório permitido; não desabilite controles de segurança permanentemente.
