# Decisões arquiteturais

Architecture Decision Records registram decisões duradouras que afetam estrutura, segurança, dados ou operação.

## Índice

- [ADR-0001 — HEAL+ como aplicação independente](0001-independent-application.md)
- [ADR-0002 — Imagens clínicas privadas com URLs temporárias](0002-private-clinical-images.md)
- [ADR-0003 — Preparo e envio de imagens clínicas no navegador](0003-clinical-image-preparation.md)

## Estados

- **Proposta:** em discussão;
- **Aceita:** orientação atual;
- **Substituída:** uma decisão posterior tomou seu lugar;
- **Rejeitada:** considerada e não adotada.

## Quando criar um ADR

Crie um ADR quando a mudança:

- altera fronteiras entre frontend, Supabase ou serviço externo;
- muda o modelo de autorização ou propriedade;
- introduz dependência operacional importante;
- define formato persistido difícil de reverter;
- afeta estratégia de segurança, privacidade ou implantação;
- substitui uma decisão aceita.

Não use ADR para tarefa, bug, preferência local de estilo ou explicação que pertence ao guia de desenvolvimento.

## Formato

```markdown
# ADR-NNNN — Título

- Status: Proposta
- Data: AAAA-MM-DD

## Contexto
## Decisão
## Consequências
## Alternativas consideradas
## Verificação
```

Numere sequencialmente. Uma decisão aceita não é reescrita para esconder o histórico; crie outro ADR e marque o anterior como substituído.
