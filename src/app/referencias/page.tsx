import { ArrowLeft, BookOpen, Database, ExternalLink, FileText, LockKeyhole, TestTube2 } from 'lucide-react';
import { Link } from 'react-router';

import { useTheme } from '../providers/ThemeProvider';

const technology = [
  {
    icon: FileText,
    title: 'React, TypeScript e Vite',
    description: 'Interface web responsiva, componentizada e tipada para o fluxo clínico do HEAL+.'
  },
  {
    icon: Database,
    title: 'Supabase',
    description: 'Autenticação, banco PostgreSQL, atualização em tempo real e armazenamento dos arquivos do sistema.'
  },
  {
    icon: LockKeyhole,
    title: 'Privacidade por usuário',
    description: 'Políticas de acesso isolam pacientes, avaliações, compromissos e imagens por profissional autenticado.'
  },
  {
    icon: TestTube2,
    title: 'Validação automatizada',
    description: 'Vitest, React Testing Library e Playwright apoiam a verificação dos fluxos críticos.'
  }
];

const references = [
  {
    title: 'Avaliação de feridas',
    text: 'ALVES, D. F. S. et al. Translation and adaptation of the Bates-Jensen Wound Assessment Tool for the Brazilian culture. Texto & Contexto - Enfermagem, v. 24, n. 3, p. 826-833, 2015.'
  },
  {
    title: 'Registro e acompanhamento',
    text: 'MEDEIROS, R. M. et al. Contribuição de um software para o registro, monitoramento e avaliação de feridas. Global Academic Nursing Journal, v. 2, n. 3, e146, 2021.'
  },
  {
    title: 'Proteção de dados',
    text: 'BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais.',
    href: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm'
  },
  {
    title: 'Engenharia de requisitos',
    text: 'FERNANDES, J. M.; MACHADO, R. J. Requisitos em projetos de software e de sistemas. São Paulo: Novatec, 2017.'
  },
  {
    title: 'Engenharia de software',
    text: 'PRESSMAN, R. S.; MAXIM, B. R. Engenharia de software: uma abordagem profissional. 8. ed. Porto Alegre: McGraw-Hill, 2016.'
  },
  {
    title: 'Modelagem UML',
    text: 'GUEDES, G. T. A. UML 2: uma abordagem prática. 3. ed. São Paulo: Novatec, 2018.'
  }
];

export default function ReferenciasPage() {
  const { theme } = useTheme();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950 transition-colors dark:bg-[#111111] dark:text-white">
      <header className="border-b border-slate-200 bg-white dark:border-white/10 dark:bg-[#111111]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-black text-slate-700 hover:text-heal-blue dark:text-slate-300 dark:hover:text-heal-blue">
            <ArrowLeft className="h-4 w-4" /> Voltar ao início
          </Link>
          <img
            src={theme === 'dark' ? '/images/Logo_final_modobranco.png' : '/images/logo_final.png'}
            alt="HEAL+"
            className="h-9 w-auto object-contain"
          />
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white px-5 py-20 text-center dark:border-white/10 dark:bg-[#111111] md:px-8">
        <div className="mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-cyan-800 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300">
            <BookOpen className="h-4 w-4" /> Base técnica e acadêmica
          </span>
          <h1 className="mt-6 font-headline text-4xl font-black tracking-[-0.04em] md:text-6xl">Referências do HEAL+</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
            Tecnologias e fontes utilizadas para documentar o sistema independente de registro e acompanhamento de feridas.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-5 py-16 md:px-8">
        <section>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-heal-blue dark:text-heal-blue">Implementação atual</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight">Tecnologias do sistema</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {technology.map(item => (
              <article key={item.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.035]">
                <item.icon className="h-6 w-6 text-heal-blue dark:text-heal-blue" />
                <h3 className="mt-5 text-lg font-black">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-heal-blue dark:text-heal-blue">Documentação</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight">Fontes selecionadas</h2>
          <div className="mt-8 space-y-4">
            {references.map(reference => (
              <article key={reference.title} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.035]">
                <h3 className="text-sm font-black text-cyan-800 dark:text-cyan-300">{reference.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">{reference.text}</p>
                {reference.href ? (
                  <a href={reference.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-black text-heal-blue hover:underline dark:text-heal-blue">
                    Consultar fonte <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
