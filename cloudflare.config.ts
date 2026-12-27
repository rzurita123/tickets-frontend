import { defineConfig } from 'cf/config';

// Un Worker de solo archivos estáticos por entorno.
const NOMBRES: Record<string, string> = {
  produccion: 'tickets',
  develop: 'tickets-dev',
  testing: 'tickets-test',
};

export default defineConfig(({ mode }) => ({
  worker: {
    name: NOMBRES[mode ?? ''] ?? NOMBRES.develop,
    compatibilityDate: '2026-12-01',
  },
}));
