import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createEvaluation, updateEvaluation } from '../../features/evaluations/evaluationService';
import type { EvaluationFormValues } from '../../features/evaluations/evaluationSchema';
import type { ImageDraft } from '../../lib/types';

const supabaseMocks = vi.hoisted(() => {
  const insert = vi.fn((_payload: Record<string, unknown>) => Promise.resolve({ error: null }));
  const finalEq = vi.fn((_column: string, _value: string) => Promise.resolve({ error: null }));
  const firstEq = vi.fn((_column: string, _value: string) => ({ eq: finalEq }));
  const update = vi.fn((_payload: Record<string, unknown>) => ({ eq: firstEq }));
  const remove = vi.fn().mockResolvedValue({ data: [], error: null });
  const createSignedUrl = vi.fn().mockResolvedValue({
    data: { signedUrl: 'https://example.invalid/synthetic.jpg' },
    error: null
  });

  return {
    insert,
    finalEq,
    firstEq,
    update,
    remove,
    createSignedUrl,
    from: vi.fn(() => ({ insert, update })),
    storageFrom: vi.fn(() => ({ createSignedUrl, remove }))
  };
});

const imageMocks = vi.hoisted(() => ({
  prepare: vi.fn(),
  upload: vi.fn()
}));

vi.mock('../../lib/clinicalImagePreparation', () => ({
  prepareClinicalImage: imageMocks.prepare
}));

vi.mock('../../lib/clinicalImageUpload', () => ({
  uploadClinicalImage: imageMocks.upload
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: supabaseMocks.from,
    storage: {
      from: supabaseMocks.storageFrom
    }
  }
}));

const evaluationValues: EvaluationFormValues = {
  patientId: 'patient-1',
  patientName: 'Paciente Teste',
  date: '2026-04-28',
  woundLocation: 'Perna',
  woundEtiology: 'Venosa',
  painLevel: 2,
  exudateAmount: 'Pouco',
  exudateType: 'Seroso',
  borderCharacteristics: 'Regular',
  periwoundSkin: 'Integra',
  infectionSigns: [],
  timers: {
    tissue: '',
    infection: '',
    moisture: '',
    edge: '',
    repair: '',
    social: ''
  },
  comorbidities: [],
  medications: [],
  notes: ''
};

describe('evaluationService', () => {
  beforeEach(() => {
    supabaseMocks.insert.mockReset().mockResolvedValue({ error: null });
    supabaseMocks.update.mockClear();
    supabaseMocks.firstEq.mockClear();
    supabaseMocks.finalEq.mockReset().mockResolvedValue({ error: null });
    supabaseMocks.remove.mockReset().mockResolvedValue({ data: [], error: null });
    imageMocks.prepare.mockReset().mockResolvedValue(
      new File(['prepared-synthetic-image'], 'clinical-image-test.webp', { type: 'image/webp' })
    );
    imageMocks.upload.mockReset().mockResolvedValue(undefined);
    supabaseMocks.createSignedUrl.mockReset().mockResolvedValue({
      data: { signedUrl: 'https://example.invalid/synthetic.jpg' },
      error: null
    });
  });

  it('salva a avaliação mesmo quando o upload da imagem falha', async () => {
    imageMocks.upload.mockRejectedValue(new Error('O armazenamento clínico não está disponível'));

    const images: ImageDraft[] = [
      {
        id: 'image-1',
        file: new File(['image'], 'ferida.jpeg', { type: 'image/jpeg' }),
        previewURL: 'blob:test',
        fileName: 'ferida.jpeg',
        contentType: 'image/jpeg',
        size: 5,
        rois: []
      }
    ];

    const result = await createEvaluation('user-1', evaluationValues, images);

    expect(result.imageUploadError).toMatch(/O armazenamento clínico não está disponível/i);
    expect(supabaseMocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        patient_id: 'patient-1',
        user_id: 'user-1',
        images: []
      })
    );
  });

  it('persiste apenas o caminho privado e não grava a URL temporária', async () => {
    const images: ImageDraft[] = [
      {
        id: 'image-2',
        file: new File(['image'], 'ferida.png', { type: 'image/png' }),
        previewURL: 'blob:test-2',
        fileName: 'ferida.png',
        contentType: 'image/png',
        size: 5,
        rois: []
      }
    ];

    const result = await createEvaluation('user-1', evaluationValues, images);

    expect(result.uploadedImageCount).toBe(1);
    expect(imageMocks.prepare).toHaveBeenCalled();
    expect(imageMocks.upload).toHaveBeenCalledWith(
      expect.stringMatching(/^user-1\/patient-1\//),
      expect.objectContaining({ name: 'clinical-image-test.webp', type: 'image/webp' }),
      expect.any(Object)
    );
    expect(supabaseMocks.createSignedUrl).toHaveBeenCalled();
    expect(supabaseMocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        images: [
          expect.objectContaining({
            storagePath: expect.stringMatching(/^user-1\/patient-1\//),
            downloadURL: ''
          })
        ]
      })
    );
  });

  it('reporta progresso e remove objetos da tentativa quando o envio é cancelado', async () => {
    const controller = new AbortController();
    const onUploadProgress = vi.fn();
    imageMocks.upload.mockImplementation(async (_path, file: File, options) => {
      options.onProgress(file.size / 2, file.size);
      controller.abort();
      throw new DOMException('Envio cancelado.', 'AbortError');
    });
    const images: ImageDraft[] = [{
      id: 'image-cancel',
      file: new File(['synthetic-image'], 'synthetic.png', { type: 'image/png' }),
      previewURL: 'blob:synthetic',
      fileName: 'synthetic.png',
      contentType: 'image/png',
      size: 15,
      rois: []
    }];

    await expect(createEvaluation('user-1', evaluationValues, images, {
      signal: controller.signal,
      onUploadProgress
    })).rejects.toMatchObject({ name: 'AbortError' });

    expect(onUploadProgress).toHaveBeenCalledWith(expect.objectContaining({ phase: 'uploading', percent: 50 }));
    expect(supabaseMocks.remove).toHaveBeenCalledWith([
      expect.stringMatching(/^user-1\/patient-1\//)
    ]);
    expect(supabaseMocks.insert).not.toHaveBeenCalled();
  });
  it('atualiza a avaliação no escopo do usuário sem replicar snapshot clínico', async () => {
    await updateEvaluation('user-1', evaluationValues, 'evaluation-9', [], {
      updatedBy: 'user-1',
      previousData: { id: 'evaluation-9', painLevel: 2 }
    });

    expect(supabaseMocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        patient_name: 'Paciente Teste',
        pain_level: 2
      })
    );
    expect(supabaseMocks.firstEq).toHaveBeenCalledWith('id', 'evaluation-9');
    expect(supabaseMocks.finalEq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(supabaseMocks.update.mock.calls[0][0]).not.toHaveProperty('previousData');
    expect(supabaseMocks.update.mock.calls[0][0]).not.toHaveProperty('auditLog');
  });
});
