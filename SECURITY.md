# Política de segurança

O HEAL+ lida com dados clínicos e imagens potencialmente sensíveis. Vulnerabilidades devem ser tratadas com discrição, evidência sanitizada e prioridade proporcional ao impacto.

## Relatar uma vulnerabilidade

Não abra uma Issue pública. Use o recurso privado [Report a vulnerability](https://github.com/pedrotescaro/healplus-web/security/advisories/new) do GitHub.

Inclua, quando possível:

- componente e versão afetados;
- pré-condições;
- passos mínimos para reproduzir sem dados reais;
- impacto observado ou provável;
- evidência sanitizada;
- mitigação temporária conhecida.

Não inclua tokens, chaves, fotografias clínicas, nomes, contatos ou registros reais.

## Escopo prioritário

Relatos são especialmente importantes quando envolvem:

- acesso a paciente, avaliação, compromisso ou arquivo de outro usuário;
- políticas RLS ausentes ou contornáveis;
- bucket clínico público ou URL temporária persistida;
- exposição de chave administrativa;
- sessão que mantém dados da conta anterior;
- logs ou mensagens que revelam dados clínicos;
- upload de arquivo que contorna tipo ou limite;
- alteração ou perda não autorizada de registros.

## Expectativa de tratamento

O mantenedor confirmará o recebimento, avaliará severidade e reproduzirá o problema em ambiente controlado. Correções devem incluir teste de regressão e atualização da documentação afetada. Detalhes públicos só devem ser divulgados após mitigação.

## Configuração segura

- Use apenas `VITE_SUPABASE_URL` e uma chave pública em `VITE_SUPABASE_ANON_KEY` no frontend.
- Mantenha `wound-images` privado.
- Aplique as migrações versionadas e confira as políticas descritas em [supabase/README.md](supabase/README.md).
- Restrinja URLs de redirecionamento do Supabase aos domínios do ambiente.
- Não use dados de produção em desenvolvimento ou demonstrações.

Mais detalhes estão em [docs/security-and-privacy.md](docs/security-and-privacy.md).
