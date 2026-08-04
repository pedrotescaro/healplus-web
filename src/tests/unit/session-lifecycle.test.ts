import { beforeEach, describe, expect, it } from 'vitest';

import {
  CLINICAL_DRAFT_STORAGE_PREFIX,
  clearSensitiveSessionState,
  isolateSensitiveSessionState
} from '../../features/auth/sessionLifecycle';

describe('ciclo de dados sensíveis da sessão', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('remove rascunhos clínicos da conta no logout e preserva preferências', () => {
    sessionStorage.setItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-a`, 'rascunho-clinico');
    localStorage.setItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-a`, 'copia-legada');
    sessionStorage.setItem('preferencia-nao-sensivel', 'preservada');

    clearSensitiveSessionState('user-a');

    expect(sessionStorage.getItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-a`)).toBeNull();
    expect(localStorage.getItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-a`)).toBeNull();
    expect(sessionStorage.getItem('preferencia-nao-sensivel')).toBe('preservada');
  });

  it('isola a conta restaurada e elimina rascunhos pertencentes a outro usuário', () => {
    sessionStorage.setItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-a`, 'rascunho-a');
    sessionStorage.setItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-b`, 'rascunho-b');

    isolateSensitiveSessionState('user-b');

    expect(sessionStorage.getItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-a`)).toBeNull();
    expect(sessionStorage.getItem(`${CLINICAL_DRAFT_STORAGE_PREFIX}user-b`)).toBe('rascunho-b');
  });
});