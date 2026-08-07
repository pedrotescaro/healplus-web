import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Camera,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Image as ImageIcon,
  Globe2,
  LockKeyhole,
  Menu,
  Moon,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Sun,
  X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { useTheme } from '../../app/providers/ThemeProvider';
import DotField from '../../components/ui/DotField';
import { Marquee } from '../../components/ui/magic-surface';

type Language = 'pt' | 'en';

const content = {
  pt: {
    navPlatform: 'Plataforma',
    navFlow: 'Fluxo clínico',
    navSafety: 'Segurança',
    access: 'Acessar',
    signIn: 'Entrar',
    project: 'O projeto',
    technology: 'Tecnologia',
    heroBadge: 'Aplicação web independente para acompanhamento de feridas',
    heroLine1: 'Registre com clareza.',
    heroLine2: 'Acompanhe com contexto.',
    heroDescription: 'O HEAL+ reúne pacientes, avaliações clínicas estruturadas, imagens com ROI manual, agenda, histórico, comparação e relatórios em uma única aplicação para o profissional de saúde.',
    heroSecondary: 'Conhecer plataforma',
    stat1: 'Aplicação web independente',
    stat2: 'Imagens clínicas privadas',
    stat3: 'Marcação manual de regiões',
    stat4: 'Histórico longitudinal',
    primaryCta: 'Acessar área clínica',
    flowEyebrow: 'Um fluxo, todo o contexto',
    flowTitle: 'Da primeira avaliação ao relatório, sem perder a continuidade.',
    flowText:
      'Cada etapa preserva o vínculo entre paciente, avaliação e imagem para que o profissional registre e consulte a evolução em um só lugar.',
    platformEyebrow: 'Registro e acompanhamento',
    platformTitle: 'Informações organizadas para acompanhar cada paciente.',
    platformText:
      'Uma interface criada para leitura rápida, registro responsável e comparação longitudinal, mantendo a avaliação e a conduta sob responsabilidade profissional.',
    cardTimeline: 'Linha do tempo clara',
    cardTimelineText: 'Avaliações e imagens organizadas em sequência para facilitar a consulta do histórico.',
    cardImages: 'Evidência visual comparável',
    cardImagesText: 'Demarcação de região de interesse e imagens lado a lado para acompanhar mudanças ao longo do tempo.',
    cardReports: 'Documentação consistente',
    cardReportsText: 'Relatórios estruturados para revisão profissional e continuidade do acompanhamento.',
    safetyEyebrow: 'Privacidade e responsabilidade',
    safetyTitle: 'Dados protegidos e limites claros para o uso profissional.',
    safetyText:
      'O HEAL+ apoia o registro e a documentação do acompanhamento. Não realiza diagnóstico, prescrição ou decisão clínica: avaliação, interpretação e conduta permanecem sob responsabilidade profissional.',
    safetyItem1: 'Minimização de dados e acesso autenticado',
    safetyItem2: 'Histórico rastreável e isolamento por usuário',
    safetyItem3: 'Sem diagnóstico automatizado ou substituição da decisão profissional',
    references: 'Ver referências técnicas',
    faqEyebrow: 'FAQ',
    faqTitle: 'Perguntas frequentes.',
    faqDescription: 'Respostas rápidas sobre o HEAL+, seu funcionamento e os limites da aplicação.',
    faq1: 'O HEAL+ depende de outra plataforma?',
    faqA1: 'Não. O HEAL+ é um sistema web independente. Para operar, utiliza apenas sua própria aplicação e um projeto Supabase configurado pela equipe responsável.',
    faq2: 'Preciso de equipamento especial?',
    faqA2: 'Não. Em dispositivos compatíveis, o profissional pode selecionar uma imagem ou utilizar a câmera do celular ou tablet pelo navegador.',
    faq3: 'Os dados dos pacientes ficam seguros?',
    faqA3: 'Os registros exigem autenticação, são isolados por usuário no banco e as imagens clínicas ficam em armazenamento privado, acessadas por URLs temporárias. A operação real ainda exige configuração e validação de segurança do ambiente.',
    faq4: 'O HEAL+ realiza diagnóstico automatizado?',
    faqA4: 'Não. O sistema organiza registros, imagens, ROI, histórico e relatórios. Avaliação, interpretação e conduta pertencem ao profissional de saúde.',
    finalEyebrow: 'Pronto para começar?',
    finalTitle: 'Centralize o registro e acompanhe a evolução de cada ferida com mais contexto.',
    finalCta: 'Entrar no Heal+',
    footerText: 'Sistema web independente para registro, acompanhamento e documentação longitudinal de feridas.',
    copyright: 'Acompanhamento de feridas com organização, privacidade e continuidade.'
  },
  en: {
    navPlatform: 'Platform',
    navFlow: 'Clinical flow',
    navSafety: 'Safety',
    access: 'Access',
    signIn: 'Sign in',
    project: 'The project',
    technology: 'Technology',
    heroBadge: 'Independent web application for wound monitoring',
    heroLine1: 'Record with clarity.',
    heroLine2: 'Monitor with context.',
    heroDescription: 'HEAL+ brings patients, structured clinical assessments, images with manual ROI, scheduling, history, comparison and reports together in one application for healthcare professionals.',
    heroSecondary: 'Discover platform',
    stat1: 'Independent web application',
    stat2: 'Private clinical images',
    stat3: 'Manual region marking',
    stat4: 'Longitudinal history',
    primaryCta: 'Access clinical area',
    flowEyebrow: 'One flow, full context',
    flowTitle: 'From the first assessment to the report, without losing continuity.',
    flowText:
      'Each step preserves the link between patient, assessment and image so the professional can record and review progress in one place.',
    platformEyebrow: 'Recording and monitoring',
    platformTitle: 'Organized information for monitoring each patient.',
    platformText:
      'An interface designed for quick reading, responsible records and longitudinal comparison, while assessment and care decisions remain with the professional.',
    cardTimeline: 'A clear timeline',
    cardTimelineText: 'Assessments and images arranged in sequence to make history review easier.',
    cardImages: 'Comparable visual evidence',
    cardImagesText: 'Region-of-interest marking and side-by-side images to follow changes over time.',
    cardReports: 'Consistent documentation',
    cardReportsText: 'Structured reports for professional review and continuity of monitoring.',
    safetyEyebrow: 'Privacy and responsibility',
    safetyTitle: 'Protected data and clear boundaries for professional use.',
    safetyText:
      'HEAL+ supports wound monitoring records and documentation. It does not provide diagnoses, prescriptions or clinical decisions: assessment, interpretation and care decisions remain with healthcare professionals.',
    safetyItem1: 'Data minimization and authenticated access',
    safetyItem2: 'Traceable history and per-user isolation',
    safetyItem3: 'No automated diagnosis or replacement of professional decisions',
    references: 'View technical references',
    faqEyebrow: 'FAQ',
    faqTitle: 'Frequently asked questions.',
    faqDescription: 'Quick answers about HEAL+, how it works and the application boundaries.',
    faq1: 'Does HEAL+ depend on another platform?',
    faqA1: 'No. HEAL+ is an independent web system. It only requires its own application and a Supabase project configured by the responsible team.',
    faq2: 'Do I need special equipment?',
    faqA2: 'No. On compatible devices, professionals can select an image or use a phone or tablet camera through the browser.',
    faq3: 'Is patient data protected?',
    faqA3: 'Records require authentication and are isolated per user in the database. Clinical images use private storage and temporary URLs. Real-world operation still requires environment security configuration and validation.',
    faq4: 'Does HEAL+ provide automated diagnoses?',
    faqA4: 'No. The system organizes records, images, ROI, history and reports. Assessment, interpretation and care decisions belong to the healthcare professional.',
    finalEyebrow: 'Ready to begin?',
    finalTitle: 'Centralize records and monitor each wound over time with more context.',
    finalCta: 'Sign in to Heal+',
    footerText: 'Independent web system for wound registration, longitudinal monitoring and documentation.',
    copyright: 'Wound monitoring with organization, privacy and continuity.'
  }
} as const;

const flowIcons = [ClipboardCheck, Camera, ScanLine, FileText];

export default function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const [language, setLanguage] = useState<Language>('pt');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const t = content[language];

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 56);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  const flow = [
    { title: language === 'pt' ? 'Cadastrar' : 'Register', text: language === 'pt' ? 'Organize dados essenciais do paciente e o contexto inicial do acompanhamento.' : 'Organize essential patient data and the initial monitoring context.' },
    { title: language === 'pt' ? 'Avaliar' : 'Assess', text: language === 'pt' ? 'Registre sinais, medidas e observações em campos clínicos estruturados.' : 'Record signs, measurements and notes in structured clinical fields.' },
    { title: language === 'pt' ? 'Comparar' : 'Compare', text: language === 'pt' ? 'Use imagens e ROI para revisar mudanças entre diferentes momentos.' : 'Use images and ROI to review changes between different moments.' },
    { title: language === 'pt' ? 'Documentar' : 'Document', text: language === 'pt' ? 'Consolide a evolução em relatórios preparados para revisão profissional.' : 'Consolidate progress in reports prepared for professional review.' }
  ];

  const marqueeItems = [
    language === 'pt' ? 'Cadastro estruturado' : 'Structured registration',
    language === 'pt' ? 'Avaliação TIMERS' : 'TIMERS assessment',
    language === 'pt' ? 'Registro fotográfico' : 'Photographic record',
    language === 'pt' ? 'Demarcação de ROI' : 'ROI marking',
    language === 'pt' ? 'Comparação longitudinal' : 'Longitudinal comparison',
    language === 'pt' ? 'Relatórios clínicos' : 'Clinical reports'
  ].map(item => (
    <span key={item} className="flex items-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-300">
      <Check className="h-4 w-4 text-heal-teal" aria-hidden="true" />
      {item}
    </span>
  ));

  const navItems = [
    { href: '#plataforma', label: t.navPlatform },
    { href: '#fluxo', label: t.navFlow },
    { href: '#seguranca', label: t.navSafety }
  ];

  const closeMenu = () => setMobileMenuOpen(false);
  const handleScroll = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    closeMenu();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const heroStats = [
    { value: 'WEB', label: t.stat1 },
    { value: 'RLS', label: t.stat2 },
    { value: 'ROI', label: t.stat3 },
    { value: 'HIST', label: t.stat4 }
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-950 transition-colors dark:bg-[#111111] dark:text-white">
      <nav
        aria-label="Navegação principal"
        className={`fixed inset-x-0 z-50 mx-auto border transition-[top,width,max-width,background-color,border-color,border-radius,box-shadow,backdrop-filter] duration-500 ease-out ${
          isScrolled
            ? theme === 'dark'
              ? 'top-4 w-[calc(100%_-_3rem)] max-w-6xl rounded-[18px] border-white/10 bg-[#111111]/90 text-white shadow-2xl backdrop-blur-2xl'
              : 'top-4 w-[calc(100%_-_3rem)] max-w-6xl rounded-[18px] border-slate-200 bg-white/90 text-slate-900 shadow-2xl backdrop-blur-2xl'
            : theme === 'dark'
              ? 'top-3 w-[calc(100%_-_1.5rem)] max-w-[1536px] rounded-none border-transparent bg-transparent text-white shadow-none backdrop-blur-none'
              : 'top-3 w-[calc(100%_-_1.5rem)] max-w-[1536px] rounded-none border-transparent bg-transparent text-slate-900 shadow-none backdrop-blur-none'
        }`}
      >
        <div className={`flex w-full items-center justify-between transition-[padding] duration-500 ease-out ${isScrolled ? 'px-4 py-3 sm:px-6' : 'px-4 py-5 sm:px-10'}`}>
          <Link to="/" className="group flex items-center gap-3" aria-label="Heal+ — início">
            <img src="/images/Logo_final_modobranco.png" alt="Heal+" className="h-8 w-auto shrink-0 object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-9" />
          </Link>

          <div className="hidden items-center gap-5 lg:flex xl:gap-7">
            {navItems.map(item => (
              <a key={item.href} href={item.href} onClick={event => handleScroll(event, item.href.slice(1))} className={`whitespace-nowrap text-sm font-semibold transition-colors ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-heal-blue'}`}>
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => setLanguage(current => (current === 'pt' ? 'en' : 'pt'))} className={`hidden items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all xl:flex ${theme === 'dark' ? 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10' : 'border-slate-200 bg-slate-100/90 text-slate-700 hover:bg-slate-200'}`} aria-label={language === 'pt' ? 'Mudar idioma para inglês' : 'Change language to Portuguese'}>
              <Globe2 className="h-[14px] w-[14px]" />
              {language.toUpperCase()}
            </button>
            <button type="button" onClick={toggleTheme} className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-all ${theme === 'dark' ? 'text-slate-300 hover:bg-white/10 hover:text-heal-blue' : 'text-slate-700 hover:bg-slate-100 hover:text-heal-blue'}`} aria-label="Alternar Tema">
              {theme === 'dark' ? <Sun size={18} className="text-heal-blue" /> : <Moon size={18} />}
            </button>
            <Link to="/login" className={`hidden rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors lg:inline-flex ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-heal-blue'}`}>
              {t.signIn}
            </Link>
            <Link to="/login" className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold shadow-blue transition-all hover:scale-[1.03] active:scale-95 sm:px-5 sm:py-2.5 sm:text-sm ${theme === 'dark' ? 'bg-white text-slate-950 shadow-white/10 hover:bg-slate-100' : 'bg-heal-blue text-slate-950 hover:bg-heal-blueDark'}`} aria-label={t.primaryCta}>
              <span>{t.access}</span><ArrowUpRight size={15} strokeWidth={2.5} />
            </Link>
            <button type="button" onClick={() => setMobileMenuOpen(open => !open)} className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors lg:hidden ${theme === 'dark' ? 'border-white/10 bg-white/[0.04] text-white hover:border-heal-blue/50' : 'border-slate-200 bg-slate-100 text-slate-800 hover:border-slate-300'}`} aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileMenuOpen}>
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <div className={`landing-mobile-menu absolute left-0 top-full mt-2 w-full rounded-2xl border p-4 shadow-xl backdrop-blur-2xl lg:hidden ${theme === 'dark' ? 'border-white/10 bg-[#111111]/95 text-slate-200' : 'border-slate-200 bg-white/95 text-slate-800'}`}>
            <div className="grid gap-2">
              {navItems.map((item, index) => (
                <a key={item.href} href={item.href} onClick={event => handleScroll(event, item.href.slice(1))} className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-colors ${theme === 'dark' ? 'hover:bg-heal-blue/10 hover:text-heal-blue' : 'hover:bg-slate-100 hover:text-heal-blue'}`} style={{ animationDelay: `${index * 45}ms` }}>
                  {item.label}<ArrowUpRight size={17} />
                </a>
              ))}
              <div className={`mt-2 grid gap-2 border-t pt-3 ${theme === 'dark' ? 'border-white/10' : 'border-slate-200'}`}>
                <button type="button" onClick={() => setLanguage(current => (current === 'pt' ? 'en' : 'pt'))} className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-colors ${theme === 'dark' ? 'hover:bg-white/10 hover:text-white' : 'hover:bg-slate-100 hover:text-heal-blue'}`} style={{ animationDelay: `${navItems.length * 45}ms` }} aria-label={language === 'pt' ? 'Mudar idioma para inglÃªs' : 'Change language to Portuguese'}>
                  <span className="inline-flex items-center gap-2"><Globe2 className="h-4 w-4" />{language.toUpperCase()}</span>
                  <ArrowUpRight size={17} />
                </button>
                <Link to="/login" onClick={closeMenu} className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-colors ${theme === 'dark' ? 'hover:bg-white/10 hover:text-white' : 'hover:bg-slate-100 hover:text-heal-blue'}`} style={{ animationDelay: `${(navItems.length + 1) * 45}ms` }}>
                  {t.signIn}<ArrowUpRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </nav>

      <main className="pt-0">
        <section id="projeto" className="relative isolate flex min-h-[95vh] items-center justify-center overflow-hidden border-b border-slate-200 bg-white text-slate-900 transition-colors dark:border-white/10 dark:bg-[#111111] dark:text-white">
          <div className="pointer-events-auto absolute inset-0 z-0 opacity-75">
            <DotField dotRadius={1.5} dotSpacing={14} bulgeStrength={67} glowRadius={0} sparkle={false} waveAmplitude={0} gradientFrom={theme === 'dark' ? '#09b2ff' : '#0284c7'} gradientTo={theme === 'dark' ? 'rgba(9, 178, 255, 0.18)' : 'rgba(2, 132, 199, 0.08)'} glowColor="transparent" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 py-32 text-center md:py-40">
            <div className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md ${theme === 'dark' ? 'border-white/10 bg-white/[0.06] text-slate-200' : 'border-slate-200/90 bg-white/90 text-slate-700 shadow-slate-200/60'}`}>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${theme === 'dark' ? 'bg-white text-slate-950' : 'bg-heal-blue text-slate-950'}`}>NEW</span>
              <span className={theme === 'dark' ? 'text-slate-300' : 'font-medium text-slate-700'}>{t.heroBadge}</span>
            </div>

            <h1 className="mt-8 max-w-4xl font-headline text-4xl font-black leading-[1.08] tracking-[-0.04em] md:text-6xl lg:text-[4.5rem]">
              <span className={theme === 'dark' ? 'text-white' : 'text-heal-blue'}>{t.heroLine1}</span>
              <span className={`block bg-gradient-to-r bg-clip-text text-transparent ${theme === 'dark' ? 'from-white via-[#9ee2ff] to-heal-blue' : 'from-heal-blue via-[#29abe2] to-[#6cd6ff]'}`}>{t.heroLine2}</span>
            </h1>

            <p className={`mt-6 max-w-2xl text-base font-normal leading-8 md:text-lg ${theme === 'dark' ? 'text-slate-300' : 'font-medium text-slate-600'}`}>{t.heroDescription}</p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link to="/login" className={`inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-base font-black shadow-blue transition-all duration-300 hover:scale-[1.02] active:scale-95 ${theme === 'dark' ? 'bg-white text-slate-950 shadow-white/10 hover:bg-slate-100' : 'bg-heal-blue text-slate-950 hover:bg-heal-blueDark'}`}>
                {t.primaryCta}<ArrowRight size={20} strokeWidth={3} />
              </Link>
              <a href="#plataforma" onClick={event => handleScroll(event, 'plataforma')} className={`inline-flex items-center justify-center gap-2.5 rounded-full border px-8 py-3.5 text-base font-black backdrop-blur-md transition-all duration-300 active:scale-95 ${theme === 'dark' ? 'border-white/15 bg-white/[0.06] text-white hover:bg-white/10' : 'border-slate-300 bg-white/90 text-slate-800 shadow-sm hover:bg-slate-100'}`}>
                {t.heroSecondary}<ArrowUpRight size={19} strokeWidth={3} />
              </a>
            </div>

            <div className="mt-14 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {heroStats.map(item => (
                <div key={item.label} className={`flex min-h-[96px] flex-col items-center justify-center rounded-[18px] border px-4 py-3.5 text-center shadow-lg backdrop-blur-md ${theme === 'dark' ? 'border-white/10 bg-[#0d1117]/70 text-slate-300' : 'border-slate-200/80 bg-white/85 text-slate-700 shadow-sm'}`}>
                  <p className="font-headline text-xl font-black text-heal-blue">{item.value}</p>
                  <p className={`mt-1.5 text-[11px] font-extrabold uppercase leading-4 tracking-wider ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="Recursos da plataforma" className="border-b border-slate-200 bg-white py-4 dark:border-white/10 dark:bg-[#111111]">
          <Marquee items={marqueeItems} />
        </section>

        <section id="fluxo" className="bg-white py-24 dark:bg-[#111111] md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-heal-blue">{t.flowEyebrow}</p>
                <h2 className="mt-4 font-headline text-4xl font-extrabold leading-tight tracking-[-0.04em] text-slate-950 dark:text-white md:text-5xl">{t.flowTitle}</h2>
              </div>
              <p className="max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300 lg:justify-self-end">{t.flowText}</p>
            </div>

            <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {flow.map((item, index) => {
                const Icon = flowIcons[index];
                return (
                  <article key={item.title} className="magic-hover-card group rounded-[1.75rem] border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.035]">
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-heal-blue/12 text-heal-blue transition-colors group-hover:bg-heal-blue group-hover:text-slate-950 dark:text-heal-blue">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-extrabold tracking-[0.18em] text-slate-400">0{index + 1}</span>
                    </div>
                    <h3 className="mt-7 text-xl font-extrabold text-slate-950 dark:text-white">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">{item.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="plataforma" className="border-y border-slate-200 bg-white py-24 dark:border-white/10 dark:bg-[#111111] md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-heal-blue">{t.platformEyebrow}</p>
              <h2 className="mt-4 font-headline text-4xl font-extrabold leading-tight tracking-[-0.04em] text-slate-950 dark:text-white md:text-5xl">{t.platformTitle}</h2>
              <p className="mt-6 text-base leading-8 text-slate-600 dark:text-slate-300">{t.platformText}</p>
            </div>

            <div className="mt-14 grid gap-5 lg:grid-cols-2">
              <article className="magic-hover-card relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-white/[0.035] lg:row-span-2">
                <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-heal-blue/10 blur-3xl" />
                <div className="relative">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-heal-blue/15 text-heal-blue"><BarChart3 className="h-6 w-6" /></span>
                  <h3 className="mt-7 text-2xl font-extrabold text-slate-950 dark:text-white">{t.cardTimeline}</h3>
                  <p className="mt-3 max-w-lg text-sm leading-7 text-slate-600 dark:text-slate-400">{t.cardTimelineText}</p>
                  <div className="mt-10 space-y-4 border-l-2 border-heal-blue/20 pl-6">
                    {[language === 'pt' ? 'Registro inicial' : 'Initial record', language === 'pt' ? 'Reavaliação' : 'Reassessment', language === 'pt' ? 'Comparativo' : 'Comparison'].map((label, index) => (
                      <div key={label} className="relative rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                        <span className="absolute -left-[2.05rem] top-5 h-3 w-3 rounded-full border-2 border-white bg-heal-blue dark:border-[#0a101a]" />
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{label}</p>
                        <div className={`mt-2 h-1.5 rounded-full ${index === 0 ? 'w-1/3 bg-heal-blue/30' : index === 1 ? 'w-2/3 bg-heal-blue/50' : 'w-full bg-heal-blue/80'}`} />
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              <article className="magic-hover-card rounded-[2rem] border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-white/[0.035]">
                <div className="flex items-start gap-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"><ImageIcon className="h-6 w-6" /></span>
                  <div><h3 className="text-xl font-extrabold text-slate-950 dark:text-white">{t.cardImages}</h3><p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">{t.cardImagesText}</p></div>
                </div>
              </article>

              <article className="magic-hover-card rounded-[2rem] border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-white/[0.035]">
                <div className="flex items-start gap-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300"><FileText className="h-6 w-6" /></span>
                  <div><h3 className="text-xl font-extrabold text-slate-950 dark:text-white">{t.cardReports}</h3><p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">{t.cardReportsText}</p></div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="seguranca" className="relative overflow-hidden bg-white py-24 text-slate-950 dark:bg-[#111111] dark:text-white md:py-32">
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-heal-blue">{t.safetyEyebrow}</p>
              <h2 className="mt-4 font-headline text-4xl font-extrabold leading-tight tracking-[-0.04em] md:text-5xl">{t.safetyTitle}</h2>
              <p className="mt-6 text-base leading-8 text-slate-600 dark:text-slate-300">{t.safetyText}</p>
              <Link to="/referencias" className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-heal-blue hover:text-white">
                {t.references}<ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="magic-card relative rounded-[2rem] border border-slate-200 bg-slate-50 p-7 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055] sm:p-9">
              <div className="relative space-y-4">
                {[t.safetyItem1, t.safetyItem2, t.safetyItem3].map((item, index) => (
                  <div key={item} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-black/20">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-heal-blue/15 text-heal-blue">{index === 0 ? <LockKeyhole className="h-5 w-5" /> : index === 1 ? <ShieldCheck className="h-5 w-5" /> : <Stethoscope className="h-5 w-5" />}</span>
                    <p className="self-center text-sm font-bold leading-6 text-slate-800 dark:text-slate-200">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="border-t border-slate-100 bg-white py-[4.5rem] text-slate-800 dark:border-white/10 dark:bg-[#111111] dark:text-white">
          <div className="mx-auto max-w-5xl px-5 md:px-8">
            <div className="text-center">
              <div className="mx-auto inline-flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.28em] text-heal-blue">
                <span className="h-px w-10 bg-heal-blue/30" />
                <span>{t.faqEyebrow}</span>
                <span className="h-px w-10 bg-heal-blue/30" />
              </div>
              <h2 className="mt-6 font-headline text-4xl font-black leading-tight tracking-[-0.04em] text-heal-blue dark:text-white md:text-6xl">{t.faqTitle}</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-7 text-slate-500 dark:text-slate-400 md:text-lg">{t.faqDescription}</p>
            </div>

            <div className="mx-auto mt-10 grid max-w-4xl gap-3.5">
              {[[t.faq1, t.faqA1], [t.faq2, t.faqA2], [t.faq3, t.faqA3], [t.faq4, t.faqA4]].map(([question, answer], index) => {
                const isOpen = openFaq === index;
                return (
                  <article key={question} className={`rounded-[1.25rem] border px-6 py-5 shadow-sm transition-all duration-300 hover:border-heal-blue/30 hover:shadow-soft md:px-8 ${isOpen ? 'border-l-4 border-heal-blue/30 border-l-heal-blue bg-gradient-to-r from-heal-blue/[0.03] to-transparent dark:from-heal-blue/[0.06]' : theme === 'dark' ? 'border-slate-800 bg-[#181818]' : 'border-slate-200 bg-white'}`}>
                    <button type="button" onClick={() => setOpenFaq(isOpen ? null : index)} aria-expanded={isOpen} aria-controls={`faq-answer-${index}`} className="flex w-full items-center justify-between gap-6 text-left text-base font-bold text-slate-800 dark:text-white md:text-lg">
                      <span>{question}</span>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-heal-blue transition-transform duration-300 ${theme === 'dark' ? 'border-slate-700 bg-[#1E1E20]' : 'border-slate-200 bg-slate-50'} ${isOpen ? 'rotate-180' : ''}`}>
                        <ChevronDown size={16} strokeWidth={2.5} />
                      </span>
                    </button>
                    <div id={`faq-answer-${index}`} className={`grid transition-all duration-300 ease-out ${isOpen ? 'mt-4 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden"><p className="text-sm font-light leading-7 text-slate-500 dark:text-slate-400">{answer}</p></div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-20 dark:bg-[#111111] md:px-8">
          <div className="landing-cta-panel relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] px-7 py-14 text-center text-white shadow-[0_28px_90px_rgba(2,132,199,0.22)] sm:px-12 md:py-20">
            <div aria-hidden="true" className="landing-cta-orb absolute -right-20 -top-20 h-72 w-72 rounded-full blur-3xl" />
            <div className="relative mx-auto max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-100">{t.finalEyebrow}</p>
              <h2 className="mt-5 font-headline text-4xl font-extrabold leading-tight tracking-[-0.04em] md:text-5xl">{t.finalTitle}</h2>
              <Link to="/login" className="mt-9 inline-flex h-14 items-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold text-heal-blue transition-transform hover:-translate-y-1 hover:text-heal-blueDark">
                {t.finalCta}<ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white text-slate-700 transition-colors dark:border-white/10 dark:bg-[#111111] dark:text-slate-400">
        <div className="relative z-10 mx-auto max-w-7xl px-5 py-12 md:px-8">
          <div className="grid gap-10 border-b border-slate-200 pb-12 dark:border-slate-800 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <img src="/images/Logo_final_modobranco.png" alt="Heal+" className="h-9 w-auto object-contain" />
              <p className="mt-4 max-w-md text-xs font-medium leading-6 text-slate-600 dark:text-zinc-400">{t.footerText}</p>
            </div>

            <div className="grid gap-8 sm:grid-cols-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-heal-blue">{t.navPlatform}</p>
                <div className="mt-4 space-y-3">
                  <a href="#projeto" onClick={event => handleScroll(event, 'projeto')} className="block text-sm font-medium text-slate-600 transition-colors hover:text-heal-blue dark:text-zinc-400">{t.project}</a>
                  <a href="#plataforma" onClick={event => handleScroll(event, 'plataforma')} className="block text-sm font-medium text-slate-600 transition-colors hover:text-heal-blue dark:text-zinc-400">{t.navPlatform}</a>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-heal-blue">{t.technology}</p>
                <div className="mt-4 space-y-3">
                  <a href="#seguranca" onClick={event => handleScroll(event, 'seguranca')} className="block text-sm font-medium text-slate-600 transition-colors hover:text-heal-blue dark:text-zinc-400">{t.navSafety}</a>
                  <Link to="/referencias" className="block text-sm font-medium text-slate-600 transition-colors hover:text-heal-blue dark:text-zinc-400">{t.references}</Link>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-heal-blue">{t.access}</p>
                <div className="mt-4 space-y-3">
                  <Link to="/login" className="block text-sm font-medium text-slate-600 transition-colors hover:text-heal-blue dark:text-zinc-400">{t.primaryCta}</Link>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 pt-8 text-xs font-semibold text-slate-500 dark:text-zinc-500 md:flex-row md:items-center">
            <p>© {new Date().getFullYear()} HEAL+. {t.copyright}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <a href="#projeto" onClick={event => handleScroll(event, 'projeto')} className="hover:text-heal-blue hover:underline">{t.project}</a>
              <a href="#plataforma" onClick={event => handleScroll(event, 'plataforma')} className="hover:text-heal-blue hover:underline">{t.navPlatform}</a>
              <Link to="/login" className="hover:text-heal-blue hover:underline">{t.primaryCta}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
