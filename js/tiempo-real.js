/* Actualización en tiempo real (RF8): la Api avisa por SignalR que cambiaron los tickets o las soluciones. */
(function (App) {
  'use strict';

  const REINTENTO_MS = 10000;
  const ESPERAS_RECONEXION = [0, 2000, 10000, 30000];

  let conexion = null;
  let reintento = null;
  /** Vuelve a pedir una lista; los avisos que llegan mientras tanto se juntan en una sola consulta. */
  function agrupar(pedir) {
    let refrescando = false;
    let pendiente = false;
    return async function () {
      pendiente = true;
      if (refrescando) return;
      refrescando = true;
      while (pendiente && App.auth.usuarioActual()) {
        pendiente = false;
        await pedir().catch(() => {});
      }
      refrescando = false;
    };
  }

  const refrescarTickets = agrupar(() => App.store.actualizarTickets());
  const refrescarSoluciones = agrupar(() => App.store.actualizarSoluciones());

  const refrescarGrabaciones = () => window.dispatchEvent(new Event('grabacionesCambiaron'));

  function refrescar() {
    refrescarGrabaciones();
    refrescarTickets();
    refrescarSoluciones();
  }

  async function iniciar(c) {
    try {
      await c.start();
      refrescar(); // por lo que haya cambiado mientras no había conexión
    } catch {
      reintentar(c);
    }
  }

  function reintentar(c) {
    clearTimeout(reintento);
    reintento = setTimeout(() => { if (c === conexion && App.auth.usuarioActual()) iniciar(c); }, REINTENTO_MS);
  }

  function conectar() {
    // Sin la librería queda la consulta periódica de app.js.
    if (!window.signalR || !App.auth.token()) return;
    desconectar();
    const c = new window.signalR.HubConnectionBuilder()
      .withUrl(App.config.apiUrl + '/hubs/tickets', { accessTokenFactory: () => App.auth.token(), withCredentials: false })
      .withAutomaticReconnect({ nextRetryDelayInMilliseconds: (r) => (App.auth.usuarioActual() ? ESPERAS_RECONEXION[r.previousRetryCount] ?? null : null) })
      .configureLogging(window.signalR.LogLevel.Warning)
      .build();
    c.on('grabacionesCambiaron', refrescarGrabaciones);
    c.on('ticketsCambiaron', refrescarTickets);
    c.on('solucionesCambiaron', refrescarSoluciones);
    c.onreconnected(refrescar);
    c.onclose(() => { if (c === conexion) reintentar(c); });
    conexion = c;
    iniciar(c);
  }

  function desconectar() {
    clearTimeout(reintento);
    const c = conexion;
    conexion = null;
    if (c) c.stop().catch(() => {});
  }

  App.tiempoReal = { conectar, desconectar };
})(window.App = window.App || {});
