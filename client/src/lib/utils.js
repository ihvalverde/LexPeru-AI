import clsx from 'clsx';

export const cn = (...inputs) => clsx(...inputs);

export const STATUS_META = {
  PENDING: { label: 'Pendiente', className: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:border-slate-500/20' },
  ANALYZING: { label: 'Analizando', className: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/20' },
  ANALYZED: { label: 'Analizado', className: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20' },
  IN_PROGRESS: { label: 'En curso', className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20' },
  RESOLVED: { label: 'Resuelto', className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20' },
  ARCHIVED: { label: 'Archivado', className: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' },
};

export const STEP_META = {
  PENDING: { label: 'Pendiente', className: 'bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-300' },
  IN_PROGRESS: { label: 'En curso', className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
  COMPLETED: { label: 'Completado', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
  SKIPPED: { label: 'Omitido', className: 'bg-slate-100 text-slate-500 dark:bg-slate-500/10 dark:text-slate-400' },
};

export const AREA_META = {
  CIVIL: { label: 'Civil', color: '#2563EB' },
  PENAL: { label: 'Penal', color: '#DC2626' },
  LABORAL: { label: 'Laboral', color: '#7C3AED' },
  FAMILIA: { label: 'Familia', color: '#DB2777' },
  CONSTITUCIONAL: { label: 'Constitucional', color: '#059669' },
  ADMINISTRATIVO: { label: 'Administrativo', color: '#EA580C' },
};

export const CODE_META = {
  CIVIL: { label: 'Código Civil', short: 'CC', className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20' },
  PENAL: { label: 'Código Penal', short: 'CP', className: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20' },
  CONSTITUCION: { label: 'Constitución', short: 'Const.', className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20' },
  LABORAL: { label: 'Norma laboral', short: 'Lab.', className: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20' },
  OTROS: { label: 'Otras normas', short: 'Ley', className: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:border-slate-500/20' },
};

export const DOCUMENT_TYPES = [
  { value: 'CARTA_NOTARIAL', label: 'Carta notarial' },
  { value: 'DEMANDA', label: 'Demanda judicial' },
  { value: 'DENUNCIA', label: 'Denuncia penal' },
  { value: 'SOLICITUD', label: 'Solicitud' },
  { value: 'CARTA_RECLAMO', label: 'Carta de reclamo' },
  { value: 'RECURSO', label: 'Recurso de apelación' },
  { value: 'CONTRATO', label: 'Borrador de contrato' },
  { value: 'OTRO', label: 'Otro documento' },
];

export const DOCUMENT_LABEL = Object.fromEntries(DOCUMENT_TYPES.map((item) => [item.value, item.label]));

export function formatDate(value, options = {}) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function timeAgo(value) {
  if (!value) return '';
  const date = new Date(value).getTime();
  const diff = Date.now() - date;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Hace ${days} d`;
  return formatDate(value);
}

export function truncateText(text = '', max = 140) {
  const value = String(text).trim();
  return value.length <= max ? value : `${value.slice(0, max).trim()}...`;
}

export function riskMeta(risk) {
  const map = {
    bajo: { label: 'Riesgo bajo', color: '#059669' },
    medio: { label: 'Riesgo medio', color: '#D97706' },
    alto: { label: 'Riesgo alto', color: '#DC2626' },
    crítico: { label: 'Riesgo crítico', color: '#B91C1C' },
  };
  return map[risk] || { label: 'Sin evaluar', color: '#64748B' };
}

