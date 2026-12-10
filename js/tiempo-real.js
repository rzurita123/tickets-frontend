/* Actualización en tiempo real (RF8): la Api avisa por SignalR que cambiaron los tickets. */
(function (App) {
  'use strict';

  const REINTENTO_MS = 10000;

  let conexion = null;
  let reintento = null;
  let refrescando = false;
  let pendiente = false;

  /** Vuelve a pedir los tickets; los avisos que llegan mientras tanto se juntan en una sola consulta. */
  async function refrescar() {
    pendiente = true;
    if (refrescando) return;
    refrescando = true;
    while (pendiente && App.auth.usuarioActual()) {
      pendiente = false;
      await App.store.actualizarTickets().catch(() => {});
    }
    refrescando = false;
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
    reintento = setTimeout(() => { if (c === conexion) iniciar(c); }, REINTENTO_MS);
  }

  function conectar() {
    // Sin la librería queda la consulta periódica de app.js.
    if (conexion || !window.signalR || !App.auth.token()) return;
    const c = new window.signalR.HubConnectionBuilder()
      .withUrl(App.config.apiUrl + '/hubs/tickets', { accessTokenFactory: () => App.auth.token(), withCredentials: false })
      .withAutomaticReconnect()
      .configureLogging(window.signalR.LogLevel.Warning)
      .build();
    c.on('ticketsCambiaron', refrescar);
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
