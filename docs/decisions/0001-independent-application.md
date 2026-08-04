# ADR-0001 — HEAL+ como aplicação independente

- Status: Aceita
- Data: 2026-08-03

## Contexto

O código e a documentação anteriores misturavam o acompanhamento de feridas com nomes, módulos e integrações externas que não pertencem ao escopo do produto desenvolvido para engenharia de software. Essa mistura dificultava entender o que era necessário para executar o sistema e quais funcionalidades realmente existiam.

## Decisão

O HEAL+ será mantido como aplicação web independente. Seu escopo é autenticação, perfil profissional, pacientes, avaliações, imagens com ROI manual, histórico, agenda, relatórios, comparação e preferências.

O repositório não depende de uma API clínica própria. O navegador usa Supabase Auth, PostgreSQL, Realtime e Storage. Novas integrações operacionais exigem ADR e devem preservar o funcionamento central do produto.

O software não emite diagnóstico, prescrição ou decisão clínica.

## Consequências

- README, interface e documentos usam apenas a identidade HEAL+.
- O Supabase passa a ser parte explícita da arquitetura e do setup.
- Políticas RLS e Storage são requisitos de funcionamento.
- Funcionalidades externas não podem aparecer como se estivessem implementadas.
- Integrações futuras precisam de justificativa, contrato, segurança e modo de falha.

## Alternativas consideradas

### Manter nomes e módulos históricos

Rejeitada porque comunicava dependências inexistentes e ampliava o escopo.

### Criar uma API própria imediatamente

Rejeitada porque não existe necessidade atual que compense operação, segurança e manutenção adicionais. Lógica privilegiada futura pode exigir nova decisão.

## Verificação

- busca no código e nos textos por referências históricas;
- build e testes automatizados;
- arquitetura sem proxy ou chamada para API clínica própria;
- documentação e migração suficientes para executar com Supabase.
