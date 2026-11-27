import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, FileText, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../store/auth';
import { cn } from '../lib/utils';
import { Avatar } from './ui';

export default function UserMenu() {
  const user = useAuth((state) => state.user);
  const logout = useAuth((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('touchstart', handlePointer);
    document.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('touchstart', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menú de usuario"
        className={cn(
          'flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 p-1 pr-2 text-left transition hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/10',
          open && 'border-brand-300 ring-4 ring-brand-500/10 dark:border-brand-500/40',
        )}
      >
        <Avatar name={user?.fullName} />
        <span className="hidden min-w-0 md:block">
          <span className="block max-w-[150px] truncate text-[12px] font-semibold text-slate-800 dark:text-slate-100">
            {user?.fullName}
          </span>
          <span className="block max-w-[150px] truncate text-[10px] text-slate-400">{user?.email}</span>
        </span>
        <ChevronDown
          className={cn(
            'hidden h-3.5 w-3.5 text-slate-400 transition md:block',
            open && 'rotate-180 text-brand-600 dark:text-brand-300',
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Opciones de usuario"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-soft-lg backdrop-blur-xl animate-fade-up dark:border-white/10 dark:bg-[#0B1220]/95"
        >
          <div className="border-b border-slate-200/70 px-3 py-2.5 dark:border-white/10 md:hidden">
            <p className="truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">{user?.fullName}</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>

          <Link
            role="menuitem"
            to="/app/ajustes"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <Settings className="h-4 w-4 text-slate-400" />
            Mis datos y ajustes
          </Link>
          <Link
            role="menuitem"
            to="/app/documentos"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <FileText className="h-4 w-4 text-slate-400" />
            Mis documentos
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 dark:text-rose-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
