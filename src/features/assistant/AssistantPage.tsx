import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  MessageSquarePlus,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2
} from 'lucide-react';

import { CLINICAL_DISCLAIMER } from '../../lib/constants';

type Message = {
  id: string;
  author: 'user' | 'heal';
  text: string;
  pending?: boolean;
};

type Thread = {
  id: string;
  title: string;
  updatedAt: string;
  messages: Message[];
};

const suggestions = [
  {
    title: 'Classificar tecido',
    text: 'Como classificar o tecido no protocolo TIMERS?'
  },
  {
    title: 'Sinais de infecção',
    text: 'Quais sinais indicam infecção local em ferida crônica?'
  },
  {
    title: 'Escolher cobertura',
    text: 'Quais critérios registrar sobre cobertura e exsudato moderado?'
  },
  {
    title: 'Padronizar o ROI',
    text: 'Como registrar o ROI manual de forma consistente?'
  }
];

const initialThreads: Thread[] = [
  {
    id: 't-1',
    title: 'Checklist de avaliação',
    updatedAt: 'Hoje',
    messages: [
      {
        id: 't1-m1',
        author: 'user',
        text: 'O que revisar antes de iniciar uma nova avaliação?'
      },
      {
        id: 't1-m2',
        author: 'heal',
        text: 'Revise identificação do paciente, data, localização da ferida, medidas, registro fotográfico, ROI e observações do protocolo TIMERS. Mantenha o texto objetivo e fiel ao atendimento realizado.'
      }
    ]
  },
  {
    id: 't-2',
    title: 'Relatório com contexto',
    updatedAt: 'Ontem',
    messages: [
      {
        id: 't2-m1',
        author: 'user',
        text: 'Como deixar o relatório mais claro para continuidade do cuidado?'
      },
      {
        id: 't2-m2',
        author: 'heal',
        text: 'Inclua as avaliações usadas, descreva mudanças observadas, mantenha datas e medidas consistentes e destaque que o relatório apoia documentação, sem substituir a decisão profissional.'
      }
    ]
  },
  {
    id: 't-3',
    title: 'Comparação entre avaliações',
    updatedAt: '3 dias',
    messages: [
      {
        id: 't3-m1',
        author: 'user',
        text: 'Como comparar duas avaliações com segurança?'
      },
      {
        id: 't3-m2',
        author: 'heal',
        text: 'Compare apenas registros do mesmo paciente, verifique se as datas estão corretas e confirme se as imagens e medidas foram salvas no atendimento correspondente.'
      }
    ]
  }
];

const simulatedAnswer =
  'Posso te ajudar a organizar o registro: confira paciente, data, localização, medidas, foto, ROI e campos TIMERS antes de salvar. Para relatórios e comparativos, use avaliações do mesmo paciente e mantenha observações objetivas. O Heal+ apoia documentação e continuidade; a avaliação e a conduta seguem sob responsabilidade do profissional.';

function createId(suffix: string) {
  return `${Date.now()}-${suffix}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AssistantPage() {
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [recording, setRecording] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const streamTimer = useRef<number | null>(null);

  const activeThread = threads.find(thread => thread.id === activeId) ?? null;
  const messages = activeThread?.messages ?? [];

  useEffect(() => {
    const isDesktop = window.matchMedia?.('(min-width: 1024px)').matches ?? true;
    setHistoryOpen(isDesktop);
  }, []);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    if (typeof container.scrollTo === 'function') {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      return;
    }
    container.scrollTop = container.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const field = textareaRef.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, 200)}px`;
  }, [draft]);

  useEffect(() => () => {
    if (streamTimer.current) window.clearInterval(streamTimer.current);
  }, []);

  const updateThread = (threadId: string, update: (thread: Thread) => Thread) => {
    setThreads(current => current.map(thread => (thread.id === threadId ? update(thread) : thread)));
  };

  const streamAnswer = (threadId: string, messageId: string) => {
    const words = simulatedAnswer.split(' ');
    let index = 0;
    setStreaming(true);

    streamTimer.current = window.setInterval(() => {
      index += 1;
      const partial = words.slice(0, index).join(' ');
      const done = index >= words.length;

      updateThread(threadId, thread => ({
        ...thread,
        messages: thread.messages.map(message =>
          message.id === messageId ? { ...message, text: partial, pending: !done } : message
        )
      }));

      if (done) {
        if (streamTimer.current) window.clearInterval(streamTimer.current);
        streamTimer.current = null;
        setStreaming(false);
      }
    }, 35);
  };

  const stopStreaming = () => {
    if (streamTimer.current) window.clearInterval(streamTimer.current);
    streamTimer.current = null;
    setStreaming(false);
    setThreads(current =>
      current.map(thread => ({
        ...thread,
        messages: thread.messages.map(message => ({ ...message, pending: false }))
      }))
    );
  };

  const closeHistoryOnMobile = () => {
    if (window.innerWidth < 1024) setHistoryOpen(false);
  };

  const send = (text: string) => {
    const value = text.trim();
    if (!value || streaming) return;

    const userMessage: Message = { id: createId('user'), author: 'user', text: value };
    const replyId = createId('heal');
    const reply: Message = { id: replyId, author: 'heal', text: '', pending: true };

    if (activeThread) {
      updateThread(activeThread.id, thread => ({
        ...thread,
        updatedAt: 'Agora',
        messages: [...thread.messages, userMessage, reply]
      }));
      streamAnswer(activeThread.id, replyId);
    } else {
      const thread: Thread = {
        id: createId('thread'),
        title: value.length > 42 ? `${value.slice(0, 42)}…` : value,
        updatedAt: 'Agora',
        messages: [userMessage, reply]
      };
      setThreads(current => [thread, ...current]);
      setActiveId(thread.id);
      streamAnswer(thread.id, replyId);
    }

    setDraft('');
  };

  const regenerate = () => {
    if (!activeThread || streaming) return;
    const lastUser = [...activeThread.messages].reverse().find(message => message.author === 'user');
    if (!lastUser) return;

    const replyId = createId('heal');
    updateThread(activeThread.id, thread => ({
      ...thread,
      messages: [
        ...thread.messages.filter((message, index) => {
          const isLastMessage = index === thread.messages.length - 1;
          return message.author === 'user' || !isLastMessage;
        }),
        { id: replyId, author: 'heal', text: '', pending: true }
      ]
    }));
    streamAnswer(activeThread.id, replyId);
  };

  const copy = async (message: Message) => {
    try {
      await navigator.clipboard?.writeText(message.text);
    } catch {
      const field = document.createElement('textarea');
      field.value = message.text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand('copy');
      } catch {
        // Clipboard access can be blocked by browser policy.
      }
      document.body.removeChild(field);
    }

    setCopiedId(message.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const removeThread = (threadId: string) => {
    setThreads(current => current.filter(thread => thread.id !== threadId));
    if (activeId === threadId) setActiveId(null);
  };

  const filteredThreads = threads.filter(thread =>
    thread.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="flex min-h-full min-w-0 flex-1 overflow-hidden bg-white text-heal-ink dark:bg-[#0c0c0e] dark:text-white lg:min-h-screen">
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-[300px] shrink-0 flex-col overflow-hidden border-r border-heal-line bg-white transition-transform duration-300 dark:border-zinc-800 dark:bg-zinc-950 lg:static lg:z-auto lg:max-w-none lg:bg-heal-canvas/35 lg:dark:bg-zinc-950/40 lg:transition-[width] ${
          historyOpen ? 'translate-x-0 lg:w-[264px]' : '-translate-x-full lg:w-0 lg:border-r-0'
        }`}
      >
        <div className="flex w-full flex-1 flex-col pt-[max(0px,env(safe-area-inset-top))] lg:w-[264px] lg:pt-0">
          <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                closeHistoryOnMobile();
              }}
              className="inline-flex flex-1 items-center gap-2 rounded-xl border border-heal-line bg-white px-3.5 py-2.5 text-sm font-bold transition-colors hover:border-heal-blue hover:text-heal-blue dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-heal-blue"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Nova conversa
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              aria-label="Fechar histórico"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-heal-muted transition-colors hover:bg-heal-surfaceHover hover:text-heal-ink dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              <PanelLeftClose className="h-[18px] w-[18px]" />
            </button>
          </div>

          <div className="relative px-4 pb-3">
            <Search className="pointer-events-none absolute left-7 top-1/2 h-4 w-4 -translate-y-1/2 text-heal-muted dark:text-zinc-500" />
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Buscar conversas"
              className="h-10 w-full rounded-xl border border-heal-line bg-white pl-10 pr-3 text-sm text-heal-ink placeholder:text-heal-muted transition-colors focus:border-heal-blue focus:outline-none focus:ring-2 focus:ring-heal-blue/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
            />
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
            <p className="px-2 pb-2 pt-1 text-[10px] font-black uppercase tracking-[0.14em] text-heal-muted dark:text-zinc-500">
              Recentes
            </p>
            {filteredThreads.map(thread => (
              <div
                key={thread.id}
                className={`group flex items-center gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                  thread.id === activeId
                    ? 'bg-white shadow-sm dark:bg-zinc-900'
                    : 'hover:bg-white/80 dark:hover:bg-zinc-900/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(thread.id);
                    closeHistoryOnMobile();
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-sm font-bold text-heal-ink dark:text-white">{thread.title}</span>
                  <span className="block text-xs font-medium text-heal-muted dark:text-zinc-500">{thread.updatedAt}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeThread(thread.id)}
                  aria-label={`Excluir conversa ${thread.title}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-heal-muted opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 dark:text-zinc-500 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                  <Trash2 className="h-[15px] w-[15px]" />
                </button>
              </div>
            ))}
            {filteredThreads.length === 0 && (
              <p className="px-2 py-6 text-center text-sm font-medium text-heal-muted dark:text-zinc-500">
                Nenhuma conversa encontrada.
              </p>
            )}
          </div>
        </div>
      </aside>

      {historyOpen && (
        <button
          type="button"
          aria-label="Fechar histórico"
          onClick={() => setHistoryOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex min-h-[56px] items-center gap-2.5 border-b border-heal-line bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-[#0c0c0e] sm:gap-3 lg:px-6 lg:py-3">
          {!historyOpen && (
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              aria-label="Abrir histórico"
              className="grid h-10 w-10 place-items-center rounded-xl text-heal-muted transition-colors hover:bg-heal-surfaceHover hover:text-heal-ink dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            </button>
          )}
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-heal-softBlue text-heal-blue dark:bg-heal-blue/10">
            <Sparkles className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-black text-heal-ink dark:text-white sm:text-base">
              {activeThread?.title ?? 'Assistente Heal+'}
            </h1>
            <p className="truncate text-xs font-medium text-heal-muted dark:text-zinc-500">
              Apoio clínico sobre as avaliações registradas
            </p>
          </div>
          <span className="hidden items-center gap-2 rounded-full border border-heal-line bg-white px-3 py-1.5 text-xs font-bold text-heal-muted dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-heal-success" />
            Modo seguro
          </span>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-start px-4 pb-[10.5rem] pt-9 text-center sm:px-5 lg:justify-center lg:pb-12 lg:pt-12">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-heal-softBlue text-heal-blue dark:bg-heal-blue/10 lg:h-16 lg:w-16">
                <Sparkles className="h-6 w-6 lg:h-7 lg:w-7" />
              </span>
              <h2 className="mt-5 text-base font-black tracking-tight text-heal-ink dark:text-white lg:mt-6 lg:text-2xl">
                Como posso ajudar hoje?
              </h2>
              <p className="mt-3 max-w-[300px] text-sm font-medium leading-6 text-heal-muted dark:text-zinc-400 lg:max-w-md">
                Pergunte sobre avaliações, protocolo TIMERS, coberturas ou evolução das feridas registradas.
              </p>
              <div className="mt-7 grid w-full gap-2.5 sm:grid-cols-2 lg:mt-8 lg:gap-3">
                {suggestions.map(suggestion => (
                  <button
                    key={suggestion.title}
                    type="button"
                    onClick={() => send(suggestion.text)}
                    className="rounded-2xl border border-heal-line bg-white px-4 py-3 text-left transition-colors hover:border-heal-blue hover:bg-heal-softBlue/45 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-heal-blue/10 lg:p-4"
                  >
                    <span className="block text-sm font-black text-heal-ink dark:text-white">{suggestion.title}</span>
                    <span className="mt-1 block text-xs font-medium leading-5 text-heal-muted dark:text-zinc-400">{suggestion.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-7 px-5 pb-44 pt-8 lg:px-8 lg:pb-8">
              {messages.map(message =>
                message.author === 'user' ? (
                  <div key={message.id} className="flex justify-end">
                    <p className="max-w-[85%] rounded-3xl rounded-br-lg bg-heal-blue px-5 py-3.5 text-sm font-semibold leading-6 text-slate-950 shadow-blue">
                      {message.text}
                    </p>
                  </div>
                ) : (
                  <div key={message.id} className="flex gap-3.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-heal-softBlue text-heal-blue dark:bg-heal-blue/10">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      {message.text ? (
                        <p className="text-sm font-medium leading-7 text-heal-ink dark:text-zinc-200">
                          {message.text}
                          {message.pending && (
                            <span className="ml-1 inline-block h-4 w-[2px] translate-y-[2px] animate-pulse bg-heal-blue" />
                          )}
                        </p>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 py-2">
                          {[0, 1, 2].map(dot => (
                            <span
                              key={dot}
                              className="h-2 w-2 animate-bounce rounded-full bg-heal-muted/50"
                              style={{ animationDelay: `${dot * 0.15}s` }}
                            />
                          ))}
                        </span>
                      )}

                      {!message.pending && message.text && (
                        <div className="mt-3 flex items-center gap-1 text-heal-muted dark:text-zinc-500">
                          <button
                            type="button"
                            onClick={() => void copy(message)}
                            aria-label="Copiar resposta"
                            className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-heal-surfaceHover hover:text-heal-ink dark:hover:bg-zinc-900 dark:hover:text-white"
                          >
                            {copiedId === message.id ? (
                              <Check className="h-4 w-4 text-heal-success" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={regenerate}
                            aria-label="Gerar novamente"
                            className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-heal-surfaceHover hover:text-heal-ink dark:hover:bg-zinc-900 dark:hover:text-white"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Resposta útil"
                            className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-heal-surfaceHover hover:text-heal-ink dark:hover:bg-zinc-900 dark:hover:text-white"
                          >
                            <ThumbsUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Resposta não útil"
                            className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-heal-surfaceHover hover:text-heal-ink dark:hover:bg-zinc-900 dark:hover:text-white"
                          >
                            <ThumbsDown className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 border-t border-heal-line bg-white px-3 pb-3 pt-3 dark:border-zinc-800 dark:bg-[#0c0c0e] sm:px-4 lg:static lg:border-t-0 lg:px-8 lg:pb-5 lg:pt-2">
          <form
            onSubmit={event => {
              event.preventDefault();
              send(draft);
            }}
            className="mx-auto max-w-3xl"
          >
            <div className="rounded-[1.75rem] border border-heal-line bg-white p-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition-colors focus-within:border-heal-blue dark:border-zinc-800 dark:bg-zinc-900">
              <textarea
                ref={textareaRef}
                rows={1}
                value={draft}
                onChange={event => setDraft(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    send(draft);
                  }
                }}
                placeholder="Escreva sua dúvida clínica..."
                className="max-h-[200px] w-full resize-none bg-transparent px-3.5 py-2.5 text-sm font-medium leading-6 text-heal-ink placeholder:text-heal-muted focus:outline-none dark:text-white dark:placeholder:text-zinc-500"
              />

              <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Anexar arquivo"
                    className="grid h-9 w-9 place-items-center rounded-xl text-heal-muted transition-colors hover:bg-heal-surfaceHover hover:text-heal-ink dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                  >
                    <Paperclip className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecording(current => !current)}
                    aria-label={recording ? 'Parar gravação de áudio' : 'Gravar áudio'}
                    aria-pressed={recording}
                    className={`inline-flex h-9 items-center gap-2 rounded-xl px-2.5 text-sm font-semibold transition-colors ${
                      recording
                        ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
                        : 'text-heal-muted hover:bg-heal-surfaceHover hover:text-heal-ink dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white'
                    }`}
                  >
                    <Mic className="h-[18px] w-[18px]" />
                    {recording && (
                      <span className="flex items-center gap-1">
                        {[0, 1, 2, 3].map(bar => (
                          <span
                            key={bar}
                            className="w-[3px] animate-pulse rounded-full bg-red-500"
                            style={{ height: `${8 + (bar % 3) * 5}px`, animationDelay: `${bar * 0.12}s` }}
                          />
                        ))}
                        <span className="ml-1 hidden sm:inline">Gravando</span>
                      </span>
                    )}
                  </button>
                </div>

                {streaming ? (
                  <button
                    type="button"
                    onClick={stopStreaming}
                    aria-label="Parar resposta"
                    className="grid h-10 w-10 place-items-center rounded-full bg-heal-canvas text-heal-ink transition-colors hover:bg-heal-surfaceHover dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    aria-label="Enviar mensagem"
                    className="grid h-10 w-10 place-items-center rounded-full bg-heal-blue text-slate-950 transition-colors hover:bg-heal-blueDark disabled:cursor-not-allowed disabled:bg-heal-canvas disabled:text-heal-muted dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
                  >
                    <ArrowUp className="h-[18px] w-[18px]" />
                  </button>
                )}
              </div>
            </div>

            <p className="mt-3 hidden text-center text-xs font-medium text-heal-muted dark:text-zinc-500 sm:block">
              {CLINICAL_DISCLAIMER}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
