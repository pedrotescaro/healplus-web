import type { Evaluation, Patient } from '../../lib/types';
import { Card } from '../ui/Card';

interface Props { patient: Patient; evaluationA: Evaluation; evaluationB: Evaluation; allEvaluations: Evaluation[] }

function EvaluationColumn({ title, evaluation }: { title: string; evaluation: Evaluation }) {
  return <section className="space-y-3"><h3 className="font-bold">{title} — {evaluation.date}</h3><dl className="space-y-2 text-sm">
    <div><dt className="font-semibold text-heal-muted">Local</dt><dd>{evaluation.woundLocation || 'Não informado'}</dd></div>
    <div><dt className="font-semibold text-heal-muted">Dor</dt><dd>{evaluation.painLevel}/10</dd></div>
    <div><dt className="font-semibold text-heal-muted">Exsudato</dt><dd>{evaluation.exudateAmount || 'Não informado'}</dd></div>
    <div><dt className="font-semibold text-heal-muted">Bordas</dt><dd>{evaluation.borderCharacteristics || 'Não informadas'}</dd></div>
    <div><dt className="font-semibold text-heal-muted">Observações</dt><dd className="whitespace-pre-wrap">{evaluation.notes || 'Sem observações'}</dd></div>
  </dl></section>;
}

export function ComparisonView({ patient, evaluationA, evaluationB }: Props) {
  return <Card className="space-y-5 p-6"><header><h2 className="text-lg font-bold">{patient.name}</h2><p className="text-sm text-heal-muted">Comparação baseada nos registros salvos</p></header><div className="grid gap-6 md:grid-cols-2"><EvaluationColumn title="Antes" evaluation={evaluationA} /><EvaluationColumn title="Agora" evaluation={evaluationB} /></div></Card>;
}
