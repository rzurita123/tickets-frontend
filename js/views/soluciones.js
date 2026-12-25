/* Soluciones: catálogo, alta, edición y aprobación. */
(function (App) {
  'use strict';

  const U = App.util;
  const h = U.h;

  const PESTANAS = [
    { estado: 'APROBADA', texto: 'Aprobadas' },
    { estado: 'PENDIENTE', texto: 'Por aprobar', tono: 'dorado' },
    { estado: 'RECHAZADA', texto: 'Rechazadas', tono: 'rojo' },
  ];


  function origenTexto(s) {
    const S = App.store;
    if (s.ticketOrigenId) {
      const t = S.ticket(s.ticketOrigenId);
      return t ? 'De la resolución del ticket #' + t.numero : 'De la resolución de un ticket';
    }
    return 'Cargada sin ticket';
  }

  /** El administrador edita cualquiera; un operador, sólo la propia mientras está por aprobar. */
  const puedeEditar = (s, u) => u.rol === 'ADMINISTRADOR' || (s.estado === 'PENDIENTE' && s.creadaPorId === u.id);

  /** Fila del catálogo. */
  function filaSolucion(s, usos, u) {
    const S = App.store;
    const ui = App.ui;
    const autor = S.usuario(s.creadaPorId);
    const extra = s.palabrasClave.length > 3 ? s.palabrasClave.length - 3 : 0;
    const tr = h('tr', { class: 'clic' },
      ui.celda('Solución', h('div', { class: 'titulo-celda' },
        h('a', { href: '#/soluciones/' + s.id }, s.titulo),
        h('span', { class: 'sub' }, ui.clasificacion(s.sistemaId, s.subsistemaId))), 'sin-label'),
      ui.celda('Palabras clave', h('div', { class: 'chips' }, s.palabrasClave.slice(0, 3).map((p) => h('span', { class: 'palabra-clave' }, p)), extra ? h('span', { class: 'palabra-clave' }, '+' + extra) : null)),
      s.estado === 'APROBADA'
        ? ui.celda('Usos', usos ? U.plural(usos, 'vez', 'veces') : h('span', { class: 'suave' }, 'Sin usos'), 'numero')
        : ui.celda('Propuesta', [autor ? (autor.id === u.id ? 'Vos' : autor.nombre) : '—', h('span', { class: 'sub' }, U.relativo(s.creadaEn))]),
      ui.celda('Origen', origenTexto(s)),
      App.auth.puede('favoritos', u) ? ui.celda('', ui.botonFavorito('solucion', s.id, { etiqueta: s.titulo }), 'celda-fav derecha sin-label') : null);
    tr.addEventListener('click', (e) => { if (!e.target.closest('a, button')) App.router.ir('/soluciones/' + s.id); });
    return tr;
  }

  // ------------------------------------------------------------- Listado ---

  App.vistas.soluciones = function (ctx) {
    const S = App.store;
    const ui = App.ui;
    const u = ctx.usuario;
    const esAdmin = u.rol === 'ADMINISTRADOR';
    const q = Object.assign({ estado: 'APROBADA' }, ctx.query);
    if (!PESTANAS.some((p) => p.estado === q.estado)) q.estado = 'APROBADA';
    const usos = S.contarUsos();
    const todas = S.soluciones();

    const inBuscar = h('input', { id: 's-buscar', class: 'control', type: 'search', placeholder: 'Buscar por título, pasos o palabras clave', 'aria-label': 'Buscar soluciones reutilizables', value: q.q || '' });
    const selSis = ui.select({ id: 's-sis', vacio: 'Todos', valor: q.sis, opciones: [{ valor: 'general', texto: 'General (sin sistema)' }].concat(S.sistemas().map((s) => ({ valor: s.id, texto: s.nombre }))) });
    const selOrigen = ui.select({ id: 's-origen', vacio: 'Todos', valor: q.origen, opciones: [{ valor: 'ticket', texto: 'Desde un ticket' }, { valor: 'directa', texto: 'Cargadas sin ticket' }] });
    const selOrden = ui.select({ id: 's-orden', valor: q.orden || 'usos', opciones: [{ valor: 'usos', texto: 'Más aplicadas' }, { valor: 'recientes', texto: 'Más recientes' }, { valor: 'titulo', texto: 'Título (A-Z)' }] });
    const controles = { sis: selSis, origen: selOrigen };
    const ETIQUETAS = { sis: 'Sistema', origen: 'Origen' };

    // Buscador y filtros en una barra, como en Tickets.
    const filtros = h('div', { class: 'filtros filtros-grilla filtros-panel', id: 'panel-filtros-sol', role: 'search', 'aria-label': 'Filtros de soluciones reutilizables' },
      Object.keys(controles).map((k) => ui.campo({ nombre: k, id: controles[k].id, etiqueta: ETIQUETAS[k], control: controles[k] })));
    filtros.hidden = !(q.sis || q.origen);
    const cuentaFiltros = h('span', { class: 'contador' });
    const btnFiltros = h('button', { type: 'button', class: 'btn btn-neutro', 'aria-controls': 'panel-filtros-sol', 'aria-expanded': String(!filtros.hidden), onClick: () => {
      filtros.hidden = !filtros.hidden;
      btnFiltros.setAttribute('aria-expanded', String(!filtros.hidden));
    } }, ui.icono('filtro', 'i-sm'), 'Filtros', cuentaFiltros);
    const barraLista = h('div', { class: 'barra-lista' },
      h('div', { class: 'buscar-lista' }, ui.icono('buscar'), inBuscar),
      btnFiltros,
      h('label', { class: 'orden-lista', for: 's-orden' }, h('span', null, 'Ordenar'), selOrden));
    const activos = h('div', { class: 'filtros-activos' });

    const pestanas = h('div', { class: 'cola-pestanas', role: 'group', 'aria-label': 'Estado de las soluciones' });
    const resultados = h('div', { id: 'panel-soluciones', 'aria-live': 'polite' });

    function filtrar() {
      const n = U.normalizar(q.q || '');
      return todas.filter((s) =>
        s.estado === q.estado &&
        (!n || U.normalizar(s.titulo + ' ' + s.descripcion + ' ' + s.palabrasClave.join(' ')).indexOf(n) >= 0) &&
        (!q.sis || (q.sis === 'general' ? !s.sistemaId : s.sistemaId === q.sis)) &&
        (!q.origen || (q.origen === 'ticket' ? !!s.ticketOrigenId : !s.ticketOrigenId)));
    }

    function pintar() {
      U.vaciar(pestanas);
      PESTANAS.forEach((p) => {
        const n = todas.filter((s) => s.estado === p.estado).length;
        pestanas.append(h('button', { type: 'button', 'aria-pressed': String(q.estado === p.estado), dataset: { tono: p.tono || null }, onClick: () => cambiar('estado', p.estado) },
          h('span', null, p.texto), h('span', { class: 'cuenta' }, n)));
      });
      // Filtros activos, como etiquetas que se quitan.
      const nFiltros = Object.keys(controles).filter((k) => q[k]).length;
      cuentaFiltros.textContent = nFiltros || '';
      cuentaFiltros.hidden = !nFiltros;
      U.vaciar(activos);
      activos.hidden = !nFiltros && !q.q;
      const quitables = [];
      if (q.q) quitables.push(['q', 'Búsqueda: «' + q.q + '»']);
      Object.keys(controles).forEach((k) => {
        if (!q[k]) return;
        const opt = Array.from(controles[k].options).find((o) => o.value === q[k]);
        quitables.push([k, ETIQUETAS[k] + ': ' + (opt ? opt.textContent : q[k])]);
      });
      quitables.forEach(([k, texto]) => activos.append(h('span', { class: 'chip-activo' }, texto,
        h('button', { type: 'button', 'aria-label': 'Quitar filtro ' + texto, onClick: () => { if (k === 'q') inBuscar.value = ''; else controles[k].value = ''; cambiar(k, ''); } }, ui.icono('x', 'i-sm')))));
      if (quitables.length > 1) {
        activos.append(h('button', { type: 'button', class: 'enlace-boton chico', onClick: () => {
          inBuscar.value = '';
          Object.keys(controles).forEach((k) => { controles[k].value = ''; q[k] = ''; });
          cambiar('q', '');
        } }, 'Limpiar filtros'));
      }

      U.vaciar(resultados);
      const orden = q.orden || 'usos';
      const lista = filtrar().sort((a, b) =>
        orden === 'titulo' ? a.titulo.localeCompare(b.titulo, 'es')
          : orden === 'recientes' ? b.actualizadaEn.localeCompare(a.actualizadaEn)
            : (usos.get(b.id) || 0) - (usos.get(a.id) || 0) || a.titulo.localeCompare(b.titulo, 'es'));
      if (!lista.length) {
        resultados.append(ui.vacio({
          icono: 'libro',
          titulo: q.estado === 'PENDIENTE' ? 'No hay soluciones reutilizables por aprobar' : q.estado === 'RECHAZADA' ? 'No hay soluciones reutilizables rechazadas' : 'No hay soluciones reutilizables con estos filtros',
          // Este filtro compara el texto tal cual; la búsqueda por problema, palabra por palabra.
          accion: q.q ? h('a', { class: 'btn btn-primario', href: '#/soluciones/buscar?q=' + encodeURIComponent(q.q) }, ui.icono('buscar', 'i-sm'), 'Buscar por problema') : null,
        }));
        return;
      }
      const columnas = ['Solución', 'Palabras clave', q.estado === 'APROBADA' ? 'Usos' : 'Propuesta', 'Origen'];
      resultados.append(h('div', { class: 'tabla-envoltura' }, h('table', { class: 'tabla responsive' },
        h('caption', { class: 'sr-only' }, 'Soluciones reutilizables'),
        h('thead', null, h('tr', null,
          columnas.map((c) => h('th', { scope: 'col', class: c === 'Usos' ? 'numero' : null }, c)),
          App.auth.puede('favoritos', u) ? h('th', { scope: 'col' }, h('span', { class: 'sr-only' }, 'Favorito')) : null)),
        h('tbody', null, lista.map((s) => filaSolucion(s, usos.get(s.id) || 0, u))))));
    }

    function cambiar(k, v) {
      q[k] = v || '';
      const limpio = {};
      Object.keys(q).forEach((x) => { if (q[x] && !(x === 'estado' && q[x] === 'APROBADA') && !(x === 'orden' && q[x] === 'usos')) limpio[x] = q[x]; });
      App.router.actualizarQuery(limpio);
      pintar();
    }

    inBuscar.addEventListener('input', U.debounce(() => cambiar('q', inBuscar.value.trim()), 220));
    selSis.addEventListener('change', () => cambiar('sis', selSis.value));
    selOrigen.addEventListener('change', () => cambiar('origen', selOrigen.value));
    selOrden.addEventListener('change', () => cambiar('orden', selOrden.value));
    pintar();

    return h('div', { class: 'pila' },
      ui.cabecera({
        titulo: 'Soluciones reutilizables',
        acciones: [
          h('a', { class: 'btn btn-neutro', href: '#/soluciones/buscar' }, ui.icono('buscar', 'i-sm'), 'Buscar por problema'),
          h('a', { class: 'btn btn-primario', href: '#/soluciones/nueva' }, ui.icono('mas', 'i-sm'), esAdmin ? 'Nueva solución reutilizable' : 'Proponer solución reutilizable'),
        ],
      }),
      h('section', { class: 'cola cola-soluciones', 'aria-label': 'Soluciones reutilizables' },
        h('div', { class: 'cola-cabeza' }, pestanas, barraLista),
        filtros,
        activos,
        resultados));
  };

  // ------------------------------------------------------------- Detalle ---

  App.vistas.solucion = function (ctx) {
    const S = App.store;
    const ui = App.ui;
    const u = ctx.usuario;
    const s = S.solucion(ctx.params.id);
    if (!s) {
      return h('div', { class: 'card' }, h('h1', { id: 'titulo-pagina', tabindex: '-1', class: 'sr-only' }, 'Solución reutilizable no encontrada'),
        ui.vacio({ icono: 'libro', titulo: 'No encontramos la solución reutilizable', accion: h('a', { class: 'btn btn-primario', href: '#/soluciones' }, 'Ver las soluciones reutilizables') }));
    }
    ctx.titulo(s.titulo);
    const esAdmin = u.rol === 'ADMINISTRADOR';
    const usos = S.usosDeSolucion(s.id).sort((a, b) => b.cerradoEn.localeCompare(a.cerradoEn));
    const autor = S.usuario(s.creadaPorId);
    const revisor = S.usuario(s.revisadaPorId);
    const origen = s.ticketOrigenId ? S.ticket(s.ticketOrigenId) : null;

    async function aprobar() {
      const ok = await ui.confirmar({ titulo: 'Aprobar la solución reutilizable', mensaje: 'Se empieza a sugerir al cargar tickets parecidos.', textoConfirmar: 'Aprobar' });
      if (!ok) return;
      try {
        await S.aprobarSolucion(s.id, u);
        ui.toast('Solución reutilizable aprobada: desde ahora se sugiere.');
        ctx.refrescar({ enfocar: '#titulo-pagina' });
      } catch (e) { ui.mostrarError(e); }
    }

    function rechazar() {
      const motivo = h('textarea', { id: 'rechazo-motivo', class: 'control', rows: '3', placeholder: 'Por ejemplo: es demasiado general, conviene una solución por síntoma.' });
      const cuerpo = h('form', { class: 'pila', novalidate: true },
        ui.campo({ nombre: 'motivo', id: 'rechazo-motivo', etiqueta: 'Motivo del rechazo', requerido: true, control: motivo }));
      cuerpo.addEventListener('submit', (e) => e.preventDefault());
      ui.modal({
        titulo: 'Rechazar la solución reutilizable',
        antetitulo: s.titulo,
        cuerpo,
        acciones: [
          { texto: 'Cancelar' },
          {
            texto: 'Rechazar', clase: 'btn-peligro', icono: 'xCirculo', fn: async () => {
              try { await S.rechazarSolucion(s.id, u, motivo.value); } catch (e) {
                if (e.campos) { ui.mostrarErrores(cuerpo, e.campos); return false; }
                throw e;
              }
              ui.toast('Solución reutilizable rechazada.');
              ctx.refrescar({ enfocar: '#titulo-pagina' });
              return true;
            },
          },
        ],
      });
    }

    async function descartar() {
      const ok = await ui.confirmar({ titulo: 'Descartar la solución reutilizable', mensaje: 'Se elimina «' + s.titulo + '» y no se puede recuperar.', textoConfirmar: 'Descartar', peligro: true });
      if (!ok) return;
      try {
        await S.descartarSolucion(s.id, u);
        ui.toast('Solución reutilizable descartada.');
        App.router.ir('/soluciones?estado=PENDIENTE');
      } catch (e) { ui.mostrarError(e); }
    }

    // Columna principal
    const principal = h('div', { class: 'pila-lg' },
      h('section', { class: 'card pila', 'aria-labelledby': 'sec-pasos' },
        h('h2', { id: 'sec-pasos' }, 'Pasos a seguir'),
        ui.textoConImagenes(s.descripcion, s.adjuntos, { clase: 'pasos', grande: true })),
      h('section', { class: 'card pila-sm', 'aria-labelledby': 'sec-claves' },
        h('h2', { id: 'sec-claves' }, 'Palabras clave'),
        h('div', { class: 'chips' }, s.palabrasClave.map((p) => h('span', { class: 'palabra-clave' }, p)))),
      h('section', { class: 'card sin-padding', 'aria-labelledby': 'sec-usos' },
        h('div', { class: 'card-titulo', style: 'padding: 18px 22px 0' }, h('h2', { id: 'sec-usos' }, 'Resoluciones que la usaron'), h('span', { class: 'suave' }, U.plural(usos.length, 'ticket', 'tickets'))),
        usos.length
          ? App.comun.tablaTickets(usos.slice(0, 10), ['numero', 'ticket', 'localidad', 'cerrado'], { caption: 'Tickets resueltos con esta solución reutilizable' })
          : h('p', { class: 'chico suave', style: 'padding: 0 22px 18px' }, 'Sin usos todavía.')));

    // Lateral
    const lateral = h('aside', { class: 'pila' });
    if (s.estado === 'PENDIENTE') {
      lateral.append(esAdmin
        ? h('section', { class: 'card acento-dorado pila', 'aria-labelledby': 'sec-revision' },
          h('h2', { id: 'sec-revision' }, 'Revisión'),
          h('p', { class: 'chico suave' }, autor ? autor.nombre : '—', ' · ', U.relativo(s.creadaEn)),
          h('div', { class: 'acciones-ticket' },
            h('button', { type: 'button', class: 'btn btn-exito', onClick: aprobar }, ui.icono('checkCirculo', 'i-sm'), 'Aprobar'),
            h('a', { class: 'btn btn-neutro', href: '#/soluciones/' + s.id + '/editar?aprobar=1' }, ui.icono('editar', 'i-sm'), 'Editar y aprobar'),
            h('button', { type: 'button', class: 'btn btn-peligro', onClick: rechazar }, ui.icono('xCirculo', 'i-sm'), 'Rechazar')))
        : ui.aviso('Esperando aprobación.', null, 'borrador'));
      if (!esAdmin && puedeEditar(s, u)) {
        lateral.append(h('a', { class: 'btn btn-neutro', href: '#/soluciones/' + s.id + '/editar' }, ui.icono('editar', 'i-sm'), 'Editar'));
      }
    } else if (s.estado === 'RECHAZADA') {
      lateral.append(ui.aviso([h('strong', null, 'Rechazada'), ' por ', revisor ? revisor.nombre : '—', ' el ', U.fecha(s.revisadaEn), '. Motivo: ', s.motivoRechazo || '—'], 'rojo'));
    } else if (esAdmin) {
      lateral.append(h('a', { class: 'btn btn-neutro', href: '#/soluciones/' + s.id + '/editar' }, ui.icono('editar', 'i-sm'), 'Editar'));
    }
    if (s.creadaPorId === u.id && s.estado === 'PENDIENTE') {
      lateral.append(h('button', { type: 'button', class: 'btn btn-peligro', onClick: descartar }, ui.icono('xCirculo', 'i-sm'), 'Descartar'));
    }
    const datos = [
      ['Estado', ui.badgeSolucion(s.estado)],
      ['Sistema', s.sistemaId ? S.nombre('sistemas', s.sistemaId) : 'General'],
      ['Subsistema', s.subsistemaId ? S.nombre('subsistemas', s.subsistemaId) : '—'],
      ['Surgió de', origen ? h('a', { href: '#/tickets/' + origen.numero }, 'Resolución del ticket #' + origen.numero) : 'Cargada sin ticket'],
      [s.ticketOrigenId || s.estado !== 'APROBADA' ? 'Propuesta por' : 'Cargada por', autor ? autor.nombre : '—'],
      ['Fecha', U.fechaHora(s.creadaEn)],
      s.revisadaEn ? [s.estado === 'RECHAZADA' ? 'Rechazada por' : 'Aprobada por', revisor ? revisor.nombre : '—'] : null,
      s.revisadaEn ? ['Revisión', U.fechaHora(s.revisadaEn)] : null,
      s.estado === 'APROBADA' ? ['Usada', U.plural(usos.length, 'vez', 'veces')] : null,
    ].filter(Boolean);
    lateral.append(h('section', { class: 'card', 'aria-labelledby': 'sec-datos-sol' },
      h('h2', { id: 'sec-datos-sol', style: 'margin-bottom: 12px' }, 'Datos'),
      h('dl', { class: 'datos-lista' }, datos.map(([k, v]) => [h('dt', null, k), h('dd', null, v)]))));
    if (origen && S.puedeVerTicket(origen, u)) {
      lateral.append(h('section', { class: 'card pila-sm', 'aria-labelledby': 'sec-origen' },
        h('h2', { id: 'sec-origen' }, 'Resolución de origen'),
        h('a', { href: '#/tickets/' + origen.numero, class: 'fuerte' }, '#' + origen.numero + ' · ' + origen.titulo),
        h('p', { class: 'chico' }, U.truncar(origen.solucion ? origen.solucion.texto : '', 200))));
    }

    return h('div', { class: 'pila' },
      ui.cabecera({
        migas: [{ href: '#/soluciones' + (s.estado !== 'APROBADA' ? '?estado=' + s.estado : ''), texto: 'Soluciones' }, { texto: U.truncar(s.titulo, 40) }],
        titulo: s.titulo,
        acciones: ui.botonFavorito('solucion', s.id, { conTexto: true }),
      }),
      h('div', { class: 'dos-columnas' }, principal, lateral));
  };

  // ---------------------------------------------------------- Formulario ---

  App.vistas.solucionForm = function (ctx) {
    const S = App.store;
    const ui = App.ui;
    const u = ctx.usuario;
    const esAdmin = u.rol === 'ADMINISTRADOR';
    const existente = ctx.params.id ? S.solucion(ctx.params.id) : null;
    if (ctx.params.id && !existente) return App.vistas.noEncontrado(ctx);
    if (existente && !puedeEditar(existente, u)) return App.vistas.sinAcceso(ctx);
    const aprobarAlGuardar = esAdmin && !!existente && existente.estado === 'PENDIENTE' && ctx.query.aprobar === '1';
    const marcar = () => ctx.marcarSucio(true);

    const inTitulo = h('input', { id: 'sol-titulo', class: 'control', type: 'text', maxlength: '120', value: existente ? existente.titulo : '' });
    const selSis = ui.select({ id: 'sol-sistema', vacio: 'General (sirve para cualquier sistema)', valor: existente ? existente.sistemaId : '', opciones: S.sistemas(true).map((s) => ({ valor: s.id, texto: s.nombre })) });
    const selSub = h('select', { id: 'sol-subsistema', class: 'control' });
    function cargarSubs(valor) {
      U.vaciar(selSub);
      const subs = selSis.value ? S.subsistemasDe(selSis.value, true) : [];
      selSub.append(h('option', { value: '' }, selSis.value ? 'Todos los subsistemas' : 'Elegí primero el sistema'));
      subs.forEach((x) => selSub.append(h('option', { value: x.id }, x.nombre)));
      selSub.disabled = !selSis.value;
      selSub.value = valor && subs.some((x) => x.id === valor) ? valor : '';
    }
    cargarSubs(existente ? existente.subsistemaId : '');
    selSis.addEventListener('change', () => cargarSubs(''));
    // Las capturas se pegan dentro del texto.
    const editorDesc = ui.editorTexto({ id: 'sol-descripcion', filas: 9, etiqueta: 'Pasos a seguir', valor: existente ? existente.descripcion : '', adjuntos: existente ? existente.adjuntos : [], placeholder: '1. Primer paso…  2. Segundo paso…  Podés pegar capturas acá mismo.' });
    const inDesc = editorDesc.el;
    const palabras = ui.entradaPalabras({ id: 'sol-palabras', valor: existente ? existente.palabrasClave : [], alCambiar: () => { marcar(); probar(); } });
    const resumen = h('div');

    // Probador de palabras clave
    const inPrueba = h('textarea', { id: 'sol-prueba', class: 'control', rows: '3', placeholder: 'Por ejemplo: la impresora de la terminal 2 no imprime el comprobante' });
    const resultadoPrueba = h('div', { class: 'pila-sm', 'aria-live': 'polite' });
    function probar() {
      U.vaciar(resultadoPrueba);
      const texto = inPrueba.value.trim();
      const lista = palabras.valor();
      if (!texto) { resultadoPrueba.append(h('p', { class: 'chico suave' }, 'Escribí un problema de ejemplo.')); return; }
      const coinciden = App.sugerencias.palabrasClaveEn(texto, lista);
      resultadoPrueba.append(
        h('div', { class: 'chips' }, lista.length ? lista.map((x) => h('span', { class: ['palabra-clave', coinciden.includes(x) && 'coincide'] }, coinciden.includes(x) ? ui.icono('check', 'i-sm') : null, x)) : h('span', { class: 'chico suave' }, 'Todavía no hay palabras clave.')),
        h('p', { class: 'chico' }, coinciden.length
          ? 'Coinciden ' + U.plural(coinciden.length, 'palabra clave', 'palabras clave') + '.'
          : 'Ninguna palabra clave coincide.'));
    }
    inPrueba.addEventListener('input', U.debounce(probar, 200));
    probar();

    const form = h('form', { class: 'pila-lg', novalidate: true },
      resumen,
      h('section', { class: 'card pila' },
        ui.campo({ nombre: 'titulo', id: 'sol-titulo', etiqueta: 'Título', requerido: true, control: inTitulo }),
        h('div', { class: 'grid-2' },
          ui.campo({ nombre: 'sistemaId', id: 'sol-sistema', etiqueta: 'Sistema o servicio', opcional: true, control: selSis }),
          ui.campo({ nombre: 'subsistemaId', id: 'sol-subsistema', etiqueta: 'Subsistema', opcional: true, control: selSub })),
        ui.campo({ nombre: 'descripcion', id: 'sol-descripcion', etiqueta: 'Pasos a seguir', requerido: true, control: inDesc }),
        ui.campo({ nombre: 'palabrasClave', id: 'sol-palabras', etiqueta: 'Palabras clave', requerido: true, control: palabras.el })),
      h('div', { class: 'fila' },
        h('button', { type: 'submit', class: 'btn btn-primario btn-lg' }, ui.icono(aprobarAlGuardar ? 'checkCirculo' : 'check', 'i-sm'),
          aprobarAlGuardar ? 'Guardar y aprobar' : existente ? 'Guardar cambios' : esAdmin ? 'Guardar' : 'Proponer'),
        h('a', { class: 'btn btn-fantasma btn-lg', href: existente ? '#/soluciones/' + existente.id : '#/soluciones' }, 'Cancelar')));
    form.addEventListener('input', marcar);
    form.addEventListener('change', marcar);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const datos = { titulo: inTitulo.value, sistemaId: selSis.value, subsistemaId: selSub.value, descripcion: editorDesc.valor().texto, palabrasClave: palabras.valor(), adjuntos: editorDesc.valor().adjuntos };
      try {
        let s;
        if (aprobarAlGuardar) {
          await S.guardarSolucion(datos, u, existente.id);
          s = await S.aprobarSolucion(existente.id, u);
        } else {
          s = await S.guardarSolucion(datos, u, existente ? existente.id : null);
        }
        ctx.marcarSucio(false);
        ui.toast(aprobarAlGuardar ? 'Solución reutilizable aprobada: desde ahora se sugiere.' : existente ? 'Cambios guardados.' : esAdmin ? 'Solución reutilizable cargada.' : 'Solución reutilizable propuesta: queda por aprobar.');
        App.router.ir('/soluciones/' + s.id);
      } catch (err) {
        if (err.campos) ui.mostrarErrores(form, err.campos, resumen);
        else ui.mostrarError(err);
      }
    });

    const titulo = aprobarAlGuardar ? 'Revisar y aprobar' : existente ? 'Editar solución reutilizable' : esAdmin ? 'Nueva solución reutilizable' : 'Proponer solución reutilizable';
    ctx.titulo(titulo);
    return h('div', { class: 'pila' },
      ui.cabecera({
        migas: [{ href: '#/soluciones', texto: 'Soluciones' }, { texto: titulo }],
        titulo,
      }),
      h('div', { class: 'dos-columnas' }, form,
        h('aside', { class: 'pila' }, h('section', { class: 'card pila', 'aria-labelledby': 'sec-probar' },
          h('h2', { id: 'sec-probar' }, 'Probar las palabras clave'),
          ui.campo({ nombre: 'prueba', id: 'sol-prueba', etiqueta: 'Descripción de ejemplo', control: inPrueba }),
          resultadoPrueba))));
  };

  // ------------------------------------------------------------ Búsqueda ---

  App.vistas.buscarSoluciones = function (ctx) {
    const S = App.store;
    const ui = App.ui;
    const u = ctx.usuario;
    const esOperador = S.esOrmen(u);
    const q = Object.assign({}, ctx.query);

    const inTexto = h('textarea', { id: 'b-texto', class: 'control', rows: '3', maxlength: String(App.sugerencias.LARGO_MAXIMO), value: q.q || '', placeholder: 'Por ejemplo: la terminal muestra el mensaje de terminal bloqueada y no permite vender' });
    const selSis = ui.select({ id: 'b-sis', vacio: 'Cualquiera', valor: q.sis, opciones: S.sistemas().map((s) => ({ valor: s.id, texto: s.nombre })) });
    const selSub = h('select', { id: 'b-sub', class: 'control' });
    function cargarSubs(valor) {
      U.vaciar(selSub);
      const subs = selSis.value ? S.subsistemasDe(selSis.value) : [];
      selSub.append(h('option', { value: '' }, selSis.value ? 'Cualquiera' : 'Elegí primero el sistema'));
      subs.forEach((x) => selSub.append(h('option', { value: x.id }, x.nombre)));
      selSub.disabled = !selSis.value;
      selSub.value = valor && subs.some((x) => x.id === valor) ? valor : '';
    }
    cargarSubs(q.sub);
    const selLoc = ui.select({ id: 'b-loc', vacio: 'Cualquiera', valor: q.loc, opciones: S.opcionesLocalidades() });
    const selTipo = ui.select({ id: 'b-tipo', vacio: 'Cualquiera', valor: q.tp, opciones: S.catalogo('tiposProblema', true).filter((x) => x.id !== 'tp-nodef').map((x) => ({ valor: x.id, texto: x.nombre })) });
    const resultados = h('div', { class: 'sugerencias' });
    const estado = h('p', { class: 'chico suave', 'aria-live': 'polite' });

    function usar(r) {
      const usarParam = r.tipo === 'catalogo' ? 'catalogo:' + r.id : 'ticket:' + r.id;
      App.router.ir('/tickets/nuevo?' + U.buildQuery({ modo: 'resuelto', descripcion: inTexto.value.trim(), usar: usarParam, sis: selSis.value, sub: selSub.value, loc: selLoc.value }));
    }

    let pedido = 0; // sólo se muestra la respuesta de la última búsqueda

    async function buscar() {
      const actual = ++pedido;
      q.q = inTexto.value.trim();
      q.sis = selSis.value;
      q.sub = selSub.value;
      q.loc = selLoc.value;
      q.tp = selTipo.value;
      App.router.actualizarQuery({ q: q.q, sis: q.sis, sub: q.sub, loc: q.loc, tp: q.tp });
      if (!q.q) {
        U.vaciar(resultados);
        estado.textContent = 'Escribí cómo describe el problema la agencia.';
        return;
      }
      estado.textContent = 'Buscando…';
      let res;
      try {
        res = await App.sugerencias.buscarEnApi({ texto: q.q, sistemaId: q.sis, subsistemaId: q.sub, localidadId: q.loc, tipoProblemaId: q.tp, limite: 12 });
      } catch (e) {
        if (actual !== pedido) return;
        U.vaciar(resultados);
        estado.textContent = 'No se pudo buscar. ' + (e.message || '');
        return;
      }
      if (actual !== pedido) return;
      U.vaciar(resultados);
      if (!res.length) {
        estado.textContent = '';
        resultados.append(h('div', { class: 'card' }, ui.vacio({
          icono: 'buscar',
          titulo: 'No se encontraron soluciones relevantes',
          accion: esOperador ? h('a', { class: 'btn btn-primario', href: '#/tickets/nuevo?' + U.buildQuery({ descripcion: q.q, sis: q.sis, sub: q.sub, loc: q.loc }) }, ui.icono('mas', 'i-sm'), 'Crear ticket con esta descripción') : null,
        })));
        return;
      }
      estado.textContent = U.plural(res.length, 'resultado', 'resultados') + ', ordenados por relevancia y similitud.';
      res.forEach((r) => resultados.append(ui.tarjetaSugerencia(r, { alUsar: esOperador ? usar : null, textoUsar: 'Crear ticket cerrado con esta' })));
    }

    const buscarDiferido = U.debounce(buscar, 250);
    inTexto.addEventListener('input', buscarDiferido);
    selSis.addEventListener('change', () => { cargarSubs(''); buscar(); });
    [selSub, selLoc, selTipo].forEach((el) => el.addEventListener('change', buscar));
    const form = h('form', { class: 'card pila', role: 'search', 'aria-label': 'Buscar soluciones' },
      ui.campo({ nombre: 'q', id: 'b-texto', etiqueta: 'Descripción del problema', control: inTexto }),
      h('div', { class: 'grid-4' },
        ui.campo({ nombre: 'sis', id: 'b-sis', etiqueta: 'Sistema', opcional: true, control: selSis }),
        ui.campo({ nombre: 'sub', id: 'b-sub', etiqueta: 'Subsistema', opcional: true, control: selSub }),
        ui.campo({ nombre: 'loc', id: 'b-loc', etiqueta: 'Origen (localidad)', opcional: true, control: selLoc }),
        ui.campo({ nombre: 'tp', id: 'b-tipo', etiqueta: 'Tipo de problema', opcional: true, control: selTipo })),
      h('div', { class: 'fila', style: 'justify-content: flex-end' },
        h('button', { type: 'submit', class: 'btn btn-oscuro btn-lg' }, ui.icono('buscar', 'i-sm'), 'Buscar')));
    form.addEventListener('submit', (e) => { e.preventDefault(); buscar(); });
    buscar();

    return h('div', { class: 'pila' },
      ui.cabecera({
        migas: [{ href: '#/soluciones', texto: 'Soluciones' }, { texto: 'Buscar' }],
        titulo: 'Buscar una solución',
      }),
      form,
      estado,
      resultados);
  };
})(window.App = window.App || {});
