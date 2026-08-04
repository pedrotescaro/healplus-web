# Biblioteca compartilhada

`lib/` contém contratos e utilitários reutilizados por funcionalidades. Ele não é um depósito genérico: cada arquivo deve ter responsabilidade clara e consumidores reais.

| Arquivo | Responsabilidade |
| --- | --- |
| `supabase.ts` | cliente público e detecção de configuração; |
| `types.ts` | tipos do domínio usados pela interface; |
| `constants.ts` | limites e valores compartilhados; |
| `validators.ts` | validação de arquivos e ambiente; |
| `roi.ts` | normalização e cálculo de regiões manuais; |
| `roi-geometry.ts` | geometria e payload do editor de ROI; |
| `storagePaths.ts` | operações seguras sobre caminhos do Storage; |
| `date.ts` e `format.ts` | apresentação de datas e valores; |
| `uuid.ts` | geração de identificadores; |
| `utils.ts` | utilidades pequenas de interface; |

## Regras

- prefira funções puras e determinísticas;
- não importe páginas ou serviços de funcionalidade;
- não registre dados ou erros sensíveis;
- normalize valores recebidos de JSON antes de usá-los;
- mantenha tipos compatíveis com o mapper dos serviços e o schema persistido;
- adicione teste unitário para lógica de domínio;
- divida o arquivo quando responsabilidades deixarem de ser coesas.

Uma alteração em tipo persistido exige conferir serviço, migração, teste e documentação.
