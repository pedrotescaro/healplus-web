import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SettingsPage } from '../../features/settings/SettingsPage';

const mocks = vi.hoisted(() => ({
  user: { uid: 'alice', email: 'alice@example.com', displayName: 'Alice Liddell' },
  profile: {
    displayName: 'Alice Liddell',
    email: 'alice@example.com',
    professionalArea: 'Enfermagem',
    clinicName: 'Clínica Horizonte',
    phone: '',
    role: 'professional' as const,
    settings: {
      theme: 'light' as const,
      notificationsEnabled: true,
      emailNotificationsEnabled: true,
      agendaRemindersEnabled: true,
      hideEmailPreview: false,
      showProfilePhoto: true
    }
  },
  setTheme: vi.fn()
}));

const profileServiceMocks = vi.hoisted(() => ({
  updateSettings: vi.fn().mockResolvedValue(undefined),
  updateProfileData: vi.fn().mockResolvedValue(undefined),
  uploadProfilePhoto: vi.fn().mockResolvedValue('https://example.test/avatar.png')
}));

const authServiceMocks = vi.hoisted(() => {
  class LogoutError extends Error {
    constructor(
      message: string,
      readonly localSessionClosed: boolean
    ) {
      super(message);
    }
  }

  return {
    logout: vi.fn().mockResolvedValue(undefined),
    LogoutError
  };
});

vi.mock('../../app/providers/AuthProvider', () => ({
  useAuth: () => ({ user: mocks.user, profile: mocks.profile, loading: false })
}));

vi.mock('../../app/providers/ThemeProvider', () => ({
  useTheme: () => ({ theme: 'light', setTheme: mocks.setTheme })
}));

vi.mock('../../features/profile/profileService', async importOriginal => {
  const actual = await importOriginal<typeof import('../../features/profile/profileService')>();
  return {
    ...actual,
    updateSettings: profileServiceMocks.updateSettings,
    updateProfileData: profileServiceMocks.updateProfileData,
    uploadProfilePhoto: profileServiceMocks.uploadProfilePhoto
  };
});

vi.mock('../../features/auth/authService', () => authServiceMocks);

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('atualiza preferências rápidas de forma otimista', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: /Preferências rápidas/i }));

    const notificationsRow = screen.getByText('Notificações gerais').closest('div');
    expect(notificationsRow).not.toBeNull();

    const toggle = within(notificationsRow as HTMLElement).getByRole('button', { name: 'LIGADO' });
    await user.click(toggle);

    expect(toggle).toHaveTextContent('DESLIGADO');
    expect(profileServiceMocks.updateSettings).toHaveBeenCalledWith('alice', {
      notificationsEnabled: false
    });
  });

  it('renderiza ações da conta no formato compacto', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: /Ações da conta/i }));

    expect(
      screen.getByText(/sessões abertas em todos os dispositivos vinculados/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Encerrar todas as sessões/i })).toBeInTheDocument();
    expect(screen.queryByText(/Sair da Conta \(Logout\)/i)).not.toBeInTheDocument();
  });
});
