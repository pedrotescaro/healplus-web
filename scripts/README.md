# Scripts

Utilitários de engenharia e documentação mantidos no repositório. Eles não participam do bundle da aplicação.

## Verificar o ambiente de desenvolvimento

```console
npm run doctor
```

O comando valida a versão mínima do Node.js, a disponibilidade do npm e as
variáveis públicas de `.env` sem imprimir valores. `--env-file` permite escolher
outro arquivo e `--ci` lê somente o ambiente do processo, o que mantém a mesma
verificação compatível com Windows e GitHub Actions.

Os testes dos utilitários Node ficam em `scripts/tests/` e são executados por
`npm run test:tooling` e pelo comando agregado `npm test`.

## Verificar links e atualidade da documentação

```console
npm run docs:check
```

O verificador percorre os arquivos Markdown, valida destinos relativos e confere
responsáveis e prazos definidos em
[`../docs/documentation-manifest.json`](../docs/documentation-manifest.json). Uma
falha informa arquivo, linha e destino inválido. Links externos não são acessados,
mantendo a execução determinística e adequada à CI.

## Ensaiar backup e restauração

```console
npm run test:backup-restore
```

O script exige Docker e Supabase CLI `2.113.0`. Ele aceita a operação destrutiva
somente para a stack local `healplus-backup-restore-drill`, usa fixtures
sintéticas, restaura PostgreSQL e objetos do Storage e grava evidência sanitizada
em `test-results/backup-restore/evidence.json`. Consulte o
[runbook operacional](../docs/backup-and-recovery.md).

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
