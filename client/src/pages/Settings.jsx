import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Calendar,
  Download,
  Info,
  Lock,
  LogOut,
  Mail,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
  User,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../store/auth';
import { useTheme } from '../store/theme';
import { formatDate } from '../lib/utils';
import { Avatar, Button, Card, Input } from '../components/ui';

export default function Settings() {
  const user = useAuth((state) => state.user);
  const setUser = useAuth((state) => state.setUser);
  const logout = useAuth((state) => state.logout);
  const navigate = useNavigate();
  const mode = useTheme((state) => state.mode);
  const setMode = useTheme((state) => state.setMode);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    dni: user?.dni || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [installEvent, setInstallEvent] = useState(null);

  useEffect(() => {
    const handler = (event) => {
      event.preventDefault();
      setInstallEvent(event);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (form.fullName.trim().length < 3) {
      toast.error('Ingresa tu nombre completo.');
      return;
    }
    if (form.dni && !/^\d{8}$/.test(form.dni)) {
      toast.error('El DNI debe tener 8 dígitos.');
      return;
    }
    if (form.phone.trim() && !/^\+?[0-9][0-9\s()-]{5,19}$/.test(form.phone.trim())) {
      toast.error('Teléfono inválido. Usa un número de 6 a 20 dígitos.');
      return;
    }
    setSaving(true);
    try {
      const response = await api.patch('/auth/me', {
        fullName: form.fullName.trim(),
        dni: form.dni || null,
        phone: form.phone.trim() || null,
      });
      setUser(response.user);
      toast.success('Perfil actualizado.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  async function installApp() {
    if (!installEvent) {
      toast('Abre el menu del navegador y elige "Instalar aplicación".', {
        icon: <Info className="h-4 w-4 text-brand-400" />,
      });
      return;
    }
    installEvent.prompt();
    const choice = await installEvent.userChoice.catch(() => null);
    if (choice?.outcome === 'accepted') toast.success('LexPeru AI instalado.');
    setInstallEvent(null);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Ajustes</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Administra tu perfil, apariencia y seguridad.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-200/70 bg-gradient-to-br from-brand-50/70 to-transparent px-5 py-5 dark:border-white/5 dark:from-brand-500/10 sm:flex-row sm:items-center sm:px-6">
          <Avatar name={user?.fullName} className="h-14 w-14 text-base" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-white">{user?.fullName}</h2>
            <p className="truncate text-[12px] text-slate-500 dark:text-slate-400">{user?.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-400">
                <Calendar className="h-3 w-3" /> Miembro desde {formatDate(user?.createdAt)}
              </span>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" /> Cerrar sesión
          </Button>
        </div>

        <form onSubmit={saveProfile} className="p-5 sm:p-6">
          <h3 className="flex items-center gap-2 text-[14px] font-semibold text-slate-900 dark:text-white">
            <User className="h-4 w-4 text-brand-500" /> Datos personales
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="fullName">Nombre completo</label>
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(event) => update('fullName', event.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="dni">DNI</label>
              <Input
                id="dni"
                inputMode="numeric"
                maxLength={8}
                placeholder="8 dígitos"
                value={form.dni}
                onChange={(event) => update('dni', event.target.value.replace(/\D/g, ''))}
              />
            </div>
            <div>
              <label className="label" htmlFor="phone">Teléfono</label>
              <Input
                id="phone"
                placeholder="+51 999 999 999"
                value={form.phone}
                onChange={(event) => update('phone', event.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Correo electronico</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input value={user?.email || ''} disabled className="pl-10 opacity-70" />
              </div>
              <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-slate-400">
                <Lock className="h-3 w-3" /> El email no puede modificarse en esta versión.
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button type="submit" loading={saving}>Guardar cambios</Button>
          </div>
        </form>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">Apariencia</h3>
          <p className="mt-0.5 text-[11.5px] text-slate-400">Tu preferencia se guarda en este dispositivo.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { value: 'light', label: 'Modo claro', icon: Sun, description: 'Ideal para ambientes iluminados' },
              { value: 'dark', label: 'Modo oscuro', icon: Moon, description: 'Menos fatiga visual' },
            ].map((option) => {
              const Icon = option.icon;
              const active = mode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMode(option.value)}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10'
                      : 'border-slate-200/80 hover:border-brand-300 dark:border-white/10 dark:hover:border-brand-500/40'
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-lg ${
                      active
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[12.5px] font-semibold text-slate-800 dark:text-slate-100">
                      {option.label}
                    </span>
                    <span className="block text-[10.5px] text-slate-400">{option.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="flex items-center gap-2 text-[14px] font-semibold text-slate-900 dark:text-white">
            <Smartphone className="h-4 w-4 text-brand-500" /> Aplicación
          </h3>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
            Instala LexPeru AI en tu celular o escritorio para acceso rápido y modo offline.
          </p>
          <Button variant="outline" className="mt-3 w-full" onClick={installApp}>
            <Download className="h-4 w-4" /> Instalar PWA
          </Button>
          <div className="mt-3 flex items-center justify-between text-[10.5px] text-slate-400">
            <span>Versión</span>
            <span className="font-semibold">1.0.0</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-slate-400">
            <span>Motor IA</span>
            <span className="font-semibold">Gemini + fallback</span>
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="flex items-center gap-2 text-[14px] font-semibold text-slate-900 dark:text-white">
          <ShieldCheck className="h-4 w-4 text-emerald-500" /> Seguridad y privacidad
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            ['Sesiones', 'Access y refresh tokens en cookies httpOnly.'],
            ['Contraseñas', 'Cifradas con bcrypt (10 rondas).'],
            ['Datos', 'Acceso restringido por usuario a casos y documentos.'],
          ].map(([title, description]) => (
            <div key={title} className="rounded-xl border border-slate-200/70 p-3.5 dark:border-white/5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">{description}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex items-start gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4 text-[11px] leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-200/80">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        LexPeru AI es una herramienta de orientación legal informativa. No sustituye la asesoría de
        un abogado habilitado ni garantiza resultados judiciales.
      </div>
    </div>
  );
}
