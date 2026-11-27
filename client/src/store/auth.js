import { create } from 'zustand';
import { api } from '../lib/api';

export const useAuth = create((set, get) => ({
  user: null,
  status: 'loading',
  bootstrapped: false,

  async bootstrap() {
    if (get().bootstrapped) return;
    try {
      const { user } = await api.get('/auth/me');
      set({ user, status: 'authenticated', bootstrapped: true });
    } catch (error) {
      set({ user: null, status: 'anonymous', bootstrapped: true });
    }
  },

  async login(payload) {
    const { user } = await api.post('/auth/login', payload);
    set({ user, status: 'authenticated', bootstrapped: true });
    return user;
  },

  async register(payload) {
    const { user } = await api.post('/auth/register', payload);
    set({ user, status: 'authenticated', bootstrapped: true });
    return user;
  },

  async logout() {
    await api.post('/auth/logout').catch(() => null);
    set({ user: null, status: 'anonymous' });
  },

  setUser(user) {
    set({ user, status: 'authenticated' });
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('lexperu:session-expired', () => {
    useAuth.setState({ user: null, status: 'anonymous', bootstrapped: true });
  });
}
