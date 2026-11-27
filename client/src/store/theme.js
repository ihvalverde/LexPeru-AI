import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export function applyTheme(mode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.style.colorScheme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#0F172A' : '#F8FAFC');
}

const initialMode =
  typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light';

export const useTheme = create(
  persist(
    (set, get) => ({
      mode: initialMode,
      toggle: () => {
        const next = get().mode === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        set({ mode: next });
      },
      setMode: (mode) => {
        applyTheme(mode);
        set({ mode });
      },
    }),
    {
      name: 'lexperu-theme',
      onRehydrateStorage: () => (state) => {
        applyTheme(state?.mode || 'dark');
      },
    },
  ),
);
