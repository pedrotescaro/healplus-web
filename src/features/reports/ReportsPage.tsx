import { Printer } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { useAuth } from '../../app/providers/AuthProvider';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Select } from '../../components/ui/Select';
import type { Evaluation, Patient } from '../../lib/types';
import { listEvaluations } from '../evaluations/evaluationService';
import { subscribePatients } from '../patients/patientService';

export function ReportsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [patientId, setPatientId] = useState('');
  const [evaluationId, setEvaluationId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return undefined;
    return subscribePatients(user.uid, next => {
      setPatients(next);
      setLoading(false);
    });
  }, [user]);

  useEffect(() => {
    if (!user || !patientId) {
      setEvaluations([]);
      setEvaluationId('');
      return;
    }
    void listEvaluations(user.uid, patientId).then(next => {
      setEvaluations(next);
      setEvaluationId(next[0]?.id || '');
    });
  }, [patientId, user]);

  const patient = patients.find(item => item.id === patientId) || null;
  const evaluation = useMemo(
    () => evaluations.find(item => item.id === evaluationId) || null,
    [evaluationId, evaluations]
  );

  if (loading) return <LoadingState label="Carregando relatórios..." />;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <PageHeader title="Relatórios" description="Dados registrados nas avaliações clínicas" />
      <div className="space-y-5 p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Select label="Paciente" placeholder="Selecione" value={patientId}
            options={patients.map(item => ({ value: item.id, label: item.name }))}
            onChange={event => setPatientId(event.target.value)} />
          <Select label="Avaliação" placeholder="Selecione" value={evaluationId}
            disabled={!patientId}
            options={evaluations.map(item => ({ value: item.id, label: `${item.date} — ${item.woundLocation}` }))}
            onChange={event => setEvaluationId(event.target.value)} />
        </div>
        {patient && evaluation ? (
          <Card className="space-y-5 p-6 print:border-0 print:shadow-none">
            <div className="flex items-start justify-between gap-4">
              <div><h2 className="text-xl font-bold">{patient.name}</h2><p className="text-sm text-heal-muted">Avaliação de {evaluation.date}</p></div>
              <Button type="button" onClick={() => window.print()}><Printer className="h-4 w-4" /> Imprimir / salvar PDF</Button>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div><dt className="text-xs font-bold uppercase text-heal-muted">Local</dt><dd>{evaluation.woundLocation || 'Não informado'}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-heal-muted">Etiologia</dt><dd>{evaluation.woundEtiology || 'Não informada'}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-heal-muted">Dor</dt><dd>{evaluation.painLevel}/10</dd></div>
              <div><dt className="text-xs font-bold uppercase text-heal-muted">Exsudato</dt><dd>{evaluation.exudateAmount || 'Não informado'}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-heal-muted">Bordas</dt><dd>{evaluation.borderCharacteristics || 'Não informadas'}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-heal-muted">Pele ao redor</dt><dd>{evaluation.periwoundSkin || 'Não informada'}</dd></div>
            </dl>
            {evaluation.notes && <section><h3 className="font-bold">Observações</h3><p className="whitespace-pre-wrap text-sm">{evaluation.notes}</p></section>}
          </Card>
        ) : <EmptyState title="Selecione uma avaliação" description="O relatório usa somente os dados salvos no Supabase." />}
      </div>
    </div>
  );
}
