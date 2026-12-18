/* Consulta de tickets con filtros en la URL. */
(function (App) {
  'use strict';

  const U = App.util;
  const h = U.h;
  const D = App.dominio;

  const TAMANOS_PAGINA = ['15', '30', '50'];

  // Primero los cerrados.
  const ESTADOS_FILTRO = [
    { clave: 'CERRADO', texto: 'Cerrados', tono: 'verde', fn: (t) => t.estado === 'CERRADO' },
    { clave: 'en-curso', texto: 'Activos', fn: (t) => D.ESTADOS_ACTIVOS.includes(t.estado) },
    { clave: 'ABIERTO', texto: 'Abiertos', fn: (t) => t.estado === 'ABIERTO' },
    { clave: 'EN_PROCESO', texto: 'En curso', fn: (t) => t.estado === 'EN_PROCESO' },
    { clave: 'BLOQUEADO', texto: 'Bloqueados', tono: 'rojo', fn: (t) => t.estado === 'BLOQUEADO' },
    { clave: 'todos', texto: 'Todos', fn: () => true },
  ];

  const DEFECTOS = { estado: 'CERRADO', orden: 'recientes', cantidad: '15' };
  const FILTROS = ['loc', 'sis', 'cri', 'atiende'];

  App.vistas.tickets = function (ctx) {
    const S = App.store;
    const ui = App.ui;
    const C = App.comun;
    const u = ctx.usuario;
    const esCliente = u.rol === 'CLIENTE';
    const loc = esCliente ? S.nombre('localidades', u.localidadId) : null;
    // El operador arranca por lo que nadie tomó todavía.
    const esOperador = u.rol === 'OPERADOR';
    const defectos = esOperador ? { ...DEFECTOS, estado: 'ABIERTO' } : DEFECTOS;
    const q = Object.assign({}, defectos, ctx.query);
    const estadosFiltro = esOperador
      ? ['ABIERTO', 'EN_PROCESO', 'CERRADO', 'BLOQUEADO', 'todos'].map((clave) => ESTADOS_FILTRO.find((e) => e.clave === clave))
      : ESTADOS_FILTRO;
    if (!estadosFiltro.some((e) => e.clave === q.estado)) q.estado = defectos.estado;
    if (!C.ORDENES[q.orden]) q.orden = defectos.orden;
    if (!TAMANOS_PAGINA.includes(q.cantidad)) q.cantidad = defectos.cantidad;
    App.fechas.normalizar(q);
    const fechas = App.fechas.selector('f-fechas', () => q, cambiarFechas);
    function cambiarFechas(desde, hasta) {
      q.desde = desde;
      cambiar('hasta', hasta);
    }
    const conFecha = () => !!(q.desde || q.hasta);

    // ---- controles ----
    const inBuscar = h('input', { id: 'f-buscar', class: 'control', type: 'search', placeholder: 'Buscar por número o texto', 'aria-label': 'Buscar tickets', value: q.q || '' });
    const opcionesAtiende = [{ valor: 'sin', texto: 'Sin asignar' }];
    if (App.store.esOrmen(u)) opcionesAtiende.push({ valor: u.id, texto: 'Yo (' + u.nombre + ')' });
    S.operadores().filter((o) => o.id !== u.id).forEach((o) => opcionesAtiende.push({ valor: o.id, texto: o.nombre + (o.activo === false ? ' (usuario inactivo)' : '') }));

    const controles = {
      loc: !esCliente && ui.select({ id: 'f-loc', vacio: 'Todas las localidades', valor: q.loc, opciones: S.opcionesLocalidades() }),
      sis: ui.select({ id: 'f-sis', vacio: 'Todos', valor: q.sis, opciones: S.sistemas().map((s) => ({ valor: s.id, texto: s.nombre })) }),
      cri: ui.select({ id: 'f-cri', vacio: 'Todas', valor: q.cri, opciones: S.catalogo('criticidades').map((c) => ({ valor: c.id, texto: c.nombre })) }),
      atiende: !esCliente && ui.select({ id: 'f-atiende', vacio: 'Cualquiera', valor: q.atiende, opciones: opcionesAtiende }),
      orden: ui.select({ id: 'f-orden', valor: q.orden, opciones: Object.keys(C.ORDENES).map((k) => ({ valor: k, texto: C.ORDENES[k].texto })) }),
    };
    const ETIQUETAS = {
      loc: 'Localidad', sis: 'Sistema', cri: 'Criticidad', atiende: 'Atiende',
      orden: 'Orden',
    };

    // Filtros secundarios: se despliegan con el botón "Filtros".
    const filtros = h('div', { class: 'filtros filtros-grilla', id: 'panel-filtros', role: 'search', 'aria-label': 'Filtros de tickets' },
      Object.keys(controles).filter((k) => controles[k]).map((k) => ui.campo({ nombre: k, id: controles[k].id, etiqueta: ETIQUETAS[k], control: controles[k] })),
      ui.campo({ nombre: 'fechas', id: fechas.control.id, etiqueta: 'Fecha de creación', control: fechas.control }));
    const hayFiltros = () => conFecha() || FILTROS.some((k) => q[k] && controles[k]);
    filtros.hidden = !hayFiltros();
    const cuentaFiltros = h('span', { class: 'contador' });
    const btnFiltros = h('button', { type: 'button', class: 'btn btn-neutro', 'aria-controls': 'panel-filtros', 'aria-expanded': String(!filtros.hidden), onClick: () => {
      filtros.hidden = !filtros.hidden;
      btnFiltros.setAttribute('aria-expanded', String(!filtros.hidden));
    } }, ui.icono('filtro', 'i-sm'), 'Filtros', cuentaFiltros);
    const barraLista = h('div', { class: 'barra-lista' },
      h('div', { class: 'buscar-lista' }, ui.icono('buscar'), inBuscar),
      btnFiltros);

    const chips = h('div', { class: 'cola-pestanas', role: 'group', 'aria-label': 'Estado' });
    const activos = h('div', { class: 'filtros-activos' });
    const resultados = h('div', { 'aria-live': 'polite' });

    // ---- consulta a la Api ----
    // La Api aplica la visibilidad (RNF2): un cliente solo recibe los tickets de su localidad.
    function params(conEstado) {
      const p = new URLSearchParams();
      if (conEstado) p.set('estado', q.estado);
      if (q.q) p.set('texto', q.q);
      if (q.sis) p.set('sistema', q.sis);
      if (q.cri) p.set('criticidad', q.cri);
      const rango = App.fechas.limites(q);
      if (q.desde) p.set('desde', new Date(rango.desde).toISOString());
      if (q.hasta) p.set('hasta', new Date(rango.hasta).toISOString());
      if (!esCliente) {
        if (q.loc) p.set('localidadId', q.loc.replace(/^loc-/, ''));
        if (q.atiende) p.set('atiende', q.atiende.replace(/^u-/, ''));
      }
      return p;
    }

    function sincronizar() {
      const limpio = {};
      Object.keys(q).forEach((k) => { if (q[k] && q[k] !== defectos[k] && !(k === 'p' && Number(q[k]) <= 1)) limpio[k] = q[k]; });
      App.router.actualizarQuery(limpio);
    }

    function cambiar(k, v) {
      q[k] = v || '';
      if (k !== 'p') q.p = '';
      sincronizar();
      pintar(k === 'p' || k === 'cantidad');
    }

    let conteos = {};
    let secuencia = 0;

    function pintarChips() {
      U.vaciar(chips);
      estadosFiltro.forEach((e) => {
        chips.append(h('button', { type: 'button', 'aria-pressed': String(q.estado === e.clave), dataset: { tono: e.tono || null }, onClick: () => cambiar('estado', e.clave) },
          h('span', null, e.texto), h('span', { class: 'cuenta' }, U.formatoNumero(conteos[e.clave] || 0))));
      });
    }

    function pintarActivos() {
      const nFiltros = Number(conFecha()) + FILTROS.filter((k) => q[k] && controles[k]).length;
      cuentaFiltros.textContent = nFiltros || '';
      cuentaFiltros.hidden = !nFiltros;
      U.vaciar(activos);
      activos.hidden = !nFiltros && !q.q;
      const quitables = [];
      if (q.q) quitables.push(['q', 'Búsqueda: «' + q.q + '»']);
      FILTROS.forEach((k) => {
        if (!q[k] || !controles[k]) return;
        const opt = controles[k].options && Array.from(controles[k].options).find((o) => o.value === q[k]);
        quitables.push([k, ETIQUETAS[k] + ': ' + (opt ? opt.textContent : q[k].split('-').reverse().join('/'))]);
      });
      if (conFecha()) quitables.push(['fechas', 'Creación: ' + App.fechas.texto(q)]);
      quitables.forEach(([k, texto]) => activos.append(h('span', { class: 'chip-activo' }, texto,
        h('button', { type: 'button', 'aria-label': 'Quitar filtro ' + texto, onClick: () => {
          if (k === 'fechas') {
            cambiarFechas('', '');
            fechas.actualizar();
            return;
          }
          if (k === 'q') inBuscar.value = '';
          else controles[k].value = '';
          cambiar(k, '');
        } }, ui.icono('x', 'i-sm')))));
      if (quitables.length > 1) {
        activos.append(h('button', { type: 'button', class: 'enlace-boton chico', onClick: () => {
          inBuscar.value = '';
          FILTROS.forEach((k) => { if (controles[k]) controles[k].value = ''; q[k] = ''; });
          q.desde = q.hasta = '';
          fechas.actualizar();
          cambiar('q', '');
        } }, 'Limpiar filtros'));
      }
    }

    function pintarResultados(pagina) {
      U.vaciar(resultados);
      const lista = pagina.items.map((x) => S.ticketDesdeApi(Object.assign({ descripcion: '' }, x)));
      if (!lista.length) {
        resultados.append(ui.vacio({
          icono: 'buscar',
          titulo: conteos.todos || hayFiltros() || q.q ? 'No hay tickets con estos filtros' : 'Todavía no hay tickets',
        }));
        return;
      }
      const cols = esCliente
        ? ['numero', 'ticket', 'creador', 'estado', 'criticidad', 'duracion', 'actualizado']
        : ['numero', 'ticket', 'localidad', 'estado', 'criticidad', 'atiende', 'duracion', 'actualizado'];
      resultados.append(
        C.tablaTickets(lista, cols, { caption: 'Tickets' }),
        ui.paginador({
          total: pagina.total, pagina: pagina.pagina, porPagina: pagina.porPagina,
          tamanos: TAMANOS_PAGINA,
          alCambiarCantidad: (n) => cambiar('cantidad', n),
          alCambiar: (p) => cambiar('p', String(p)),
        }));
    }

    async function pintar(mantenerPaginador = false) {
      const mia = ++secuencia;
      pintarChips();
      pintarActivos();
      const listado = params(true);
      listado.set('orden', q.orden);
      listado.set('pagina', String(Math.max(1, Number(q.p) || 1)));
      listado.set('porPagina', q.cantidad);
      try {
        const token = App.auth.token();
        const [resumen, pagina] = await Promise.all([
          App.api.get('/api/tickets/resumen?' + params(false), token),
          App.api.get('/api/tickets/listado?' + listado, token),
        ]);
        if (mia !== secuencia) return; // llegó una respuesta más nueva
        conteos = resumen;
        pintarChips();
        // Medir al recibir los datos por si el usuario se desplazó durante la consulta.
        const anterior = mantenerPaginador && resultados.querySelector('.paginador');
        const posicion = anterior && anterior.getBoundingClientRect();
        pintarResultados(pagina);
        if (posicion && posicion.bottom > 0 && posicion.top < window.innerHeight) {
          const nuevo = resultados.querySelector('.paginador');
          if (nuevo) window.scrollBy(0, nuevo.getBoundingClientRect().top - posicion.top);
        }
      } catch (e) {
        if (mia !== secuencia) return;
        U.vaciar(resultados);
        resultados.append(ui.vacio({ icono: 'buscar', titulo: 'No se pudieron cargar los tickets. ' + (e.message || '') }));
      }
    }

    inBuscar.addEventListener('input', U.debounce(() => cambiar('q', inBuscar.value.trim()), 220));
    Object.keys(controles).forEach((k) => { if (controles[k]) controles[k].addEventListener('change', () => cambiar(k, controles[k].value)); });
    pintar();

    ctx.titulo(esCliente ? 'Tickets de ' + loc : 'Tickets');
    return h('div', { class: 'pila' },
      ui.cabecera({
        titulo: esCliente ? 'Tickets de ' + loc : 'Tickets',
      }),
      h('section', { class: 'cola', 'aria-label': 'Listado de tickets' },
        h('div', { class: 'cola-cabeza' }, chips, barraLista),
        filtros,
        activos,
        resultados));
  };
})(window.App = window.App || {});
