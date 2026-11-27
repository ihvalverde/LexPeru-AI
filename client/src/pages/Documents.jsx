import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Download,
  Eye,
  FileText,
  FolderOpen,
  PlusCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { api, downloadDocumentPdf } from '../lib/api';
import { DOCUMENT_LABEL, DOCUMENT_TYPES, formatDate, timeAgo, truncateText } from '../lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
} from '../components/ui';

const TYPE_TONE = {
  DEMANDA: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20',
  CARTA_NOTARIAL: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20',
  DENUNCIA: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20',
  SOLICITUD: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20',
  CARTA_RECLAMO: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20',
  RECURSO: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20',
  CONTRATO: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:border-teal-500/20',
  OTRO: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:border-slate-500/20',
};

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [preview, setPreview] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    if (page === 1) setLoading(true);
    else setLoadingMore(true);

    const params = new URLSearchParams({ page: String(page), limit: '12' });
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (type) params.set('type', type);

    api
      .get(`/documents?${params.toString()}`)
      .then((response) => {
        if (!active) return;
        setDocuments((previous) => (page === 1 ? response.data : [...previous, ...response.data]));
        setMeta(response.meta);
      })
      .catch((error) => {
        if (active) toast.error(error.message);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        setLoadingMore(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, type, page]);

  async function download(doc) {
    setDownloadingId(doc.id);
    try {
      await downloadDocumentPdf(doc.id, doc.title);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/documents/${confirmDelete.id}`);
      setDocuments((previous) => previous.filter((item) => item.id !== confirmDelete.id));
      setMeta((previous) => (previous ? { ...previous, total: Math.max(0, previous.total - 1) } : previous));
      toast.success('Documento eliminado.');
      setConfirmDelete(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  const hasMore = meta ? page < meta.pages : false;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge className="border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            <FileText className="h-3 w-3" /> Documentos
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Tus documentos legales
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Borradores generados por la IA a partir de tus casos. Revisalos antes de usarlos.
          </p>
        </div>
        <Button as={Link} to="/app" variant="outline" className="w-full sm:w-auto">
          <PlusCircle className="h-4 w-4" /> Ir a mis casos
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por título, referencia o contenido..."
              className="pl-10"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Select
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
            className="sm:w-60"
          >
            <option value="">Todos los tipos</option>
            {DOCUMENT_TYPES.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </Select>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>{meta ? `${meta.total} documentos` : 'Cargando...'}</span>
          {(type || debouncedQuery) && (
            <button
              type="button"
              onClick={() => {
                setType('');
                setQuery('');
                setPage(1);
              }}
              className="font-semibold text-brand-600 dark:text-brand-300"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </Card>

      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-[76px] w-full" />
          ))}
        </div>
      ) : documents.length ? (
        <>
          <div className="space-y-2.5">
            {documents.map((doc) => (
              <Card key={doc.id} className="p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-rose-50 to-rose-100 text-rose-600 dark:from-rose-500/10 dark:to-rose-500/5 dark:text-rose-300">
                    <FileText className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={TYPE_TONE[doc.type] || TYPE_TONE.OTRO}>
                        {DOCUMENT_LABEL[doc.type] || doc.type}
                      </Badge>
                      {doc.case && (
                        <Link
                          to={`/app/casos/${doc.case.id}`}
                          className="text-[10.5px] font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300"
                        >
                          {doc.case.reference}
                        </Link>
                      )}
                    </div>
                    <h2 className="mt-1 truncate text-[13px] font-semibold text-slate-900 dark:text-white">
                      {doc.title}
                    </h2>
                    <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                      {truncateText(doc.content.replace(/\s+/g, ' '), 110)}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Creado {timeAgo(doc.createdAt)} · {formatDate(doc.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button variant="ghost" size="sm" onClick={() => setPreview(doc)}>
                      <Eye className="h-3.5 w-3.5" /> Ver
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => download(doc)} loading={downloadingId === doc.id}>
                      {downloadingId !== doc.id && <Download className="h-3.5 w-3.5" />} PDF
                    </Button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(doc)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                      aria-label="Eliminar documento"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={() => setPage((value) => value + 1)} loading={loadingMore}>
                Cargar más documentos
              </Button>
            </div>
          )}
        </>
      ) : (
        <Card>
          <EmptyState
            icon={FolderOpen}
            title="Sin documentos"
            description="Genera un borrador desde el detalle de cualquiera de tus casos."
            action={
              <Button as={Link} to="/app">
                <PlusCircle className="h-4 w-4" /> Ir a mis casos
              </Button>
            }
          />
        </Card>
      )}

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.title}
        description={preview ? `${DOCUMENT_LABEL[preview.type] || preview.type} · ${formatDate(preview.createdAt)}` : ''}
        footer={
          preview && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10.5px] text-slate-400">Borrador generado con IA.</p>
              <Button onClick={() => download(preview)} loading={downloadingId === preview.id}>
                <Download className="h-4 w-4" /> Descargar PDF
              </Button>
            </div>
          )
        }
      >
        {preview && (
          <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-mono text-[11.5px] leading-relaxed text-slate-700 dark:bg-white/[0.03] dark:text-slate-300">
            {preview.content}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Eliminar documento"
        description="Esta acción no se puede deshacer."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              <Trash2 className="h-4 w-4" /> Eliminar
            </Button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          ¿Seguro que deseas eliminar <span className="font-semibold">{confirmDelete?.title}</span>?
        </p>
      </Modal>
    </div>
  );
}
