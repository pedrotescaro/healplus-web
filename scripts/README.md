# Scripts

Utilitários de documentação mantidos no repositório. Eles não participam do bundle da aplicação.

## Dependências

Use Python 3 com:

```console
python -m pip install python-docx pillow
```

## Gerar os documentos formais

```console
python scripts/build_engineering_docs.py
```

O script:

- usa os modelos em `documentacao/fontes-convertidas/`;
- gera diagramas PNG em `documentacao/diagramas/`;
- gera quatro DOCX em `documentacao/entregaveis/`;
- verifica placeholders, termos fora de escopo, quantidade de conteúdo e figuras.

Os entregáveis e o gerador devem permanecer sincronizados. Uma edição manual relevante no DOCX precisa ser incorporada ao script ou registrada como exceção.

## Extrair estrutura de DOCX

```console
python scripts/extract_docx_structure.py saida arquivo1.docx arquivo2.docx
```

Gera texto com parágrafos, estilos, tabelas e quantidade de figuras. Use para revisar modelos ou comparar estrutura sem depender da interface do Word.

## Inspecionar formatação

```console
python scripts/inspect_docx_format.py arquivo1.docx arquivo2.docx
```

Exibe hash, partes do pacote, seções, margens, cabeçalho, rodapé e estilos relevantes.

## Verificação visual

Abra os DOCX no Microsoft Word ou LibreOffice e confira paginação, tabelas, diagramas, cabeçalhos e sumário. A inspeção estrutural não substitui a verificação visual final.
