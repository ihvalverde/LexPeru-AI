import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  Clock3,
  FileSearch,
  FileText,
  Gavel,
  Landmark,
  LockKeyhole,
  Scale,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { Badge, Button, Logo } from '../components/ui';
import ThemeToggle from '../components/ThemeToggle';

const FEATURES = [
  {
    icon: BrainCircuit,
    title: 'Análisis con IA jurídica',
    description: 'Gemini interpreta tu relato, extrae entidades y detecta el área legal con un motor de respaldo local.',
    tone: 'from-brand-500 to-indigo-600',
  },
  {
    icon: BookOpen,
    title: 'Base legal peruana',
    description: 'Artículos del Código Civil, Penal, Constitución y normas laborales vinculados a tu caso.',
    tone: 'from-emerald-500 to-teal-600',
  },
  {
    icon: Workflow,
    title: 'Ruta procesal interactiva',
    description: 'Pasos, plazos, autoridades y vías procesales reales del sistema de justicia peruano.',
    tone: 'from-amber-500 to-orange-600',
  },
  {
    icon: FileText,
    title: 'Documentos en PDF',
    description: 'Cartas notariales, demandas, denuncias y solicitudes listas para revisar y descargar.',
    tone: 'from-rose-500 to-pink-600',
  },
  {
    icon: LockKeyhole,
    title: 'Sesiones seguras',
    description: 'JWT con access y refresh tokens en cookies httpOnly, cifrado de contraseñas y control de acceso.',
    tone: 'from-sky-500 to-blue-600',
  },
  {
    icon: Smartphone,
    title: 'PWA instalable',
    description: 'Instala LexPeru AI en tu celular con soporte offline para consultar tu ruta procesal.',
    tone: 'from-violet-500 to-purple-600',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Narra tu caso',
    description: 'Describe lo que ocurrio en lenguaje natural. Sin formularios complejos ni términos legales.',
    icon: FileSearch,
  },
  {
    number: '02',
    title: 'Recibe el análisis',
    description: 'La IA identifica el área, las normas aplicables y los riesgos de tu situación.',
    icon: BrainCircuit,
  },
  {
    number: '03',
    title: 'Actua con una ruta clara',
    description: 'Sigue la línea de tiempo procesal, marca avances y genera tus documentos.',
    icon: Workflow,
  },
];

const LIBRARY = [
  { icon: Scale, name: 'Código Civil', detail: 'Contratos, daños, familia', color: 'text-blue-500' },
  { icon: Gavel, name: 'Código Penal', detail: 'Patrimonio, lesiones, estafa', color: 'text-rose-500' },
  { icon: Landmark, name: 'Constitución', detail: 'Amparo y derechos fundamentales', color: 'text-emerald-500' },
  { icon: Briefcase, name: 'Normas laborales', detail: 'Despido, CTS, beneficios', color: 'text-violet-500' },
];

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="grid-pattern absolute inset-0 opacity-60" />
        <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl dark:bg-brand-600/20" />
        <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15" />
      </div>

      <header className="relative z-20">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <Link to="/" className="min-w-0">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-brand-600 dark:hover:text-brand-300">Producto</a>
            <a href="#como-funciona" className="transition hover:text-brand-600 dark:hover:text-brand-300">Como funciona</a>
            <a href="#biblioteca" className="transition hover:text-brand-600 dark:hover:text-brand-300">Base legal</a>
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <Button as={Link} to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
              Ingresar
            </Button>
            <Button as={Link} to="/register" size="compact">
              <span className="sm:hidden">Empezar</span>
              <span className="hidden sm:inline">Comenzar gratis</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="animate-fade-up">
          <Badge className="border-brand-200 bg-white/80 text-brand-700 backdrop-blur dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200">
            <Sparkles className="h-3 w-3" />
            IA legal peruana · PWA
          </Badge>

          <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[56px]">
            Orientación legal peruana,
            <span className="bg-gradient-to-r from-brand-600 via-blue-500 to-indigo-500 bg-clip-text text-transparent dark:from-brand-300 dark:via-sky-300 dark:to-indigo-300">
              {' '}clara y en minutos.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Cuentanos tu problema en tus propias palabras. LexPeru AI analiza tu caso con base en el
            Código Civil y Penal peruano, te muestra la ruta procesal y genera documentos listos para
            revisar y descargar.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button as={Link} to="/register" size="lg" className="w-full sm:w-auto">
              Analizar mi caso gratis
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button as={Link} to="/login" size="lg" variant="outline" className="w-full sm:w-auto">
              Ya tengo cuenta
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Datos cifrados
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4 text-brand-500" /> Análisis en menos de 1 minuto
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 text-violet-500" /> Instalable en tu celular
            </span>
          </div>
        </div>

        <div className="relative animate-fade-up lg:pl-4">
          <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-brand-500/20 via-indigo-500/10 to-transparent blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/80 p-1.5 shadow-soft-lg backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
            <div className="rounded-[22px] border border-slate-200/70 bg-white p-5 dark:border-white/5 dark:bg-[#080E1A]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Caso LEX-2026-A12F
                  </p>
                  <h3 className="mt-1 text-[15px] font-semibold text-slate-900 dark:text-white">
                    Despido arbitrario sin carta de preaviso
                  </h3>
                </div>
                <Badge className="border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                  <Sparkles className="h-3 w-3" /> Analizado
                </Badge>
              </div>

              <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 dark:bg-white/[0.03]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Resumen IA</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Se identifica un posible despido arbitrario. Corresponderia evaluar la indemnización de
                  la LPCL, los beneficios pendientes y una demanda laboral.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 ring-1 ring-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/20">LPCL art. 34</span>
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 ring-1 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20">Const. art. 27</span>
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 ring-1 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/20">LPCL art. 22</span>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  { label: 'Reunir pruebas laborales', done: true },
                  { label: 'Carta notarial al empleador', done: true },
                  { label: 'Conciliación administrativa', active: true },
                  { label: 'Demanda laboral', done: false },
                ].map((step) => (
                  <div key={step.label} className="flex items-center gap-2.5">
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${
                        step.done
                          ? 'bg-emerald-500 text-white'
                          : step.active
                            ? 'bg-amber-400 text-white ring-4 ring-amber-100 dark:ring-amber-500/20'
                            : 'border border-slate-200 text-slate-400 dark:border-white/10'
                      }`}
                    >
                      {step.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : ''}
                    </span>
                    <span
                      className={`text-[12px] ${
                        step.active
                          ? 'font-semibold text-slate-900 dark:text-white'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                    {step.active && (
                      <span className="ml-auto rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                        En curso
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/70 px-3 py-2 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-500" />
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Carta notarial generada
                  </span>
                </div>
                <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                  PDF
                </span>
              </div>
            </div>
          </div>

          <div className="absolute -left-5 top-24 hidden rounded-2xl border border-white/60 bg-white/90 p-3 shadow-soft backdrop-blur dark:border-white/10 dark:bg-[#0B1220]/90 sm:block">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Confianza</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">82%</p>
              </div>
            </div>
          </div>

          <div className="absolute -right-4 bottom-10 hidden rounded-2xl border border-white/60 bg-white/90 p-3 shadow-soft backdrop-blur dark:border-white/10 dark:bg-[#0B1220]/90 sm:block">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                <Workflow className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Ruta procesal</p>
                <p className="text-[12px] font-bold text-slate-900 dark:text-white">7 pasos · 8-14 meses</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 border-y border-slate-200/70 bg-white/50 backdrop-blur dark:border-white/5 dark:bg-white/[0.02]">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-4 py-7 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            ['50+', 'Artículos legales'],
            ['8', 'Categorías jurídicas'],
            ['6', 'Vías procesales'],
            ['100%', 'Responsive y PWA'],
          ].map(([value, label]) => (
            <div key={label} className="text-center md:text-left">
              <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{value}</p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300">Producto</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Todo lo que necesitas para entender tu caso
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
            Un flujo completo: admisión, análisis jurídico, ruta procesal y documentos. Disenado para
            ciudadanos que necesitan claridad antes de acudir a un abogado.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200/80 bg-white/70 p-5 shadow-soft backdrop-blur transition hover:-translate-y-1 hover:shadow-soft-lg dark:border-white/10 dark:bg-white/[0.035]"
              >
                <div className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${feature.tone} text-white shadow-lg`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="como-funciona" className="relative z-10 border-y border-slate-200/70 bg-gradient-to-b from-white/60 to-transparent py-20 dark:border-white/5 dark:from-white/[0.02]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300">Como funciona</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                De la duda a la acción en tres pasos
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Sin conocimientos legales previos. LexPeru AI traduce el lenguaje jurídico a un plan
                concreto y accionable.
              </p>
              <Button as={Link} to="/register" className="mt-6">
                Crear mi cuenta
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-white/[0.035]"
                  >
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-widest text-brand-500">{step.number}</span>
                        <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="biblioteca" className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/[0.035] sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300">Base legal</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Normas peruanas conectadas a tu caso
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Motor RAG que cruza tu relato con artículos clave del Código Civil, Penal,
                Constitución y normativa laboral. Cada artículo incluye resumen, texto referencial y
                nivel de relevancia.
              </p>
              <Link to="/login" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-300">
                Explorar la biblioteca
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {LIBRARY.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-slate-200/70 bg-white p-4 dark:border-white/5 dark:bg-[#080E1A]"
                  >
                    <Icon className={`h-5 w-5 ${item.color}`} />
                    <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{item.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-navy-950 px-6 py-12 text-center shadow-soft-lg sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-400/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
          <Badge className="border-white/20 bg-white/10 text-brand-100">
            <Sparkles className="h-3 w-3" />
            Empieza hoy
          </Badge>
          <h2 className="relative mt-4 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Tu situación legal merece una respuesta clara
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-brand-100/80">
            Crea tu cuenta, narra tu caso y recibe un análisis preliminar con normas, plazos y
            documentos. Gratis y en minutos.
          </p>
          <div className="relative mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              as={Link}
              to="/register"
              size="lg"
              variant="secondary"
              className="w-full bg-white text-brand-800 hover:bg-brand-50 sm:w-auto"
            >
              Comenzar ahora
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              as={Link}
              to="/login"
              size="lg"
              variant="outline"
              className="w-full border-white/25 bg-white/5 text-white hover:border-white/50 hover:text-white sm:w-auto"
            >
              Iniciar sesión
            </Button>
          </div>
          <p className="relative mt-6 text-[11px] text-brand-200/70">
            LexPeru AI brinda orientación informativa. No constituye asesoría legal formal.
          </p>
        </div>
      </section>

      <footer className="relative z-10 border-t border-slate-200/70 py-8 dark:border-white/5">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <p className="text-center text-[11px] leading-relaxed text-slate-400 sm:text-right">
            Hecho para el Perú. Código Civil y Penal como referencia.
            <br className="hidden sm:block" /> Orientación informativa, no asesoría legal.
          </p>
        </div>
      </footer>
    </div>
  );
}
