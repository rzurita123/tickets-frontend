import { defineConfig } from 'cf/config';

// Un Worker de solo archivos estáticos por entorno.
const NOMBRES: Record<string, string> = {
  produccion: 'tickets-frontend',
  develop: 'tickets-frontend-develop',
  testing: 'tickets-frontend-testing',
};

export default defineConfig(({ mode }) => ({
  worker: {
    name: NOMBRES[mode ?? ''] ?? NOMBRES.develop,
    compatibilityDate: '2026-12-01',
  },
}));
