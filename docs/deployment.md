# Implantação

O HEAL+ gera uma aplicação estática em `dist/` e usa Supabase como backend gerenciado. O repositório não está acoplado a um provedor de hospedagem específico.

## Ambientes

Use a estratégia versionada em [environments.md](environments.md). Ela define a
finalidade, o proprietário operacional, os dados permitidos, as credenciais e os
redirects de desenvolvimento, homologação (staging) e produção.

Resumo obrigatório:

| Ambiente | Dados | Finalidade |
| --- | --- | --- |
| Desenvolvimento | somente sintéticos | trabalho local e experimentação; |
| Homologação | sintéticos representativos | testes de fluxo, RLS e aceite; |
| Produção | dados autorizados | operação real com controles, backup e monitoramento; |

Não aponte um build local ou preview para produção por conveniência. Também não
reutilize projeto Supabase, chave pública, OAuth app, bucket ou Redirect URL entre
ambientes.

## Pré-requisitos

- host estático com HTTPS;
- fallback de SPA para `index.html`;
- projeto Supabase preparado;
- migração aplicada;
- variáveis públicas do ambiente;
- URLs de autenticação autorizadas;
- processo de rollback e responsável operacional.
- lote de backup válido e responsável pela recuperação.

## Build

```console
npm ci
npm run lint
npm test
npm run build
```

Variáveis `VITE_*` são resolvidas no build. Gere um artefato separado por ambiente
e não altere arquivos compilados manualmente. Promova o commit aprovado entre
ambientes, não um `dist/` criado com variáveis de outro ambiente.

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

1. confirme que o Supabase alvo pertence ao ambiente correto;
2. revise a migração em `supabase/migrations/`;
3. aplique-a primeiro em desenvolvimento ou homologação;
4. confira tabelas, índices, RLS, políticas e buckets;
5. execute teste cruzado com dois usuários sintéticos;
6. habilite os provedores de autenticação necessários;
7. configure Site URL e redirects exatos daquele ambiente;
8. aplique a política de [backup e recuperação](backup-and-recovery.md) antes de dados reais;
9. confirme um lote completo recente e a última restauração periódica aprovada.

Consulte [../supabase/README.md](../supabase/README.md).

## Verificação pós-implantação

- [ ] ambiente, proprietário, Supabase e Redirect URLs conferem com [environments.md](environments.md);
- [ ] landing e referências abrem sem sessão;
- [ ] cadastro, confirmação e login funcionam;
- [ ] callback OAuth volta ao domínio correto;
- [ ] rota protegida sem sessão redireciona ao login;
- [ ] paciente pode ser criado e consultado;
- [ ] avaliação e imagem privada funcionam;
- [ ] URL de imagem expira e é renovada por nova leitura;
- [ ] agenda, relatório e comparação carregam;
- [ ] acesso cruzado entre usuários é negado;
- [ ] lote de banco e Storage tem menos de 24 horas e hashes verificados;
- [ ] último ensaio trimestral de restauração está aprovado;
- [ ] atualização de página em rota profunda funciona;
- [ ] console não contém token, payload clínico ou erro de configuração;
- [ ] tema e layout funcionam em móvel e desktop.

## Rollback

Para falha apenas no frontend, republique o último artefato aprovado. Migrações de banco devem preferir correção aditiva; não reverta schema destrutivamente sem avaliar dados criados após a implantação.

Se uma mudança precisar de compatibilidade entre duas versões do frontend, adicione schema novo de forma compatível, publique a aplicação e remova o campo antigo somente em tarefa posterior.

Falhas de dados seguem [backup-and-recovery.md](backup-and-recovery.md). Não
restaure um dump diretamente sobre produção sem autorização, cópia anterior e
teste primeiro em projeto isolado.

## Observabilidade

O projeto ainda não define serviço de monitoramento. Qualquer ferramenta futura deve:

- evitar payloads clínicos e PII;
- sanitizar URLs e mensagens;
- separar ambientes;
- ter retenção e acesso definidos;
- ser registrada em decisão arquitetural e na política de privacidade.
