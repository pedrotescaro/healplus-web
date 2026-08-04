# Documentação formal

Este diretório contém os artefatos acadêmicos e de engenharia de software do HEAL+. Ele documenta somente o sistema independente implementado neste repositório.

## Estrutura

- [`modelos-originais/`](modelos-originais/): arquivos `.doc` fornecidos como modelo; preserve sem edição.
- [`fontes-convertidas/`](fontes-convertidas/): cópias `.docx` usadas pelo gerador.
- [`diagramas/`](diagramas/): atividades, DER, classes, casos de uso e sequências em PNG.
- [`entregaveis/`](entregaveis/): documentos preenchidos para entrega.

## Entregáveis

1. Documento de Visão;
2. Atividades do Negócio;
3. Requisitos do Sistema;
4. Casos de Uso.

Os documentos cobrem objetivo, escopo, riscos, cronograma, orçamento, atividades, requisitos funcionais e não funcionais, regras de negócio, rastreabilidade, dados, classes, atores, cenários e sequências.

## Fonte e atualização

`scripts/build_engineering_docs.py` é a fonte reproduzível do conteúdo gerado. Para atualizar:

```console
python scripts/build_engineering_docs.py
```

Depois:

1. confira a saída automática;
2. abra os quatro DOCX;
3. atualize o sumário no editor de texto quando necessário;
4. verifique quebra de página e legibilidade dos diagramas;
5. confirme que não há placeholders;
6. execute lint, testes e build se o documento descrever comportamento alterado.

## Relação com a documentação técnica

Os documentos formais descrevem o produto para a disciplina. Detalhes operacionais e de implementação pertencem a [`../docs/`](../docs/README.md), e o schema canônico pertence a [`../supabase/`](../supabase/README.md). Evite duplicar instruções extensas nos DOCX.
