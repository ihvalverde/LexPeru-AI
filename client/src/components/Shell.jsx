import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  FileText,
  LayoutDashboard,
  Library,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../store/auth';
import { cn } from '../lib/utils';
import { Avatar, Button, Logo } from './ui';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';

const NAV = [
  { to: '/app', label: 'Panel', icon: LayoutDashboard, end: true },
  { to: '/app/nuevo', label: 'Nuevo caso', icon: PlusCircle },
  { to: '/app/biblioteca', label: 'Biblioteca', icon: Library },
  { to: '/app/documentos', label: 'Documentos', icon: FileText },
  { to: '/app/ajustes', label: 'Ajustes', icon: Settings },
];

const TITLES = {
  '/app': 'Panel de control',
  '/app/nuevo': 'Nuevo caso',
  '/app/biblioteca': 'Biblioteca legal',
  '/app/documentos': 'Documentos',
  '/app/ajustes': 'Ajustes',
};

function SidebarLink({ item }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
          isActive
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'h-[18px] w-[18px] transition',
              isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200',
            )}
          />
          {item.label}
          {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-500" />}
        </>
      )}
    </NavLink>
  );
}

export default function Shell() {
  const user = useAuth((state) => state.user);
  const location = useLocation();

  const title =
    TITLES[location.pathname] ||
    (location.pathname.startsWith('/app/casos/') ? 'Detalle del caso' : 'LexPeru AI');

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200/70 bg-white/80 px-4 py-5 backdrop-blur-xl dark:border-white/5 dark:bg-[#070C16]/85 lg:flex">
        <Link to="/app" className="px-2">
          <Logo />
        </Link>

        <Button as={Link} to="/app/nuevo" className="mt-7 w-full" size="md">
          <Sparkles className="h-4 w-4" />
          Analizar mi caso
        </Button>

        <nav className="mt-6 flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <SidebarLink key={item.to} item={item} />
          ))}
        </nav>

        <div className="mt-4 rounded-2xl border border-brand-200/60 bg-gradient-to-br from-brand-50 to-white p-3.5 dark:border-brand-500/15 dark:from-brand-500/10 dark:to-transparent">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Orientación segura
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Basado en el Código Civil y Penal peruano. No reemplaza la asesoría de un abogado.
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-slate-200/70 p-2.5 dark:border-white/5">
          <Avatar name={user?.fullName} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">{user?.fullName}</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-white/5 dark:bg-[#050912]/80">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Link to="/app" className="lg:hidden">
                <Logo compact />
              </Link>
              <div className="hidden lg:block">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">LexPeru AI</p>
                <h1 className="text-[15px] font-semibold text-slate-900 dark:text-white">{title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button as={Link} to="/app/nuevo" variant="soft" size="sm" className="hidden sm:inline-flex">
                <PlusCircle className="h-4 w-4" />
                Nuevo caso
              </Button>
              <ThemeToggle />
              <UserMenu />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-7">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#070C16]/95 lg:hidden">
        <div className="safe-bottom mx-auto flex max-w-md items-stretch justify-between px-2 py-1.5">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition',
                    isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400',
                  )
                }
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
