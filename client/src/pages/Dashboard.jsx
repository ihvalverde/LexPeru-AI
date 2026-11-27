import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  FileText,
  FolderOpen,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/api';
import { useAuth } from '../store/auth';
import { useTheme } from '../store/theme';
import {
  AREA_META,
  STATUS_META,
  cn,
  formatDate,
  riskMeta,
  timeAgo,
  truncateText,
} from '../lib/utils';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/ui';

function StatCard({ icon: Icon, label, value, hint, tone }) {
  return (
    <Card className="min-w-0 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-1.5 text-2xl font-extrabold leading-none tracking-tight tabular-nums text-slate-900 dark:text-white">
            {value ?? 0}
          </p>
          {hint && <p className="mt-1 truncate text-[11px] text-slate-400">{hint}</p>}
        </div>
        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-10 sm:w-10', tone)}>
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const user = useAuth((state) => state.user);
  const mode = useTheme((state) => state.mode);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/cases/stats')
      .then((response) => {
        if (active) setStats(response.data);
      })
      .catch((error) => toast.error(error.message))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstName = useMemo(() => (user?.fullName || 'Usuario').split(' ')[0], [user]);
  const areas = useMemo(() => {
    if (!stats?.byArea) return [];
    return Object.entries(stats.byArea)
      .map(([area, count]) => ({ area, count, ...(AREA_META[area] || { label: area, color: '#64748B' }) }))
      .sort((a, b) => b.count - a.count);
  }, [stats]);

  const maxArea = Math.max(1, ...areas.map((item) => item.count));
  const today = new Date().toLocaleDateString('es-PE', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  if (loading) {
    return (
      <div className="w-full min-w-0 max-w-full space-y-5">
        <Skeleton className="h-24 w-full" />
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-24 w-full sm:h-28" />
          ))}
        </div>
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 sm:gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 w-full lg:col-span-2 lg:h-72" />
          <Skeleton className="h-64 w-full lg:h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase leading-4 tracking-[0.18em] text-brand-600 dark:text-brand-300 sm:text-[11px]">
            {today}
          </p>
          <h1 className="mt-1 text-[22px] font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Hola, {firstName}
          </h1>
          <p className="mt-1 text-sm leading-snug text-slate-500 dark:text-slate-400">
            Este es el estado de tus casos y documentos legales.
          </p>
        </div>
        <Button as={Link} to="/app/nuevo" className="w-full shrink-0 sm:w-auto">
          <PlusCircle className="h-4 w-4" />
          Analizar nuevo caso
        </Button>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon={FolderOpen}
          label="Casos totales"
          value={stats?.totals.cases}
          hint="Todos tus análisis"
          tone="bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
        />
        <StatCard
          icon={BriefcaseBusiness}
          label="Casos abiertos"
          value={stats?.totals.open}
          hint="Pendientes o en curso"
          tone="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300"
        />
        <StatCard
          icon={CheckCircle2}
          label="Resueltos"
          value={stats?.totals.resolved}
          hint="Ruta completada"
          tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
        />
        <StatCard
          icon={FileText}
          label="Documentos"
          value={stats?.totals.documents}
          hint="Borradores generados"
          tone="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300"
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 sm:gap-4 lg:grid-cols-3">
        <Card className="min-w-0 overflow-hidden p-4 sm:p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Actividad de casos</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">Ultimos 6 meses</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" /> IA activa
            </span>
          </div>

          <div className="mt-4 h-48 w-full min-w-0 overflow-hidden sm:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.monthly || []} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="casesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.42} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={mode === 'dark' ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.25)'} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  minTickGap={12}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                />
                <Tooltip
                  wrapperStyle={{ maxWidth: '100%' }}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.25)',
                    background: mode === 'dark' ? '#0B1220' : '#FFFFFF',
                    color: mode === 'dark' ? '#F8FAFC' : '#0F172A',
                    fontSize: 12,
                    boxShadow: '0 14px 40px rgba(2,6,23,0.25)',
                  }}
                  labelStyle={{ fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="cases"
                  name="Casos"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#casesGradient)"
                  activeDot={{ r: 5, strokeWidth: 2, stroke: '#FFFFFF' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Proximos plazos</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">Pasos con fecha estimada</p>
            </div>
            <CalendarClock className="h-4 w-4 shrink-0 text-slate-400" />
          </div>

          <div className="mt-4 space-y-2.5">
            {stats?.upcomingSteps?.length ? (
              stats.upcomingSteps.map((step) => (
                <Link
                  key={step.id}
                  to={`/app/casos/${step.case.id}`}
                  className="block rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 transition hover:border-brand-300 hover:bg-white dark:border-white/5 dark:bg-white/[0.02] dark:hover:border-brand-500/40 dark:hover:bg-white/[0.05]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
                      {step.case.reference}
                    </span>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">{formatDate(step.dueDate)}</span>
                  </div>
                  <p className="mt-1 break-words text-[12.5px] font-medium leading-snug text-slate-800 dark:text-slate-100">
                    {truncateText(step.title, 60)}
                  </p>
                  <p className="mt-0.5 truncate text-[10.5px] text-slate-400">{step.authority || 'Autoridad por definir'}</p>
                </Link>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center dark:border-white/10">
                <CalendarClock className="mx-auto h-6 w-6 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-[12px] text-slate-400">Sin plazos proximos.</p>
                <p className="text-[11px] text-slate-400">Crea un caso para generar tu ruta.</p>
              </div>
            )}
          </div>

          <Link
            to="/app/documentos"
            className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/70 px-3 py-2.5 text-[12px] font-semibold text-slate-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-white/5 dark:text-slate-300 dark:hover:border-brand-500/40 dark:hover:text-white"
          >
            Ver documentos
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 sm:gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 px-4 py-4 dark:border-white/5 sm:px-5">
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Casos recientes</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">Tus ultimos análisis legales</p>
            </div>
            <Link
              to="/app/nuevo"
              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-300"
            >
              Nuevo caso <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats?.recent?.length ? (
            <div className="divide-y divide-slate-200/70 dark:divide-white/5">
              {stats.recent.map((legalCase) => {
                const status = STATUS_META[legalCase.status] || STATUS_META.PENDING;
                const area = AREA_META[legalCase.area] || { label: legalCase.area, color: '#64748B' };
                return (
                  <Link
                    key={legalCase.id}
                    to={`/app/casos/${legalCase.id}`}
                    className="group flex min-w-0 items-center gap-2 px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-white/[0.03] sm:gap-3 sm:px-5 sm:py-3.5"
                  >
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[10px] font-bold text-white"
                      style={{ backgroundColor: area.color }}
                    >
                      {area.label.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-slate-800 group-hover:text-brand-700 dark:text-slate-100 dark:group-hover:text-brand-200">
                        {legalCase.title}
                      </p>
                      <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                        {legalCase.reference} · {area.label} · {timeAgo(legalCase.createdAt)}
                      </p>
                    </div>
                    <Badge className={cn('shrink-0', status.className)}>{status.label}</Badge>
                    <ChevronRight className="hidden h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand-500 dark:text-slate-600 min-[390px]:block" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={FolderOpen}
              title="Aún no tienes casos"
              description="Narra tu situación legal y la IA generará un análisis con normas y ruta procesal."
              action={
                <Button as={Link} to="/app/nuevo" size="sm">
                  <PlusCircle className="h-4 w-4" /> Crear mi primer caso
                </Button>
              }
            />
          )}
        </Card>

        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Distribución por área</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">Tus casos por materia</p>
            </div>
            <FolderOpen className="h-4 w-4 shrink-0 text-slate-400" />
          </div>

          {areas.length ? (
            <div className="mt-4 space-y-3.5">
              {areas.map((item) => (
                <div key={item.area}>
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="min-w-0 truncate font-medium text-slate-600 dark:text-slate-300">{item.label}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-slate-500 dark:text-slate-400">{item.count}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(item.count / maxArea) * 100}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center dark:border-white/10">
              <p className="text-[12px] text-slate-400">Sin datos aún.</p>
            </div>
          )}

          {stats?.recent?.[0]?.legalRoute?.riskLevel && (
            <div className="mt-5 rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Riesgo del último caso</p>
              <p className="mt-1 text-[12.5px] font-semibold" style={{ color: riskMeta(stats.recent[0].legalRoute?.riskLevel).color }}>
                {riskMeta(stats.recent[0].legalRoute?.riskLevel).label}
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
