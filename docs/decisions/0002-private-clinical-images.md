# ADR-0002 — Imagens clínicas privadas com URLs temporárias

- Status: Aceita
- Data: 2026-08-03

## Contexto

Fotografias de feridas podem identificar pessoas e revelar informação clínica. Uma URL pública permanente ou armazenada no registro ampliaria o impacto de vazamento e não respeitaria o isolamento por usuário aplicado às tabelas.

## Decisão

O bucket `wound-images` é privado. O objeto usa caminho iniciado pelo `uid` do proprietário. A avaliação persiste caminho, nome, tipo, tamanho, data e ROI, mas mantém `downloadURL` vazio.

Na leitura, o serviço solicita ao Supabase uma URL assinada válida por uma hora e a usa somente no objeto entregue à interface. Políticas de Storage autorizam operações quando o primeiro segmento do caminho coincide com `auth.uid()`.

Fotos de perfil permanecem em bucket separado e público; esse bucket não pode receber conteúdo clínico.

## Consequências

- Toda exibição precisa renovar a URL quando necessário.
- Testes de serviço devem garantir que a URL assinada não é persistida.
- Migrações precisam criar bucket e políticas junto do schema.
- Cópias de URL em log, Issue ou documentação continuam proibidas.
- Conteúdo já publicado de forma incorreta precisa de migração e revogação específicas.

## Alternativas consideradas

### Bucket clínico público

Rejeitada por não aplicar autorização na leitura do objeto.

### Persistir URL assinada

Rejeitada porque a URL expira e funciona como credencial temporária.

### Servir imagens por API própria

Não adotada nesta etapa; acrescentaria um serviço sem necessidade atual. Pode ser reconsiderada se surgirem transformações privilegiadas ou requisitos de auditoria.

## Verificação

- bucket marcado como privado;
- política por pasta do usuário;
- teste que confirma `downloadURL` vazio no payload persistido;
- leitura que chama `createSignedUrl`;
- tentativa de usuário diferente negada em ambiente Supabase.
