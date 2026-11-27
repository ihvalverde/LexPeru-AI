import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../store/auth';
import { Button, Input, Logo } from '../components/ui';
import ThemeToggle from '../components/ThemeToggle';

const BENEFITS = [
  'Análisis jurídico preliminar en minutos',
  'Ruta procesal con plazos y autoridades',
  'Documentos legales descargables en PDF',
];

export default function Auth({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const login = useAuth((state) => state.login);
  const register = useAuth((state) => state.register);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/app';

  const [form, setForm] = useState({ fullName: '', email: '', password: '', dni: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Completa tu email y contraseña.');
      return;
    }
    if (isRegister && form.fullName.trim().length < 3) {
      setError('Ingresa tu nombre completo.');
      return;
    }
    if (isRegister && form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres, una letra y un número.');
      return;
    }
    if (isRegister && form.dni && !/^\d{8}$/.test(form.dni)) {
      setError('El DNI debe tener exactamente 8 dígitos.');
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await register({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
          ...(form.dni ? { dni: form.dni } : {}),
        });
        toast.success('Cuenta creada. Bienvenido a LexPeru AI.');
      } else {
        await login({ email: form.email.trim(), password: form.password });
        toast.success('Sesión iniciada.');
      }
      navigate(from, { replace: true });
    } catch (requestError) {
      const issue = requestError.details?.[0]?.message;
      const message = issue || requestError.message || 'No se pudo completar la operación.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-navy-950 p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute inset-0">
          <div className="grid-pattern absolute inset-0 opacity-20" />
          <div className="absolute -right-24 top-16 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl" />
          <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />
        </div>

        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
              <Scale className="h-5 w-5 text-white" />
            </span>
            <span>
              <span className="block text-base font-bold text-white">
                LexPeru <span className="text-brand-300">AI</span>
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-brand-200/70">
                Legal Intelligence
              </span>
            </span>
          </Link>
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-brand-100 backdrop-blur">
            <Sparkles className="h-3 w-3" /> Orientación legal inteligente
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-[38px]">
            El derecho peruano, explicado como si te lo contara un amigo.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-brand-100/75">
            LexPeru AI cruza tu relato con el Código Civil y Penal del Perú, identifica la vía
            procesal y te ayuda a preparar tus documentos.
          </p>

          <ul className="mt-8 space-y-3">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5 text-[13px] text-brand-50/90">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-[11px] text-brand-200/60">
          <ShieldCheck className="h-4 w-4" />
          Sesiones con cookies httpOnly y contraseñas cifradas con bcrypt.
        </div>
      </aside>

      <main className="relative flex min-h-screen flex-col justify-center px-5 py-10 sm:px-8">
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>
          <Link
            to="/"
            className="ml-auto hidden items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300 lg:inline-flex"
          >
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </Link>
          <ThemeToggle className="lg:ml-3" />
        </div>

        <div className="mx-auto w-full max-w-sm animate-fade-up">
          <div className="mb-7 text-center lg:text-left">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {isRegister ? 'Crea tu cuenta' : 'Bienvenido de vuelta'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {isRegister
                ? 'Empieza a analizar tu caso legal en minutos.'
                : 'Ingresa para continuar con tus casos y documentos.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="label" htmlFor="fullName">Nombre completo</label>
                <Input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  placeholder="Ej. Maria Fernanda Quispe"
                  value={form.fullName}
                  onChange={(event) => update('fullName', event.target.value)}
                />
              </div>
            )}

            <div>
              <label className="label" htmlFor="email">Correo electronico</label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
              />
            </div>

            <div>
              <label className="label" htmlFor="password">Contraseña</label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder={isRegister ? 'Mínimo 8 caracteres' : 'Tu contraseña'}
                  className="pr-11"
                  value={form.password}
                  onChange={(event) => update('password', event.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="label" htmlFor="dni">DNI (opcional)</label>
                <Input
                  id="dni"
                  name="dni"
                  inputMode="numeric"
                  maxLength={8}
                  placeholder="8 dígitos"
                  value={form.dni}
                  onChange={(event) => update('dni', event.target.value.replace(/\D/g, ''))}
                />
                <p className="mt-1.5 text-[11px] text-slate-400">Se usara para autocompletar tus documentos.</p>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {isRegister ? 'Crear cuenta gratis' : 'Iniciar sesión'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>

          </form>

          <p className="mt-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
            {isRegister ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
            <Link to={isRegister ? '/login' : '/register'} className="link">
              {isRegister ? 'Inicia sesión' : 'Regístrate gratis'}
            </Link>
          </p>

          <p className="mt-8 text-center text-[10.5px] leading-relaxed text-slate-400 dark:text-slate-500">
            Al continuar aceptas que LexPeru AI brinda orientación informativa y no constituye
            asesoría legal formal. Los datos se tratan de forma confidencial.
          </p>
        </div>
      </main>
    </div>
  );
}
