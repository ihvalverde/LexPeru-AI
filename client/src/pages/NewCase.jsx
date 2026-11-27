import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  BrainCircuit,
  Info,
  Lightbulb,
  MapPin,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { api } from '../lib/api';
import { AREA_META, cn } from '../lib/utils';
import { Badge, Button, Card, Input, Select, Textarea } from '../components/ui';

const EXAMPLES = [
  'Mi empleador me despidio verbalmente después de tres años, sin carta ni pago de beneficios. Tengo boletas y correos.',
  'Firme un contrato de alquiler y el inquilino lleva cuatro meses sin pagar. Quiero resolver el contrato y cobrar la deuda.',
  'Me robaron el celular con violencia en la calle. Hice la denuncia en la comisaría pero no tengo noticias del caso.',
  'El padre de mi hija no paga la pensión de alimentos desde hace seis meses. Necesito fijar una pensión y cobrar lo adeudado.',
];

const URGENCY = [
  { value: 1, label: 'Baja', hint: 'Sin riesgo inmediato' },
  { value: 2, label: 'Leve', hint: 'Puede esperar' },
  { value: 3, label: 'Media', hint: 'Requiere atención' },
  { value: 4, label: 'Alta', hint: 'Plazos cortos' },
  { value: 5, label: 'Urgente', hint: 'Riesgo inmediato' },
];

const ANALYSIS_STEPS = [
  'Interpretando tu relato y extrayendo entidades',
  'Cruzando los hechos con el Código Civil y Penal',
  'Construyendo tu ruta procesal y plazos',
  'Preparando recomendaciones y documentos',
];

export default function NewCase() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    description: '',
    area: '',
    categoryId: '',
    urgency: 3,
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/legal/categories')
      .then((response) => setCategories(response.data || []))
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!submitting) return undefined;
    const timer = setInterval(() => {
      setAnalysisStep((step) => Math.min(ANALYSIS_STEPS.length - 1, step + 1));
    }, 2600);
    return () => clearInterval(timer);
  }, [submitting]);

  const filteredCategories = useMemo(() => {
    if (!form.area) return categories;
    return categories.filter((category) => category.area === form.area);
  }, [categories, form.area]);

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === 'area' ? { categoryId: '' } : {}),
    }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.description.trim().length < 30) {
      setError('Describe tu caso con al menos 30 caracteres para que podamos analizarlo.');
      return;
    }

    setSubmitting(true);
    setAnalysisStep(0);
    setError('');
    try {
      const response = await api.post('/cases', {
        description: form.description.trim(),
        ...(form.area ? { area: form.area } : {}),
        ...(form.categoryId ? { categoryId: form.categoryId } : {}),
        urgency: Number(form.urgency),
        ...(form.location.trim() ? { location: form.location.trim() } : {}),
      });
      toast.success(`Análisis completado (${response.engine === 'gemini' ? 'IA Gemini' : 'motor local'}).`);
      navigate(`/app/casos/${response.data.id}`);
    } catch (requestError) {
      const issue = requestError.details?.[0]?.message;
      const message = issue || requestError.message || 'No se pudo analizar el caso.';
      setError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  if (submitting) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200/70 bg-gradient-to-br from-brand-50 to-white px-6 py-8 text-center dark:border-white/5 dark:from-brand-500/10 dark:to-transparent">
            <div className="relative mx-auto grid h-16 w-16 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-2xl bg-brand-500/20" />
              <span className="relative grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white shadow-glow">
                <BrainCircuit className="h-7 w-7" />
              </span>
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">Analizando tu caso</h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Nuestro motor jurídico está revisando tu relato y la base legal peruana.
            </p>
          </div>

          <div className="space-y-3 px-6 py-6">
            {ANALYSIS_STEPS.map((step, index) => (
              <div
                key={step}
                className={cn(
                  'flex items-center gap-3 rounded-xl border px-3.5 py-3 transition',
                  index < analysisStep
                    ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/20 dark:bg-emerald-500/10'
                    : index === analysisStep
                      ? 'border-brand-300 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10'
                      : 'border-slate-200/70 dark:border-white/5',
                )}
              >
                <span
                  className={cn(
                    'grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                    index < analysisStep
                      ? 'bg-emerald-500 text-white'
                      : index === analysisStep
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-400',
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    'text-[13px]',
                    index <= analysisStep
                      ? 'font-medium text-slate-800 dark:text-slate-100'
                      : 'text-slate-400',
                  )}
                >
                  {step}
                </span>
                {index === analysisStep && (
                  <span className="ml-auto flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500" />
                  </span>
                )}
              </div>
            ))}
            <p className="pt-2 text-center text-[11px] text-slate-400">
              Esto puede tomar entre 5 y 30 segundos. No cierres esta ventana.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Badge className="border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300">
            <Sparkles className="h-3 w-3" /> Admisión de casos
          </Badge>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Cuéntanos qué te pasó
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Escribe en tus propias palabras. No necesitas conocer términos legales: la IA identificará
          el área, las normas aplicables y la ruta procesal.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="flex items-end justify-between gap-2">
                <label className="label mb-0" htmlFor="description">Relato del caso</label>
                <span
                  className={cn(
                    'text-[11px] font-medium',
                    form.description.length > 7600 ? 'text-rose-500' : 'text-slate-400',
                  )}
                >
                  {form.description.length}/8000
                </span>
              </div>
              <Textarea
                id="description"
                rows={7}
                maxLength={8000}
                placeholder="Ej. Trabajé tres años en una empresa y la semana pasada mi jefe me dijo verbalmente que ya no vuelva, sin carta ni explicación. No me pagaron la indemnización ni las gratificaciones..."
                className="mt-1.5"
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="text-[10.5px] font-medium text-slate-400">Ejemplos:</span>
                {['Despido', 'Alquiler', 'Robo', 'Alimentos'].map((label, index) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => update('description', EXAMPLES[index])}
                    className="text-[10.5px] font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="label">Área legal</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => update('area', '')}
                  className={cn('chip', form.area === '' && 'chip-active')}
                >
                  <Wand2 className="h-3 w-3" /> Detectar automáticamente
                </button>
                {Object.entries(AREA_META).map(([value, meta]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => update('area', value)}
                    className={cn('chip', form.area === value && 'chip-active')}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                    {meta.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="category">Categoría (opcional)</label>
                <Select
                  id="category"
                  value={form.categoryId}
                  onChange={(event) => update('categoryId', event.target.value)}
                >
                  <option value="">La IA eligira la más adecuada</option>
                  {filteredCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="label" htmlFor="urgency">Urgencia</label>
                <Select
                  id="urgency"
                  value={form.urgency}
                  onChange={(event) => update('urgency', Number(event.target.value))}
                >
                  {URGENCY.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label} - {item.hint}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="location">Ubicación (opcional)</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="location"
                  className="pl-10"
                  placeholder="Ej. Lima, Arequipa, Trujillo"
                  value={form.location}
                  onChange={(event) => update('location', event.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200/70 pt-4 dark:border-white/5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-[10.5px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                Tu información es confidencial.
              </p>
              <Button type="submit" size="lg" disabled={form.description.trim().length < 30}>
                <Send className="h-4 w-4" />
                Analizar mi caso
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                <Scale className="h-4 w-4" />
              </span>
              <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">Como analizamos tu caso</h2>
            </div>
            <ol className="mt-4 space-y-3.5">
              {[
                ['Motor jurídico', 'Gemini interpreta el relato y detecta el área y las entidades clave.'],
                ['RAG legal', 'Recuperamos artículos relevantes del Código Civil y Penal peruano.'],
                ['Mapeo procesal', 'Generamos una línea de tiempo con pasos, plazos y autoridades.'],
                ['Documentos', 'Puedes generar borradores listos para revisar y descargar en PDF.'],
              ].map(([title, description], index) => (
                <li key={title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-100">{title}</p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="border-amber-200/70 bg-amber-50/60 p-5 dark:border-amber-500/20 dark:bg-amber-500/5">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
              <Lightbulb className="h-4 w-4" />
              <h3 className="text-[13px] font-semibold">Para un mejor análisis</h3>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[11.5px] leading-relaxed text-amber-800/80 dark:text-amber-100/70">
              <li>Indica fechas, montos y nombres tal como los recuerdas.</li>
              <li>Menciona si tienes documentos o testigos.</li>
              <li>Senala si hay plazos que están por vencer.</li>
            </ul>
          </Card>

          <div className="flex items-start gap-2 rounded-2xl border border-slate-200/70 bg-white/60 p-4 text-[11px] leading-relaxed text-slate-500 dark:border-white/5 dark:bg-white/[0.02] dark:text-slate-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            LexPeru AI brinda orientación informativa. Para presentar escritos o asumir tu defensa
            necesitas un abogado habilitado.
          </div>
        </div>
      </div>
    </div>
  );
}
