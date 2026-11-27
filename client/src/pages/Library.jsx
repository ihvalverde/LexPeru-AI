import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { BookOpen, Eye, Filter, Search, Sparkles, X } from 'lucide-react';
import { api } from '../lib/api';
import { CODE_META, cn } from '../lib/utils';
import { Badge, Button, Card, EmptyState, Input, Modal, Select, Skeleton } from '../components/ui';

const CODES = [
  { value: '', label: 'Todas' },
  { value: 'CIVIL', label: 'Civil' },
  { value: 'PENAL', label: 'Penal' },
  { value: 'CONSTITUCION', label: 'Constitución' },
  { value: 'LABORAL', label: 'Laboral' },
  { value: 'OTROS', label: 'Otras normas' },
];

export default function Library() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [articles, setArticles] = useState([]);
  const [meta, setMeta] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    api
      .get('/legal/categories')
      .then((response) => setCategories(response.data || []))
      .catch(() => null);
  }, []);

  useEffect(() => {
    let active = true;
    if (page === 1) setLoading(true);
    else setLoadingMore(true);

    const params = new URLSearchParams({ page: String(page), limit: '12' });
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (code) params.set('code', code);
    if (category) params.set('category', category);

    api
      .get(`/legal/articles?${params.toString()}`)
      .then((response) => {
        if (!active) return;
        setArticles((previous) => (page === 1 ? response.data : [...previous, ...response.data]));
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
  }, [debouncedQuery, code, category, page]);

  const hasMore = meta ? page < meta.pages : false;
  const activeFilters = useMemo(() => {
    let count = 0;
    if (debouncedQuery) count += 1;
    if (code) count += 1;
    if (category) count += 1;
    return count;
  }, [debouncedQuery, code, category]);

  function clearFilters() {
    setQuery('');
    setCode('');
    setCategory('');
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-brand-900 via-brand-800 to-navy-950 p-6 text-white shadow-soft sm:p-8">
        <div className="pointer-events-none absolute inset-0">
          <div className="grid-pattern absolute inset-0 opacity-20" />
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl" />
        </div>
        <div className="relative">
          <Badge className="border-white/20 bg-white/10 text-brand-100">
            <BookOpen className="h-3 w-3" /> Base legal
          </Badge>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">Biblioteca legal peruana</h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-brand-100/80">
            Explora artículos del Código Civil, Penal, Constitución y normas laborales. Busca por
            número, concepto o palabra clave y revisa el texto referencial.
          </p>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar: despido, estafa, alimentos, art. 1969..."
                className="border-white/15 bg-white/95 pl-10 text-slate-900 placeholder:text-slate-400 focus:border-white dark:border-white/15 dark:bg-white/95 dark:text-slate-900"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <Select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="border-white/15 bg-white/95 text-slate-900 dark:border-white/15 dark:bg-white/95 dark:text-slate-900 sm:w-64"
            >
              <option value="">Todas las categorías</option>
              {categories.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {CODES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setCode(item.value);
                setPage(1);
              }}
              className={cn('chip shrink-0', code === item.value && 'chip-active')}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <Filter className="h-3.5 w-3.5" />
          {meta ? `${meta.total} artículos` : 'Cargando...'}
          {activeFilters > 0 && (
            <button type="button" onClick={clearFilters} className="font-semibold text-brand-600 dark:text-brand-300">
              Limpiar
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-44 w-full" />
          ))}
        </div>
      ) : articles.length ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {articles.map((article) => {
              const codeMeta = CODE_META[article.code] || CODE_META.OTROS;
              return (
                <Card
                  key={article.id}
                  className="group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-soft-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={codeMeta.className}>{codeMeta.label}</Badge>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {article.category?.name || 'Norma'}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-300 dark:text-slate-600">
                      {article.code === 'CONSTITUCION' ? 'Const.' : 'Art.'} {article.articleNumber}
                    </span>
                  </div>

                  <h2 className="mt-2.5 text-[14.5px] font-semibold leading-snug text-slate-900 dark:text-white">
                    {article.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-3 flex-1 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {article.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(article.keywords || []).slice(0, 4).map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9.5px] text-slate-500 dark:bg-white/5 dark:text-slate-400"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-3 dark:border-white/5">
                    <span className="truncate text-[10px] text-slate-400">
                      {article.source || 'Código peruano'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelected(article)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-300"
                    >
                      <Eye className="h-3.5 w-3.5" /> Ver texto
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={() => setPage((value) => value + 1)} loading={loadingMore}>
                Cargar más artículos
              </Button>
            </div>
          )}
        </>
      ) : (
        <Card>
          <EmptyState
            icon={Search}
            title="Sin resultados"
            description="Prueba con otro término o limpia los filtros para explorar toda la biblioteca."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            }
          />
        </Card>
      )}

      <div className="flex items-start gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4 text-[11px] leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-200/80">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Los textos son resumenes referenciales con fines informativos. Verifica siempre la versión
        oficial publicada en el diario El Peruano.
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${CODE_META[selected.code]?.label || 'Norma'} · ${selected.articleNumber}` : ''}
        description={selected?.title}
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge className={CODE_META[selected.code]?.className || CODE_META.OTROS.className}>
                {CODE_META[selected.code]?.label || 'Norma'}
              </Badge>
              {selected.category?.name && (
                <span className="text-[11px] font-medium text-slate-400">{selected.category.name}</span>
              )}
            </div>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              {selected.content}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(selected.keywords || []).map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-white/5 dark:text-slate-400"
                >
                  {keyword}
                </span>
              ))}
            </div>
            {selected.source && (
              <p className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                Fuente: {selected.source}
              </p>
            )}
            <p className="text-[11px] text-slate-400">
              Texto referencial. No constituye asesoría legal ni reemplaza la norma oficial.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
