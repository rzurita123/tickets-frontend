/* Barra superior con navegación por rol y menú del usuario. */
(function (App) {
  'use strict';

  const U = App.util;
  const h = U.h;
  const fmtFechaHeader = new Intl.DateTimeFormat('es-UY', { weekday: 'long', day: 'numeric', month: 'long' });

  function fechaHeader() {
    const ahora = new Date();
    return h('time', { class: 'fecha-header', datetime: ahora.toISOString().slice(0, 10) }, U.capitalizar(fmtFechaHeader.format(ahora).replace(',', '')));
  }

  function navegacion(u) {
    const S = App.store;
    const empieza = (p) => (r) => r === p || r.indexOf(p + '/') === 0;
    if (u.rol === 'CLIENTE') {
      return [
        // El detalle de un ticket del cliente marca Inicio.
        { href: '#/', texto: 'Inicio', icono: 'inicio', activo: (r) => r === '/' || (empieza('/tickets')(r) && r !== '/tickets/nuevo') },
        { href: '#/estadisticas', texto: 'Estadísticas', icono: 'grafico', activo: empieza('/estadisticas') },
        { href: '#/tickets/nuevo', texto: 'Crear ticket', icono: 'mas', activo: (r) => r === '/tickets/nuevo', soloMovil: true },
        { href: '#/buscar', texto: 'Buscar', icono: 'buscar', activo: (r) => r === '/buscar', soloMovil: true },
      ];
    }
    if (u.rol === 'OPERADOR') {
      const sinAsignar = S.ticketsVisibles(u).filter((t) => App.dominio.ESTADOS_ACTIVOS.includes(t.estado) && !t.operadorId).length;
      return [
        { href: '#/', texto: 'Inicio', icono: 'inicio', activo: (r) => r === '/' },
        { href: '#/tickets', texto: 'Tickets', icono: 'lista', activo: (r) => empieza('/tickets')(r) && r !== '/tickets/nuevo', contador: sinAsignar, contadorTitulo: U.plural(sinAsignar, 'ticket abierto', 'tickets abiertos') },
        { href: '#/soluciones', texto: 'Soluciones', icono: 'libro', activo: empieza('/soluciones') },
        { href: '#/tickets/nuevo', texto: 'Crear ticket', icono: 'mas', activo: (r) => r === '/tickets/nuevo', soloMovil: true },
        { href: '#/buscar', texto: 'Buscar', icono: 'buscar', activo: (r) => r === '/buscar', soloMovil: true },
      ];
    }
    const pendientes = S.soluciones({ estado: 'PENDIENTE' }).length;
    return [
      { href: '#/', texto: 'Inicio', icono: 'inicio', activo: (r) => r === '/' },
      { href: '#/estadisticas', texto: 'Estadísticas', icono: 'grafico', activo: empieza('/estadisticas') },
      { href: '#/soluciones', texto: 'Soluciones', icono: 'libro', activo: empieza('/soluciones'), contador: pendientes, contadorTitulo: U.plural(pendientes, 'solución reutilizable por aprobar', 'soluciones reutilizables por aprobar') },
      { href: '#/tickets', texto: 'Tickets', icono: 'lista', activo: empieza('/tickets') },
      { href: '#/auditoria', texto: 'Auditoría', icono: 'escudo', activo: empieza('/auditoria') },
      { href: '#/tickets/nuevo', texto: 'Crear ticket', icono: 'mas', activo: (r) => r === '/tickets/nuevo', soloMovil: true },
      { href: '#/buscar', texto: 'Buscar', icono: 'buscar', activo: (r) => r === '/buscar', soloMovil: true },
    ];
  }

  function enlaceNav(item, ruta, movil) {
    const activo = item.activo(ruta);
    const tecla = { '#/tickets': 'T', '#/tickets/nuevo': 'N', '#/buscar': 'B' }[item.href];
    return h('a', { href: item.href, 'aria-current': activo ? 'page' : null,
      title: tecla && item.texto + ' (Alt + ' + tecla + ')', 'aria-keyshortcuts': tecla && 'Alt+' + tecla },
      movil ? App.ui.icono(item.icono) : null,
      item.texto,
      item.contador ? h('span', { class: 'contador', title: item.contadorTitulo }, h('span', { 'aria-hidden': 'true' }, item.contador), h('span', { class: 'sr-only' }, ' (' + item.contadorTitulo + ')')) : null);
  }

  function marca() {
    return h('a', { class: 'marca', href: '#/', 'aria-label': 'ORMEN · Sistema de tickets, ir al inicio' },
      h('img', { class: 'marca-logo', src: 'assets/logo-ormen.png', alt: '' }),
      h('span', { class: 'marca-sep', 'aria-hidden': 'true' }),
      h('span', { class: 'marca-sistema', 'aria-hidden': 'true' }, 'Sistema de tickets'));
  }

  function cerrarMenus(excepto) {
    U.$$('[data-menu-boton]').forEach((b) => {
      if (b === excepto) return;
      b.setAttribute('aria-expanded', 'false');
      const m = document.getElementById(b.getAttribute('aria-controls'));
      if (m) m.hidden = true;
    });
  }

  function botonMenu(boton, menu) {
    boton.setAttribute('data-menu-boton', '');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', menu.id);
    menu.hidden = true;
    boton.addEventListener('click', (e) => {
      e.stopPropagation();
      const abrir = menu.hidden;
      cerrarMenus(boton);
      menu.hidden = !abrir;
      boton.setAttribute('aria-expanded', String(abrir));
      if (abrir) {
        const primero = U.$('a, button', menu);
        if (primero && boton.classList.contains('boton-usuario')) primero.focus();
      }
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a, button')) cerrarMenus(); });
  }

  function mostrarAtajos(u) {
    function fila(accion, modificador, tecla, detalle) {
      return h('div', { class: 'atajo-fila' },
        h('div', null, h('strong', null, accion), detalle && h('p', { class: 'chico suave' }, detalle)),
        h('span', null, h('kbd', null, modificador), ' + ', h('kbd', null, tecla)));
    }
    App.ui.modal({
      titulo: 'Atajos de teclado',
      cuerpo: [
        h('div', { class: 'atajos-lista' },
          App.auth.puede('tickets.crear', u) && fila('Crear ticket', 'Alt', 'N'),
          fila(u.rol === 'CLIENTE' ? 'Buscar tickets' : 'Buscar tickets o soluciones', 'Alt', 'B'),
          fila('Ir al listado de tickets', 'Alt', 'T'),
          App.auth.puede('borradores', u) && fila('Guardar borrador', 'Ctrl', 'S', 'Al crear un ticket o continuar un borrador.')),
      ],
      acciones: [{ texto: 'Entendido', clase: 'btn-primario' }],
    });
  }

  function menuUsuario(u) {
    const S = App.store;
    const detalle = u.rol === 'CLIENTE' ? S.nombre('localidades', u.localidadId) : u.cargo || App.ui.nombreRol(u);
    const boton = h('button', { type: 'button', class: 'boton-usuario', 'aria-haspopup': 'true', 'aria-label': 'Menú de ' + u.nombre },
      App.ui.avatar(u),
      h('span', { class: 'datos' }, h('span', { class: 'nombre' }, u.nombre), h('span', { class: 'rol' }, App.ui.nombreRol(u) + ' · ' + detalle)),
      App.ui.icono('abajo', 'i-sm'));
    const menu = h('div', { class: 'menu', id: 'menu-usuario' },
      u.email && h('div', { class: 'menu-cabecera chico suave' }, u.email),
      u.rol === 'ADMINISTRADOR' ? h('a', { href: '#/catalogos' }, App.ui.icono('capas'), 'Catálogos') : null,
      h('a', { href: '#/correos' }, App.ui.icono('correo'), 'Correos enviados'),
      h('button', { type: 'button', 'aria-haspopup': 'dialog', onClick: () => {
        cerrarMenus();
        boton.focus();
        mostrarAtajos(u);
      } }, App.ui.icono('info'), 'Atajos de teclado'),
      h('button', { type: 'button', onClick: () => { App.auth.salir(); App.router.ir('/ingresar', { reemplazar: true }); } }, App.ui.icono('usuarios'), 'Cambiar de usuario'),
      h('button', { type: 'button', onClick: () => { App.auth.salir(); App.ui.toast('Cerraste la sesión.'); App.router.ir('/ingresar', { reemplazar: true }); } }, App.ui.icono('salir'), 'Cerrar sesión'));
    botonMenu(boton, menu);
    return h('div', { class: 'desplegable' }, boton, menu);
  }

  /** Buscador general: tickets para todos y, para ORMEN, también soluciones. */
  function buscadorGlobal(u, ctx) {
    const texto = u.rol === 'CLIENTE' ? 'Buscar tickets' : 'Buscar tickets o soluciones';
    const input = h('input', { type: 'search', placeholder: texto, 'aria-label': texto, title: texto + ' (Alt + B)',
      'aria-keyshortcuts': 'Alt+B', value: ctx.ruta === '/buscar' ? ctx.query.q || '' : '' });
    const form = h('form', { class: 'buscador-barra solo-escritorio', role: 'search' }, App.ui.icono('buscar', 'i-sm'), input);
    form.addEventListener('submit', (e) => { e.preventDefault(); App.buscar.ir(input.value); });
    return form;
  }

  function barra(u, ctx) {
    const ruta = ctx.ruta;
    const interior = h('div', { class: 'contenedor barra-interior' }, marca(), fechaHeader());
    if (!u) {
      interior.append(h('div', { class: 'barra-acciones' }, h('a', { class: 'btn btn-primario btn-sm', href: '#/ingresar' }, 'Ingresar')));
      return h('header', { class: 'barra' }, interior);
    }
    const items = navegacion(u);
    interior.append(h('nav', { class: 'nav', 'aria-label': 'Principal' }, items.filter((i) => !i.soloMovil).map((i) => enlaceNav(i, ruta))), buscadorGlobal(u, ctx));
    const acciones = h('div', { class: 'barra-acciones' });
    // «Crear ticket» está siempre en la barra.
    if (App.auth.puede('tickets.crear', u) && ruta !== '/tickets/nuevo') {
      acciones.append(h('a', { class: 'btn btn-primario btn-sm solo-escritorio', href: '#/tickets/nuevo',
        title: 'Crear ticket (Alt + N)', 'aria-keyshortcuts': 'Alt+N' }, App.ui.icono('mas', 'i-sm'), 'Crear ticket'));
    }
    acciones.append(menuUsuario(u));
    const movil = h('nav', { class: 'menu-movil', id: 'menu-movil', 'aria-label': 'Principal' }, items.map((i) => enlaceNav(i, ruta, true)));
    const botonMovil = h('button', { type: 'button', class: 'btn btn-fantasma btn-icono boton-menu', 'aria-label': 'Abrir el menú' }, App.ui.icono('menu'));
    botonMenu(botonMovil, movil);
    acciones.append(botonMovil);
    interior.append(acciones);
    return h('header', { class: 'barra' }, interior, movil);
  }

  function montar(nodo, info) {
    const app = document.getElementById('app');
    U.vaciar(app);
    if (info.def && info.def.sinMarco) {
      app.append(nodo);
      return;
    }
    const main = h('main', { id: 'contenido', class: 'main', tabindex: '-1' }, h('div', { class: 'contenedor' }, nodo));
    const saltar = h('button', { type: 'button', class: 'skip-link', onClick: () => { const t = document.getElementById('titulo-pagina') || main; t.focus(); } }, 'Saltar al contenido');
    app.append(saltar, barra(info.usuario, info.ctx), main);
  }

  // Cerrar menús al hacer clic afuera o con Escape.
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.desplegable, .menu-movil')) cerrarMenus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const abierto = U.$$('[data-menu-boton][aria-expanded="true"]')[0];
    if (abierto) { cerrarMenus(); abierto.focus(); }
  });

  function enfocarBuscador() {
    const input = Array.from(document.querySelectorAll('.buscador-barra input, #buscar-todo'))
      .find((el) => el.getClientRects().length);
    if (!input) return false;
    input.focus();
    input.select();
    return true;
  }

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || e.shiftKey || e.metaKey || e.ctrlKey === e.altKey) return;
    const tecla = e.key.toLowerCase();
    if (e.ctrlKey ? tecla !== 's' : !['n', 'b', 't'].includes(tecla)) return;
    if (document.querySelector('.modal-fondo') || !document.getElementById('contenido')) return;
    const usuario = App.auth.usuarioActual();
    if (!usuario) return;

    if (tecla === 's') {
      const guardar = document.getElementById('guardar-borrador');
      if (!guardar || !App.auth.puede('borradores', usuario)) return;
      e.preventDefault();
      if (e.repeat || guardar.disabled) return;
      guardar.click();
      return;
    }

    if (tecla === 'n' && !App.auth.puede('tickets.crear', usuario)) return;
    e.preventDefault();
    if (e.repeat) return;
    cerrarMenus();
    const ruta = App.router.actual.ruta;
    if (tecla === 'b' && enfocarBuscador()) return;
    const destino = { n: '/tickets/nuevo', t: '/tickets', b: '/buscar' }[tecla];
    if (ruta !== destino) App.router.ir(destino);
  });

  App.layout = { montar };
})(window.App = window.App || {});
