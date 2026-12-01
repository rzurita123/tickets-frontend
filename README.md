# tickets-frontend

Sistema de tickets para ORMEN.

## Despliegue

Cada push a `develop`, `release/**` o `main` publica el sitio en Cloudflare Workers como archivos estáticos:

| Rama | Entorno de GitHub | Worker |
| --- | --- | --- |
| `develop` | develop | `tickets-frontend-develop` |
| `release/**`, `hotfix/**` | testing | `tickets-frontend-testing` |
| `main` | produccion | `tickets-frontend` |

Cada entorno necesita la variable `API_URL` con la dirección de la Api en Azure. El repositorio necesita los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`.

Para probarlo localmente, con Node 24.22 o posterior:

```sh
npm ci
API_URL=https://... npm run sitio
npx cf deploy sitio --mode develop --dry-run
```
