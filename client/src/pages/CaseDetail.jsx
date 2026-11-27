import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock3,
  Download,
  Eye,
  FileText,
  Gavel,
  Landmark,
  Loader2,
  MapPin,
  MessageSquare,
  RefreshCw,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  Workflow,
} from 'lucide-react';
import { api, downloadDocumentPdf } from '../lib/api';
import {
  AREA_META,
  CODE_META,
  DOCUMENT_LABEL,
  DOCUMENT_TYPES,
  STATUS_META,
  STEP_META,
  cn,
  formatDate,
  formatDateTime,
  riskMeta,
  timeAgo,
} from '../lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  PageLoader,
  Progress,
  Select,
  Skeleton,
  Textarea,
} from '../components/ui';

const TABS = [
  { id: 'resumen', label: 'Resumen', icon: Sparkles },
  { id: 'articulos', label: 'Artículos', icon: Scale },
  { id: 'ruta', label: 'Ruta procesal', icon: Workflow },
  { id: 'documentos', label: 'Documentos', icon: FileText },
  { id: 'consultas', label: 'Consultas', icon: MessageSquare },
];

const ENTITY_LABELS = {
  people: 'Personas',
  organizations: 'Organizaciones',
  amounts: 'Montos',
  dates: 'Fechas',
  locations: 'Lugares',
  legalConcepts: 'Conceptos legales',
};

const STATUS_OPTIONS = ['PENDING', 'ANALYZING', 'ANALYZED', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'];

const SUGGESTIONS = [
  '¿Cual es el siguiente paso?',
  '¿Que plazos tengo que cuidar?',
  '¿Que documentos necesito reunir?',
];

export default function CaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [legalCase, setLegalCase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('resumen');
  const [reanalyzing, setReanalyzing] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [busyStep, setBusyStep] = useState(null);
  const [docType, setDocType] = useState('CARTA_NOTARIAL');
  const [generatingDoc, setGeneratingDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/cases/${id}`)
      .then((response) => {
        if (active) setLegalCase(response.data);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message);
        if (requestError.status === 404) {
          setTimeout(() => navigate('/app', { replace: true }), 1200);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, navigate]);

  useEffect(() => {
    if (tab === 'consultas') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [tab, legalCase?.messages?.length]);

  const stepsProgress = useMemo(() => {
    if (!legalCase?.steps?.length) return { total: 0, completed: 0, percent: 0 };
    const completed = legalCase.steps.filter(
      (step) => step.status === 'COMPLETED' || step.status === 'SKIPPED',
    ).length;
    return {
      total: legalCase.steps.length,
      completed,
      percent: Math.round((completed / legalCase.steps.length) * 100),
    };
  }, [legalCase]);

  async function changeStatus(status) {
    if (!legalCase || status === legalCase.status) return;
    setUpdatingStatus(true);
    try {
      const response = await api.patch(`/cases/${legalCase.id}`, { status });
      setLegalCase(response.data);
      toast.success('Estado actualizado.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function reanalyze() {
    setReanalyzing(true);
    try {
      const response = await api.post(`/cases/${legalCase.id}/analyze`);
      setLegalCase({ ...response.data, messages: legalCase.messages });
      toast.success(`Caso reanalizado (${response.engine === 'gemini' ? 'Gemini' : 'motor local'}).`);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setReanalyzing(false);
    }
  }

  async function changeStep(step, status) {
    setBusyStep(step.id);
    try {
      await api.patch(`/cases/${legalCase.id}/steps/${step.id}`, { status });
      const response = await api.get(`/cases/${legalCase.id}`);
      setLegalCase(response.data);
      toast.success('Paso actualizado.');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusyStep(null);
    }
  }

  async function generateDocument() {
    setGeneratingDoc(true);
    try {
      const response = await api.post(`/cases/${legalCase.id}/documents`, { type: docType });
      setLegalCase((previous) => ({ ...previous, documents: [response.data, ...previous.documents] }));
      setPreviewDoc(response.data);
      toast.success('Documento generado. Revisa los campos [COMPLETAR].');
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setGeneratingDoc(false);
    }
  }

  async function downloadPdf(doc) {
    setDownloadingId(doc.id);
    try {
      await downloadDocumentPdf(doc.id, doc.title);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setDownloadingId(null);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    const temp = { id: `temp-${Date.now()}`, role: 'user', content, createdAt: new Date().toISOString() };
    setLegalCase((previous) => ({ ...previous, messages: [...previous.messages, temp] }));
    setDraft('');
    setSending(true);
    try {
      const response = await api.post(`/cases/${legalCase.id}/messages`, { content });
      setLegalCase((previous) => ({
        ...previous,
        messages: [
          ...previous.messages.filter((message) => message.id !== temp.id),
          response.data.userMessage,
          response.data.assistantMessage,
        ],
      }));
    } catch (requestError) {
      setLegalCase((previous) => ({
        ...previous,
        messages: previous.messages.filter((message) => message.id !== temp.id),
      }));
      setDraft(content);
      toast.error(requestError.message);
    } finally {
      setSending(false);
    }
  }

  if (loading) return <PageLoader label="Cargando expediente..." />;

  if (error || !legalCase) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">No se pudo abrir el caso</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error || 'Caso no disponible.'}</p>
        <Button as={Link} to="/app" variant="outline" className="mt-5">
          Volver al panel
        </Button>
      </Card>
    );
  }

  const status = STATUS_META[legalCase.status] || STATUS_META.PENDING;
  const area = AREA_META[legalCase.area] || { label: legalCase.area, color: '#64748B' };
  const risk = riskMeta(legalCase.legalRoute?.riskLevel);
  const entities = legalCase.entities || {};
  const aiEngine = legalCase.aiAnalysis?.engine;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Volver al panel
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={legalCase.status}
              onChange={(event) => changeStatus(event.target.value)}
              disabled={updatingStatus}
              className="h-9 w-auto py-0 text-xs font-semibold"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {STATUS_META[option].label}
                </option>
              ))}
            </Select>
            <Button variant="outline" size="sm" onClick={reanalyze} loading={reanalyzing}>
              {!reanalyzing && <RefreshCw className="h-3.5 w-3.5" />}
              Reanalizar
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setTab('documentos');
                document.getElementById('documents-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <FileText className="h-3.5 w-3.5" /> Generar documento
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-brand-50/40 p-5 shadow-soft dark:border-white/10 dark:from-white/[0.05] dark:via-[#080E1A] dark:to-brand-500/10 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={status.className}>{status.label}</Badge>
            <Badge className="border-slate-200 bg-white/70 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: area.color }} />
              {area.label}
            </Badge>
            <span className="text-[11px] font-medium text-slate-400">{legalCase.reference}</span>
            <span className="text-[11px] text-slate-300 dark:text-slate-600">·</span>
            <span className="text-[11px] text-slate-400">{formatDateTime(legalCase.createdAt)}</span>
          </div>

          <h1 className="mt-3 max-w-3xl text-balance text-2xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-[30px]">
            {legalCase.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {legalCase.location || 'Sin ubicación'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" /> Urgencia {legalCase.urgency}/5
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Confianza {Math.round((legalCase.confidence || 0) * 100)}%
            </span>
            <span className="inline-flex items-center gap-1.5" style={{ color: risk.color }}>
              <ShieldCheck className="h-3.5 w-3.5" /> {risk.label}
            </span>
          </div>

          <div className="mt-4 max-w-xl">
            <div className="flex items-center justify-between text-[10.5px] font-medium text-slate-400">
              <span>Avance de la ruta procesal</span>
              <span>
                {stepsProgress.completed}/{stepsProgress.total} pasos
              </span>
            </div>
            <Progress value={stepsProgress.percent} className="mt-1.5" />
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-slate-200/70 bg-white/70 p-1 dark:border-white/5 dark:bg-white/[0.03]">
        {TABS.map((item) => {
          const Icon = item.icon;
          const count =
            item.id === 'articulos'
              ? legalCase.articles.length
              : item.id === 'ruta'
                ? legalCase.steps.length
                : item.id === 'documentos'
                  ? legalCase.documents.length
                  : item.id === 'consultas'
                    ? legalCase.messages.length
                    : null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-semibold transition',
                tab === item.id
                  ? 'bg-white text-brand-700 shadow-sm dark:bg-white/10 dark:text-brand-200'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
              {typeof count === 'number' && count > 0 && (
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tab === 'resumen' && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Análisis jurídico preliminar</h2>
            </div>
            {legalCase.aiSummary ? (
              <p className="mt-3 whitespace-pre-line text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                {legalCase.aiSummary}
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-11/12" />
                <Skeleton className="h-3 w-9/12" />
              </div>
            )}

            <div className="mt-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Relato original</h3>
              <p className="mt-1.5 max-h-40 overflow-y-auto whitespace-pre-line rounded-xl bg-slate-50 p-3.5 text-[12.5px] leading-relaxed text-slate-600 dark:bg-white/[0.03] dark:text-slate-400">
                {legalCase.description}
              </p>
            </div>

            <div className="mt-5 rounded-xl border border-amber-200/70 bg-amber-50/70 p-3.5 text-[11.5px] leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-200/80">
              Este análisis es orientativo y se basa en la información que proporcionaste. No
              constituye asesoría legal formal ni garantiza resultados.
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <div className="flex items-center gap-2">
                <Workflow className="h-4 w-4 text-brand-500" />
                <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">Mapeo procesal</h2>
              </div>
              <dl className="mt-3 space-y-3">
                {[
                  ['Vía procesal', legalCase.legalRoute?.via, Landmark],
                  ['Autoridad', legalCase.legalRoute?.authority, Gavel],
                  ['Duración estimada', legalCase.legalRoute?.estimatedDuration, Clock3],
                  ['Prescripción', legalCase.legalRoute?.prescription, CalendarClock],
                ].map(([label, value, Icon]) => (
                  <div key={label} className="flex gap-2.5">
                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
                      <dd className="mt-0.5 text-[12px] font-medium text-slate-700 dark:text-slate-200">
                        {value || 'Por definir'}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </Card>

            <Card className="p-5">
              <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">Recomendaciones</h2>
              <ul className="mt-2.5 space-y-2">
                {(legalCase.legalRoute?.recommendations || []).map((item) => (
                  <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                ))}
                {!legalCase.legalRoute?.recommendations?.length && (
                  <li className="text-[12px] text-slate-400">Sin recomendaciones registradas.</li>
                )}
              </ul>
            </Card>
          </div>

          <Card className="p-5 lg:col-span-3">
            <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">Entidades detectadas</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(ENTITY_LABELS).map(([key, label]) => {
                const values = Array.isArray(entities[key]) ? entities[key] : [];
                return (
                  <div key={key} className="rounded-xl border border-slate-200/70 p-3 dark:border-white/5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {values.length ? (
                        values.map((value) => (
                          <span
                            key={`${key}-${value}`}
                            className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300"
                          >
                            {value}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-400">-</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {tab === 'articulos' && (
        <Card>
          <div className="border-b border-slate-200/70 px-5 py-4 dark:border-white/5">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Artículos vinculados</h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Normas recuperadas por el motor RAG según tu relato.
            </p>
          </div>
          {legalCase.articles.length ? (
            <div className="divide-y divide-slate-200/70 dark:divide-white/5">
              {legalCase.articles.map((row) => {
                const code = CODE_META[row.article.code] || CODE_META.OTROS;
                return (
                  <div key={row.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <Badge className={code.className}>{code.short}</Badge>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedArticle(row)}
                            className="text-left text-[13.5px] font-semibold text-slate-900 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
                          >
                            {row.article.code === 'CONSTITUCION' ? 'Const.' : 'Art.'} {row.article.articleNumber} · {row.article.title}
                          </button>
                          <p className="mt-1 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                            {row.reasoning || row.article.summary}
                          </p>
                        </div>
                      </div>
                      <div className="w-24 shrink-0">
                        <p className="text-right text-[10px] font-semibold text-slate-400">
                          {Math.round(row.relevance * 100)}% relevancia
                        </p>
                        <Progress value={row.relevance * 100} className="mt-1 h-1" />
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(row.article.keywords || []).slice(0, 4).map((keyword) => (
                        <span key={keyword} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9.5px] text-slate-500 dark:bg-white/5 dark:text-slate-400">
                          {keyword}
                        </span>
                      ))}
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(row)}
                        className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-semibold text-brand-600 dark:text-brand-300"
                      >
                        <Eye className="h-3 w-3" /> Ver texto
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState icon={Scale} title="Sin artículos vinculados" description="Reanaliza el caso para recuperar normas aplicables." />
          )}
        </Card>
      )}

      {tab === 'ruta' && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Ruta procesal</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">Marca el avance de cada paso</p>
              </div>
              <Badge className="border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300">
                {stepsProgress.percent}% completado
              </Badge>
            </div>

            <ol className="relative mt-5 space-y-4 border-l border-slate-200 pl-6 dark:border-white/10">
              {legalCase.steps.map((step) => {
                const meta = STEP_META[step.status] || STEP_META.PENDING;
                const completed = step.status === 'COMPLETED';
                return (
                  <li key={step.id} className="relative">
                    <span
                      className={cn(
                        'absolute -left-[34px] top-1 grid h-5 w-5 place-items-center rounded-full ring-4 ring-white dark:ring-[#050912]',
                        completed
                          ? 'bg-emerald-500 text-white'
                          : step.status === 'IN_PROGRESS'
                            ? 'bg-amber-400 text-white'
                            : 'bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-400',
                      )}
                    >
                      {completed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : step.status === 'IN_PROGRESS' ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Circle className="h-2.5 w-2.5" />
                      )}
                    </span>

                    <div
                      className={cn(
                        'rounded-2xl border p-4 transition',
                        step.status === 'IN_PROGRESS'
                          ? 'border-amber-200 bg-amber-50/40 dark:border-amber-500/20 dark:bg-amber-500/5'
                          : 'border-slate-200/80 dark:border-white/5 dark:bg-white/[0.02]',
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400">PASO {step.order}</span>
                          <h3 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                        </div>
                        <Select
                          value={step.status}
                          disabled={busyStep === step.id}
                          onChange={(event) => changeStep(step, event.target.value)}
                          className="h-7 w-auto py-0 text-[10.5px]"
                        >
                          {Object.entries(STEP_META).map(([value, item]) => (
                            <option key={value} value={value}>{item.label}</option>
                          ))}
                        </Select>
                      </div>

                      <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {step.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                        {step.authority && (
                          <span className="inline-flex items-center gap-1">
                            <Landmark className="h-3 w-3" /> {step.authority}
                          </span>
                        )}
                        {step.deadlineLabel && (
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="h-3 w-3" /> {step.deadlineLabel}
                          </span>
                        )}
                        {step.dueDate && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarClock className="h-3 w-3" /> Ref. {formatDate(step.dueDate)}
                          </span>
                        )}
                        {step.legalBasis && (
                          <span className="inline-flex items-center gap-1">
                            <Scale className="h-3 w-3" /> {step.legalBasis}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <Badge className={cn('border-transparent', meta.className)}>{meta.label}</Badge>
                        {step.completedAt && (
                          <span className="text-[10px] text-slate-400">Completado {timeAgo(step.completedAt)}</span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
              {!legalCase.steps.length && (
                <li className="pl-1">
                  <p className="text-[12px] text-slate-400">Sin pasos generados. Reanaliza el caso.</p>
                </li>
              )}
            </ol>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">Datos de la vía</h2>
              <dl className="mt-3 space-y-3 text-[12px]">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Autoridad</dt>
                  <dd className="mt-0.5 text-slate-700 dark:text-slate-200">{legalCase.legalRoute?.authority || '-'}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Duración</dt>
                  <dd className="mt-0.5 text-slate-700 dark:text-slate-200">{legalCase.legalRoute?.estimatedDuration || '-'}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Prescripción</dt>
                  <dd className="mt-0.5 text-slate-700 dark:text-slate-200">{legalCase.legalRoute?.prescription || '-'}</dd>
                </div>
              </dl>
            </Card>

            <div className="rounded-2xl border border-brand-200/70 bg-brand-50/60 p-4 text-[11px] leading-relaxed text-brand-900/80 dark:border-brand-500/20 dark:bg-brand-500/5 dark:text-brand-100/70">
              <div className="flex items-center gap-1.5 font-semibold text-brand-700 dark:text-brand-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Recuerda
              </div>
              Los plazos son referenciales. Verifica siempre la fecha de notificación y consulta a un
              abogado antes de actuar.
            </div>
          </div>
        </div>
      )}

      {tab === 'documentos' && (
        <div id="documents-section" className="grid gap-4 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">Documentos del caso</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">Borradores generados con IA</p>
              </div>
              <Badge className="border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                {legalCase.documents.length} archivos
              </Badge>
            </div>

            {legalCase.documents.length ? (
              <div className="mt-4 space-y-2.5">
                {legalCase.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/70 p-3.5 dark:border-white/5 dark:bg-white/[0.02]"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                      <FileText className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-slate-800 dark:text-slate-100">
                        {doc.title}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-slate-400">
                        {DOCUMENT_LABEL[doc.type] || doc.type} · {formatDate(doc.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button variant="ghost" size="sm" onClick={() => setPreviewDoc(doc)}>
                        <Eye className="h-3.5 w-3.5" /> Ver
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadPdf(doc)}
                        loading={downloadingId === doc.id}
                      >
                        {downloadingId !== doc.id && <Download className="h-3.5 w-3.5" />} PDF
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title="Aún no hay documentos"
                description="Genera un borrador a partir del análisis de tu caso."
              />
            )}
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">Generar borrador</h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                La IA redactara el documento con los hechos y normas de tu caso. Revisa los campos
                marcados antes de presentarlo.
              </p>
              <label className="label mt-4" htmlFor="docType">Tipo de documento</label>
              <Select id="docType" value={docType} onChange={(event) => setDocType(event.target.value)}>
                {DOCUMENT_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </Select>
              <Button className="mt-3 w-full" onClick={generateDocument} loading={generatingDoc}>
                {!generatingDoc && <Sparkles className="h-4 w-4" />}
                Generar con IA
              </Button>
            </Card>

            <div className="flex items-start gap-2 rounded-2xl border border-slate-200/70 bg-white/60 p-4 text-[11px] leading-relaxed text-slate-500 dark:border-white/5 dark:bg-white/[0.02] dark:text-slate-400">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              Los borradores requieren revisión y firma de un abogado habilitado.
            </div>
          </div>
        </div>
      )}

      {tab === 'consultas' && (
        <Card className="flex h-[560px] flex-col overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-200/70 px-5 py-3.5 dark:border-white/5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">Consulta al asistente legal</h2>
              <p className="text-[10.5px] text-slate-400">Basado en tu caso y las normas vinculadas</p>
            </div>
            <Badge
              className={
                aiEngine === 'gemini'
                  ? 'ml-auto border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300'
                  : 'ml-auto border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
              }
            >
              {aiEngine === 'gemini' ? 'IA Gemini' : 'Motor local'}
            </Badge>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {legalCase.messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <p className="mt-3 text-[13px] font-semibold text-slate-800 dark:text-slate-100">Pregunta lo que necesites</p>
                <p className="mt-1 max-w-xs text-[11.5px] text-slate-400">
                  El asistente conoce tu resumen, las normas y los pasos procesales del caso.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setDraft(suggestion)}
                      className="chip"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {legalCase.messages.map((message) => (
              <div
                key={message.id}
                className={cn('flex gap-2.5', message.role === 'user' ? 'flex-row-reverse' : '')}
              >
                <span
                  className={cn(
                    'grid h-7 w-7 shrink-0 place-items-center rounded-full',
                    message.role === 'user'
                      ? 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                      : 'bg-gradient-to-br from-brand-500 to-indigo-600 text-white',
                  )}
                >
                  {message.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </span>
                <div
                  className={cn(
                    'max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed',
                    message.role === 'user'
                      ? 'rounded-tr-sm bg-brand-600 text-white'
                      : 'rounded-tl-sm bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-200',
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-white">
                  <Bot className="h-3.5 w-3.5" />
                </span>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 dark:bg-white/[0.06]">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={sendMessage} className="border-t border-slate-200/70 p-3 dark:border-white/5">
            <div className="flex items-end gap-2">
              <Textarea
                rows={1}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage(event);
                  }
                }}
                placeholder="Escribe tu consulta sobre este caso..."
                className="max-h-28 min-h-[44px] py-2.5"
                maxLength={2000}
              />
              <Button type="submit" size="icon" disabled={!draft.trim() || sending} aria-label="Enviar consulta">
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="mt-1.5 px-1 text-[10px] text-slate-400">
              Respuestas orientativas. No reemplazan la asesoría de un abogado.
            </p>
          </form>
        </Card>
      )}

      <Modal
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle ? `${CODE_META[selectedArticle.article.code]?.label || 'Norma'} · ${selectedArticle.article.articleNumber}` : ''}
        description={selectedArticle?.article.title}
      >
        {selectedArticle && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(selectedArticle.article.keywords || []).map((keyword) => (
                <span key={keyword} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  {keyword}
                </span>
              ))}
            </div>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedArticle.article.content}
            </p>
            {selectedArticle.article.source && (
              <p className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                Fuente: {selectedArticle.article.source}
              </p>
            )}
            <p className="text-[11px] text-slate-400">
              Texto referencial con fines informativos. Consulta la versión oficial del diario El Peruano.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title}
        description={previewDoc ? `${DOCUMENT_LABEL[previewDoc.type] || previewDoc.type} · ${formatDate(previewDoc.createdAt)}` : ''}
        footer={
          previewDoc && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10.5px] text-slate-400">Revisa y completa los campos [COMPLETAR].</p>
              <Button onClick={() => downloadPdf(previewDoc)} loading={downloadingId === previewDoc.id}>
                <Download className="h-4 w-4" /> Descargar PDF
              </Button>
            </div>
          )
        }
      >
        {previewDoc && (
          <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-mono text-[11.5px] leading-relaxed text-slate-700 dark:bg-white/[0.03] dark:text-slate-300">
            {previewDoc.content}
          </div>
        )}
      </Modal>
    </div>
  );
}
