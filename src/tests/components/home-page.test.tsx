import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import HomePage from '../../features/home/HomePage';

vi.mock('../../app/providers/ThemeProvider', () => ({
  useTheme: () => ({ theme: 'dark', toggleTheme: vi.fn() })
}));

describe('landing page', () => {
  it('transforma o header em uma barra compacta após a rolagem', () => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    render(<HomePage />, { wrapper: MemoryRouter });
    const navigation = screen.getByRole('navigation', { name: /navegação principal/i });

    expect(navigation).toHaveClass('max-w-[1536px]');

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 100 });
    fireEvent.scroll(window);

    expect(navigation).toHaveClass('max-w-6xl', 'rounded-[18px]');
  });

  it('mantém fundos uniformes nos modos claro e escuro', () => {
    const { container } = render(<HomePage />, { wrapper: MemoryRouter });
    const sections = container.querySelectorAll('main > section');

    expect(sections.length).toBeGreaterThan(0);
    sections.forEach(section => {
      expect(section).toHaveClass('bg-white');
      expect(section).toHaveClass('dark:bg-[#111111]');
    });
  });

  it('apresenta a proposta independente e o acesso principal', () => {
    const { container } = render(<HomePage />, { wrapper: MemoryRouter });

    expect(screen.getByRole('heading', { name: /registre com clareza.*acompanhe com contexto/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /acessar área clínica/i })[0]).toHaveAttribute('href', '/login');
    expect(screen.getAllByText(/aplicação web independente/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/sem diagnóstico automatizado ou substituição da decisão profissional/i)).toBeInTheDocument();
    expect(container.querySelector('#sobre')).not.toBeInTheDocument();
    expect(screen.queryByText(/apoio institucional/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/pesquisa aplicada conectada ao ecossistema/i)).not.toBeInTheDocument();
  });

  it('permite alternar o conteúdo para inglês', async () => {
    const user = userEvent.setup();
    render(<HomePage />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole('button', { name: /mudar idioma para inglês/i }));

    expect(screen.getByRole('heading', { name: /record with clarity.*monitor with context/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /change language to portuguese/i })).toBeInTheDocument();
  });
});
