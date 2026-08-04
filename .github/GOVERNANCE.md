# Governança no GitHub

Este diretório concentra automação e modelos de colaboração.

## Conteúdo

- [`workflows/ci.yml`](workflows/ci.yml): instala com npm e executa lint, testes e build.
- [`ISSUE_TEMPLATE/bug.yml`](ISSUE_TEMPLATE/bug.yml): defeitos e regressões.
- [`ISSUE_TEMPLATE/feature.yml`](ISSUE_TEMPLATE/feature.yml): propostas de funcionalidade.
- [`ISSUE_TEMPLATE/task.yml`](ISSUE_TEMPLATE/task.yml): entregas técnicas ou documentais.
- [`PULL_REQUEST_TEMPLATE.md`](PULL_REQUEST_TEMPLATE.md): descrição e checklist de Pull Request.
- [`CODEOWNERS`](CODEOWNERS): responsáveis padrão pela revisão.

## Fluxo

```text
Issue
  → branch curta
  → implementação e documentação
  → Pull Request
  → CI e revisão
  → merge
```

Vulnerabilidades não usam Issue pública. Consulte [../SECURITY.md](../SECURITY.md).

Regras completas de branch, commit, testes e revisão estão em [../CONTRIBUTING.md](../CONTRIBUTING.md). Diretrizes técnicas e de segurança estão em [../AGENTS.md](../AGENTS.md).

## Manutenção

Atualize templates quando o processo real mudar. Não adicione campos que não serão usados na revisão. Mudanças na CI precisam de teste em Pull Request e documentação do novo comando.
