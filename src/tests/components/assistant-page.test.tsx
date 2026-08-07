import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { AssistantPage } from '../../features/assistant/AssistantPage';
import { CLINICAL_DISCLAIMER } from '../../lib/constants';

describe('AssistantPage', () => {
  it('renderiza a experiência do Assistente Heal+ com sugestões seguras', () => {
    render(<AssistantPage />);

    expect(screen.getByRole('heading', { name: 'Assistente Heal+' })).toBeInTheDocument();
    expect(screen.getByText('Como posso ajudar hoje?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Classificar tecido/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sinais de infecção/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Escolher cobertura/i })).toBeInTheDocument();
    expect(screen.queryByText(/Sugira coberturas/i)).not.toBeInTheDocument();
    expect(screen.getByText(CLINICAL_DISCLAIMER)).toBeInTheDocument();
  });

  it('inicia uma conversa a partir do composer', async () => {
    const user = userEvent.setup();
    render(<AssistantPage />);

    await user.type(screen.getByPlaceholderText('Escreva sua dúvida clínica...'), 'Como revisar um relatório?');
    await user.click(screen.getByRole('button', { name: 'Enviar mensagem' }));

    expect(screen.getAllByText('Como revisar um relatório?').length).toBeGreaterThan(0);
    expect(await screen.findByText(/Posso te ajudar a organizar o registro/i)).toBeInTheDocument();
  });
});
