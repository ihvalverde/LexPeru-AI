import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../store/theme';
import { cn } from '../lib/utils';

export default function ThemeToggle({ className }) {
  const mode = useTheme((state) => state.mode);
  const toggle = useTheme((state) => state.toggle);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={mode === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={mode === 'dark' ? 'Modo claro' : 'Modo oscuro'}
      className={cn(
        'grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-brand-200',
        className,
      )}
    >
      {mode === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
