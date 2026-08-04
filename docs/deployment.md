# Implantação

O HEAL+ gera uma aplicação estática em `dist/` e usa Supabase como backend gerenciado. O repositório não está acoplado a um provedor de hospedagem específico.

## Ambientes

Use projetos Supabase separados:

| Ambiente | Dados | Finalidade |
| --- | --- | --- |
| Desenvolvimento | somente sintéticos | trabalho local e experimentação; |
| Homologação | sintéticos representativos | testes de fluxo, RLS e aceite; |
| Produção | dados autorizados | operação real com controles, backup e monitoramento; |

Não aponte um build local ou preview para produção por conveniência.

## Pré-requisitos

- host estático com HTTPS;
- fallback de SPA para `index.html`;
- projeto Supabase preparado;
- migração aplicada;
- variáveis públicas do ambiente;
- URLs de autenticação autorizadas;
- processo de rollback e responsável operacional.

## Build

```console
npm ci
npm run lint
npm test
npm run build
```

Variáveis `VITE_*` são resolvidas no build. Gere um artefato separado por ambiente e não altere arquivos compilados manualmente.

Conteúdo esperado:

```text
dist/
  index.html
  assets/
```

## Configurar o host

1. publique todo o conteúdo de `dist/`;
2. redirecione rotas desconhecidas para `/index.html` com status de rewrite, não redirect externo;
3. force HTTPS;
4. defina cache longo para assets com hash e cache curto para `index.html`;
5. não publique `.env`, mapas de dados ou arquivos de documentação sensível;
6. registre o domínio nas Redirect URLs do Supabase.

Exemplo de callback: `https://app.exemplo.com/auth/callback`.

## Preparar o Supabase

1. revise a migração em `supabase/migrations/`;
2. aplique-a primeiro em homologação;
3. confira tabelas, índices, RLS, políticas e buckets;
4. execute teste cruzado com dois usuários;
5. habilite os provedores de autenticação necessários;
6. configure Site URL e redirects exatos;
7. defina backup, retenção e recuperação antes de dados reais.

Consulte [../supabase/README.md](../supabase/README.md).

## Verificação pós-implantação

- [ ] landing e referências abrem sem sessão;
- [ ] cadastro, confirmação e login funcionam;
- [ ] callback OAuth volta ao domínio correto;
- [ ] rota protegida sem sessão redireciona ao login;
- [ ] paciente pode ser criado e consultado;
- [ ] avaliação e imagem privada funcionam;
- [ ] URL de imagem expira e é renovada por nova leitura;
- [ ] agenda, relatório e comparação carregam;
- [ ] acesso cruzado entre usuários é negado;
- [ ] atualização de página em rota profunda funciona;
- [ ] console não contém token, payload clínico ou erro de configuração;
- [ ] tema e layout funcionam em móvel e desktop.

## Rollback

Para falha apenas no frontend, republique o último artefato aprovado. Migrações de banco devem preferir correção aditiva; não reverta schema destrutivamente sem avaliar dados criados após a implantação.

Se uma mudança precisar de compatibilidade entre duas versões do frontend, adicione schema novo de forma compatível, publique a aplicação e remova o campo antigo somente em tarefa posterior.

## Observabilidade

O projeto ainda não define serviço de monitoramento. Qualquer ferramenta futura deve:

- evitar payloads clínicos e PII;
- sanitizar URLs e mensagens;
- separar ambientes;
- ter retenção e acesso definidos;
- ser registrada em decisão arquitetural e na política de privacidade.
