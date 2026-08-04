# Componentes

`components/` reúne interface reutilizável. Componentes específicos de uma única página devem permanecer próximos da funcionalidade até existir reutilização real.

## Grupos

- `ui/`: primitivas visuais como botões, inputs, cards, diálogos e estados;
- `layout/`: shell autenticado, navegação, breadcrumbs e proteção;
- `auth/`: peças de autenticação reutilizáveis;
- `patients/`: apresentação de paciente;
- `evaluations/`: stepper e seções estruturadas;
- `roi/`: editor, toolbar, canvas e overlays;
- `reports/`: visualização de comparação;
- `profile/`: avatar e identidade visual;
- `charts/`: gráficos de evolução.

## Contratos

- props devem ser tipadas e pequenas;
- estado de domínio pertence à página ou serviço, não a uma primitiva visual;
- componentes de formulário devem preservar associação entre rótulo, controle, ajuda e erro;
- controles de ícone precisam de `aria-label`; tooltips não substituem o nome acessível;
- callbacks devem representar intenção (`onConfirm`, `onArchive`), não detalhes internos;
- componentes não acessam Supabase diretamente;
- movimento deve respeitar `prefers-reduced-motion`;
- temas usam os tokens e classes existentes.

## Quando promover um componente

Promova para `components/` quando houver pelo menos dois consumidores ou quando a peça representar um contrato estável da interface. Não crie uma abstração apenas para reduzir algumas linhas.

Testes de interação pertencem a `src/tests/components/`. Consulte [../../docs/testing.md](../../docs/testing.md).
