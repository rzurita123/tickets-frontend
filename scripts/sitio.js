/* Arma el sitio a publicar en sitio/ con la Api del entorno (API_URL). */
import { cpSync, rmSync, writeFileSync } from 'node:fs';

const apiUrl = process.env.API_URL || '';

rmSync('sitio', { recursive: true, force: true });
for (const ruta of ['index.html', 'css', 'js', 'assets']) {
  cpSync(ruta, 'sitio/' + ruta, { recursive: true });
}

writeFileSync('sitio/js/entorno.js', `/* Valores del entorno. */
(function (App) {
  'use strict';

  App.entorno = { apiUrl: ${JSON.stringify(apiUrl)} };
})(window.App = window.App || {});
`);
console.log('Sitio armado con la Api ' + (apiUrl || '(mismo origen)'));
