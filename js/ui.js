/* Componentes de interfaz reutilizables. */
(function (App) {
  'use strict';

  const U = App.util;
  const h = U.h;

  // ------------------------------------------------------------- Iconos ---

  const ICONOS = {
    inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9"/>',
    ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v2M14 11v2M14 16v2"/>',
    lista: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    borrador: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    editar: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
    circulo: '<circle cx="12" cy="12" r="7.5"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    estrella: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
    pausa: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    recorrido: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="18" r="2"/><path d="M7 6h5a5 5 0 0 1 5 5M17 13a5 5 0 0 1-5 5H7"/>',
    elevar: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    checkCirculo: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    xCirculo: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    usuarioMas: '<circle cx="10" cy="8" r="4"/><path d="M2 21a8 8 0 0 1 14-5.3"/><path d="M19 15v6M16 18h6"/>',
    asignar: '<circle cx="10" cy="8" r="4"/><path d="M2 21a8 8 0 0 1 13.5-5.8"/><path d="m15.5 18.5 2 2 4-4"/>',
    salir: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    imagen: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    candadoAbierto: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7-2.6"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    libro: '<path d="M4 19V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13"/><path d="M8 7h7"/>',
    grafico: '<path d="M3 20h18"/><path d="M6 16v-5M11 16V6M16 16v-8"/>',
    ajustes: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    escudo: '<path d="M12 3 4.5 6v6c0 4.6 3.2 7.9 7.5 9 4.3-1.1 7.5-4.4 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alerta: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
    flechaDer: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    flechaIzq: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    abajo: '<path d="m6 9 6 6 6-6"/>',
    derecha: '<path d="m9 6 6 6-6 6"/>',
    basura: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="m6 7 1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/><path d="M9 7V4h6v3"/>',
    reabrir: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/>',
    telefono: '<path d="M5 4h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6 6l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    capas: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    etiqueta: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    filtro: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    bombilla: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
    comentario: '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clip: '<path d="m20.5 11.5-8.4 8.4a5 5 0 0 1-7.1-7.1l8.4-8.4a3.3 3.3 0 0 1 4.7 4.7L9.8 17.4a1.7 1.7 0 0 1-2.4-2.4l7.7-7.7"/>',
    documento: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>',
    tabla: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 10v10"/>',
    refrescar: '<path d="M20 11a8 8 0 0 0-14.8-4M4 13a8 8 0 0 0 14.8 4"/><path d="M4 4v4h4M20 20v-4h-4"/>',
    pregunta: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8v.5M12 17h.01"/>',
    enviar: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>',
    descargar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    bandeja: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
    historial: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    datos: '<ellipse cx="12" cy="5.5" rx="8" ry="2.5"/><path d="M4 5.5v13c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-13"/><path d="M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5"/>',
  };

  function icono(nombre, clase) {
    const trazo = ICONOS[nombre] || ICONOS.circulo;
    return h('span', { class: ['icono', clase], 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" focusable="false">' + trazo + '</svg>' });
  }

  // ------------------------------------------------------------- Avisos ---

  function toast(mensaje, opciones) {
    const op = opciones || {};
    const cont = document.getElementById('toasts');
    if (!cont) return () => {};
    const tipo = op.tipo || 'exito';
    const ic = { exito: 'checkCirculo', error: 'alerta', aviso: 'info' }[tipo] || 'info';
    const el = h('div', { class: ['toast', tipo === 'aviso' ? 'aviso-t' : tipo], role: tipo === 'error' ? 'alert' : null },
      icono(ic), h('div', { class: 'crecer' }, mensaje));
    let timer = null;
    const quitar = () => { clearTimeout(timer); el.remove(); };
    if (op.accion) el.append(h('button', { type: 'button', onClick: () => { quitar(); op.accion.fn(); } }, op.accion.texto));
    el.append(h('button', { type: 'button', class: 'cerrar-toast', 'aria-label': 'Cerrar aviso', onClick: quitar }, icono('x', 'i-sm')));
    cont.append(el);
    const duracion = op.duracion || (op.accion ? 9000 : tipo === 'error' ? 7000 : 4500);
    timer = setTimeout(quitar, duracion);
    el.addEventListener('mouseenter', () => clearTimeout(timer));
    el.addEventListener('mouseleave', () => { timer = setTimeout(quitar, 2500); });
    return quitar;
  }

  function mostrarError(e) {
    if (e && e.name === 'ErrorDemo') toast(e.message, { tipo: 'error' });
    else {
      console.error(e);
      toast('Algo salió mal. Probá de nuevo o restablecé los datos de la demo.', { tipo: 'error' });
    }
  }

  // ------------------------------------------------------------ Ventanas ---

  const pila = [];
  const SELECTOR_FOCO = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /** Ventana modal; una acción sin fn la cierra. */
  function modal(op) {
    const anterior = document.activeElement;
    const idTitulo = U.uid('modal-titulo');
    let cerrado = false;
    const api = {};

    const cuerpo = h('div', { class: 'modal-cuerpo' }, op.cuerpo);
    const botones = (op.acciones || []).map((acc) => {
      const b = h('button', { type: 'button', class: ['btn', acc.clase || 'btn-neutro'] }, acc.icono && icono(acc.icono, 'i-sm'), acc.texto);
      b.addEventListener('click', async () => {
        if (!acc.fn) return cerrar();
        b.disabled = true;
        try {
          const r = await acc.fn(api);
          if (r !== false) cerrar(r);
        } catch (e) {
          mostrarError(e);
        } finally {
          if (!cerrado) b.disabled = false;
        }
      });
      return b;
    });
    const caja = h('div', { class: ['modal', op.tamano], role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': idTitulo },
      h('div', { class: 'modal-cabecera' },
        h('div', { class: 'pila-sm' }, op.antetitulo && h('span', { class: 'antetitulo' }, op.antetitulo), h('h2', { id: idTitulo }, op.titulo)),
        h('button', { type: 'button', class: 'btn btn-fantasma btn-icono btn-sm', 'aria-label': 'Cerrar', onClick: () => cerrar() }, icono('x'))),
      cuerpo,
      botones.length ? h('div', { class: 'modal-pie' }, botones) : null);
    const fondo = h('div', { class: ['modal-fondo', op.clase] }, caja);

    let presionadoEnFondo = false;
    fondo.addEventListener('mousedown', (e) => { presionadoEnFondo = e.target === fondo; });
    fondo.addEventListener('click', (e) => { if (e.target === fondo && presionadoEnFondo) cerrar(); });
    fondo.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); cerrar(); return; }
      if (e.key !== 'Tab') return;
      const focos = U.$$(SELECTOR_FOCO, caja).filter((x) => x.offsetParent !== null || x === document.activeElement);
      if (!focos.length) return;
      const primero = focos[0];
      const ultimo = focos[focos.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
    });

    function cerrar(resultado) {
      if (cerrado) return;
      cerrado = true;
      fondo.remove();
      const i = pila.indexOf(api);
      if (i >= 0) pila.splice(i, 1);
      if (!pila.length) document.body.classList.remove('con-modal');
      if (anterior && typeof anterior.focus === 'function' && document.contains(anterior)) anterior.focus();
      if (op.alCerrar) op.alCerrar(resultado);
    }

    Object.assign(api, { el: caja, cuerpo, botones, cerrar });
    pila.push(api);
    document.body.append(fondo);
    document.body.classList.add('con-modal');
    const destino = (op.enfocar && U.$(op.enfocar, caja)) ||
      U.$('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]):not(.sr-only), textarea, select', cuerpo) ||
      botones[botones.length - 1] || U.$('button', caja);
    if (destino) setTimeout(() => destino.focus(), 0);
    return api;
  }

  function cerrarModales() {
    while (pila.length) pila[pila.length - 1].cerrar();
  }

  /** Confirmación simple. Devuelve una promesa con true o false. */
  function confirmar(op) {
    return new Promise((resolve) => {
      let ok = false;
      const m = modal({
        titulo: op.titulo,
        tamano: 'angosto',
        cuerpo: typeof op.mensaje === 'string' ? h('p', null, op.mensaje) : op.mensaje,
        acciones: [
          { texto: op.textoCancelar || 'Cancelar', clase: 'btn-neutro' },
          { texto: op.textoConfirmar || 'Confirmar', clase: op.peligro ? 'btn-peligro' : 'btn-primario', fn: () => { ok = true; } },
        ],
        alCerrar: () => resolve(ok),
      });
      if (op.peligro) setTimeout(() => m.botones[0].focus(), 0);
    });
  }

  // ---------------------------------------------------------- Insignias ---

  function badgeEstado(estado, grande) {
    const e = App.dominio.ESTADOS[estado];
    return h('span', { class: ['badge', 'estado-' + estado, grande && 'grande'], title: e ? e.descripcion : null },
      icono(e ? e.icono : 'circulo', 'i-sm'), e ? e.nombre : estado);
  }

  /** Estado como pista de tres tramos. */
  const PASO_ESTADO = { ABIERTO: 1, EN_PROCESO: 2, BLOQUEADO: 2, CERRADO: 3 };
  function pistaEstado(estado) {
    const e = App.dominio.ESTADOS[estado];
    const paso = PASO_ESTADO[estado] || 0;
    return h('span', { class: 'pista-estado', dataset: { estado }, title: e ? e.descripcion : null },
      h('span', { class: 'tramos', 'aria-hidden': 'true' }, [1, 2, 3].map((n) => h('i', { class: n <= paso ? 'lleno' : null }))),
      e ? e.nombre : estado);
  }

  function badgeCriticidad(id, conPrefijo) {
    const c = App.store.criticidad(id);
    if (!c) return h('span', { class: 'badge contorno' }, 'Sin criticidad');
    return h('span', { class: ['badge', c.clase || 'contorno'], title: 'Criticidad ' + c.nombre.toLowerCase() },
      h('span', { class: 'punto' }), conPrefijo ? 'Criticidad ' + c.nombre.toLowerCase() : c.nombre);
  }

  function badgeVisibilidad(v) {
    return v === 'PRIVADO'
      ? h('span', { class: 'badge privado', title: 'Sólo lo ve ORMEN' }, icono('candado', 'i-sm'), 'Privado')
      : h('span', { class: 'badge publico', title: 'Lo ve la localidad' }, icono('ojo', 'i-sm'), 'Público');
  }

  function badgeSolucion(estado) {
    if (estado === 'APROBADA') return h('span', { class: 'badge aprobada' }, icono('checkCirculo', 'i-sm'), 'Aprobada');
    if (estado === 'PENDIENTE') return h('span', { class: 'badge pendiente-aprob', title: 'Espera que un administrador la apruebe.' }, icono('borrador', 'i-sm'), 'Por aprobar');
    return h('span', { class: 'badge rechazada' }, icono('xCirculo', 'i-sm'), 'Rechazada');
  }

  /** Estrella de favorito. */
  function botonFavorito(tipo, id, op) {
    const o = op || {};
    const S = App.store;
    const u = App.auth.usuarioActual();
    if (!u || !App.auth.puede('favoritos', u)) return null;
    const b = h('button', { type: 'button', class: ['favorito', o.conTexto ? 'btn btn-neutro' : 'btn-favorito'] });
    function pintar(activo) {
      const accion = activo ? 'Quitar de favoritos' : 'Agregar a favoritos';
      b.setAttribute('aria-pressed', String(activo));
      b.title = accion;
      U.vaciar(b).append(icono('estrella', o.conTexto ? 'i-sm' : null));
      if (o.conTexto) b.append(activo ? 'En favoritos' : 'Agregar a favoritos');
      else b.setAttribute('aria-label', accion + (o.etiqueta ? ': ' + o.etiqueta : ''));
    }
    pintar(S.esFavorito(u, tipo, id));
    b.addEventListener('click', async (e) => {
      e.stopPropagation();
      try {
        const activo = await S.alternarFavorito(u, tipo, id);
        pintar(activo);
        toast(activo ? 'Agregado a favoritos. Lo ves en Inicio › Favoritos.' : 'Quitado de favoritos.');
        // Se redibuja para actualizar Favoritos y su contador.
        if (!App.router.estaSucio()) App.router.refrescar();
      } catch (err) { mostrarError(err); }
    });
    return b;
  }

  /** Duración del ticket, con color según la demora. */
  function duracionTicket(t, op) {
    const o = op || {};
    const S = App.store;
    const ms = S.duracionTicket(t);
    const nivel = S.nivelDuracion(t);
    if (nivel === 'cerrado') {
      if (t.registroDirecto) return h('span', { class: 'duracion cerrado', title: 'Se registró ya resuelto' }, o.largo ? 'Resuelto en la llamada' : 'En la llamada');
      return h('span', { class: 'duracion cerrado', title: 'Desde que se creó hasta que se cerró' }, (o.largo ? 'Resuelto en ' : '') + U.duracionCorta(ms));
    }
    const titulo = 'Abierto hace ' + U.duracionCorta(ms) + ' (desde el ' + U.fechaHora(t.creadoEn) + ')';
    return h('span', { class: 'duracion', dataset: { nivel }, title: titulo }, icono('reloj', 'i-sm'), (o.largo ? 'Abierto hace ' : '') + U.duracionCorta(ms));
  }

  /** Marca de lo privado. */
  function badgePrivado(texto) {
    return h('span', { class: 'badge privado', title: 'Sólo lo ven Mesa de ayuda y administración. La localidad no se entera.' }, icono('candado', 'i-sm'), texto || 'Privado');
  }

  /** Texto privado dentro de la actividad. */
  function notaPrivada(etiqueta, texto) {
    if (!texto) return null;
    return h('span', { class: 'nota-privada' }, badgePrivado(), h('span', null, etiqueta + ': «' + texto + '»'));
  }

  /** Destacado de un ticket del que surgió una solución aprobada. */
  function badgeOrigenSolucion(sol, enlace) {
    if (!sol) return null;
    const contenido = [icono('libro', 'i-sm'), 'Originó una solución reutilizable'];
    return enlace
      ? h('a', { class: 'badge origen-solucion', href: '#/soluciones/' + sol.id, title: '«' + sol.titulo + '»' }, contenido)
      : h('span', { class: 'badge origen-solucion', title: '«' + sol.titulo + '»' }, contenido);
  }


  // Las marcas de pendientes con ORMEN no se muestran en la interfaz.
  function pendiente() { return null; }
  function avisoPendiente() { return null; }

  function aviso(texto, tipo, ic) {
    return h('div', { class: ['aviso', tipo] }, icono(ic || (tipo === 'rojo' ? 'alerta' : tipo === 'verde' ? 'checkCirculo' : 'info')), h('div', { class: 'crecer' }, texto));
  }

  function nombreRol(u) {
    return u && App.dominio.ROLES[u.rol] ? App.dominio.ROLES[u.rol].nombre : '';
  }

  function avatar(u, tam) {
    const clase = !u ? '' : u.rol === 'CLIENTE' ? 'cliente' : u.rol === 'ADMINISTRADOR' ? 'admin' : '';
    return h('span', { class: ['avatar', clase, tam], 'aria-hidden': 'true' }, U.iniciales(u ? u.nombre : '?'));
  }

  function vacio(op) {
    return h('div', { class: 'vacio' },
      h('div', { class: 'circulo' }, icono(op.icono || 'bandeja', 'i-lg')),
      h('h3', null, op.titulo),
      op.accion);
  }

  function tiempo(fecha, completo) {
    if (!fecha) return '—';
    return h('time', { datetime: fecha, title: U.fechaHora(fecha) }, completo ? U.fechaHora(fecha) : U.relativo(fecha));
  }

  /** Cabecera de página. El h1 recibe el foco al navegar. */
  function cabecera(op) {
    return h('div', { class: 'cabecera' },
      h('div', { class: 'titulos' },
        op.migas && h('nav', { class: 'migas', 'aria-label': 'Ubicación' }, op.migas.map((m, i) => [
          i > 0 && icono('derecha', 'i-sm'),
          m.href ? h('a', { href: m.href }, m.texto) : h('span', { 'aria-current': 'page' }, m.texto),
        ])),
        h('h1', { id: 'titulo-pagina', tabindex: '-1' }, op.titulo)),
      op.acciones && h('div', { class: 'acciones' }, op.acciones));
  }

  // -------------------------------------------------------- Formularios ---

  function etiqueta(texto, requerido, opcional) {
    return [texto, requerido && h('span', { class: 'requerido', 'aria-hidden': 'true' }, '*'), opcional && h('span', { class: 'opcional' }, '(opcional)')];
  }

  /** Campo de formulario con etiqueta. */
  function campo(op) {
    const id = op.id || op.nombre;
    const idError = id + '-error';
    if (op.control && op.control.setAttribute) {
      op.control.setAttribute('aria-describedby', idError);
      if (op.requerido) op.control.setAttribute('aria-required', 'true');
    }
    return h('div', { class: ['campo', op.clase], dataset: { campo: op.nombre || id } },
      h('label', { for: id }, etiqueta(op.etiqueta, op.requerido, op.opcional), op.extraEtiqueta),
      op.control,
      h('div', { class: 'error-campo', id: idError, hidden: true }));
  }

  /** Grupo de opciones (radios) con fieldset y legend. */
  function grupo(op) {
    const idError = op.nombre + '-error';
    return h('fieldset', { class: ['campo', op.clase], dataset: { campo: op.nombre }, 'aria-describedby': idError },
      h('legend', null, etiqueta(op.etiqueta, op.requerido, op.opcional), op.extraEtiqueta),
      op.control,
      h('div', { class: 'error-campo', id: idError, hidden: true }));
  }

  function select(op) {
    const el = h('select', { id: op.id, name: op.nombre || op.id, class: 'control', disabled: op.deshabilitado },
      op.vacio !== undefined && h('option', { value: '' }, op.vacio),
      (op.opciones || []).map((o) => (o.grupo
        ? h('optgroup', { label: o.grupo }, o.opciones.map((x) => h('option', { value: x.valor, disabled: x.deshabilitado }, x.texto)))
        : h('option', { value: o.valor, disabled: o.deshabilitado }, o.texto))));
    el.value = op.valor == null ? '' : op.valor;
    if (op.onChange) el.addEventListener('change', () => op.onChange(el.value));
    return el;
  }

  function segmentado(op) {
    return h('div', { class: 'segmentado' },
      op.opciones.map((o) => h('label', { title: o.texto, 'aria-label': o.texto },
        h('input', { type: 'radio', name: op.nombre, value: o.valor, checked: op.valor === o.valor, onChange: () => op.onChange && op.onChange(o.valor) }),
        h('span', { class: ['seg-opcion', o.punto && 'nivel-' + o.punto] }, o.punto && h('i', { class: ['cri-dot', o.punto], 'aria-hidden': 'true' }), o.icono && icono(o.icono, 'i-sm'),
          o.detalle ? h('span', { class: 'seg-textos' }, h('strong', null, o.texto), h('small', null, o.detalle)) : o.texto))));
  }

  function valorRadio(raiz, nombre) {
    const el = raiz.querySelector('input[name="' + nombre + '"]:checked');
    return el ? el.value : '';
  }

  function textoEtiqueta(contenedor) {
    const l = contenedor.querySelector(':scope > label, :scope > legend');
    if (!l) return '';
    const copia = l.cloneNode(true);
    copia.querySelectorAll('.requerido, .opcional, .pendiente-def, .badge').forEach((x) => x.remove());
    return copia.textContent.trim();
  }

  function limpiarErrores(raiz) {
    U.$$('.campo', raiz).forEach((c) => {
      const e = c.querySelector(':scope > .error-campo');
      if (e) { e.hidden = true; U.vaciar(e); }
    });
    U.$$('.invalido', raiz).forEach((x) => x.classList.remove('invalido'));
    U.$$('[aria-invalid="true"]', raiz).forEach((x) => x.removeAttribute('aria-invalid'));
    U.$$('.errores-resumen', raiz).forEach((x) => x.remove());
  }

  /** Marca los campos con error y muestra un resumen. */
  function mostrarErrores(raiz, campos, resumenEn, { soloMarca = false } = {}) {
    limpiarErrores(raiz);
    const claves = Object.keys(campos || {});
    if (!claves.length) return;
    const items = [];
    let primero = null;
    for (const k of claves) {
      const c = raiz.querySelector('[data-campo="' + k + '"]');
      if (!c) { items.push({ texto: campos[k] }); continue; }
      const e = c.querySelector(':scope > .error-campo');
      if (e && !soloMarca) { U.vaciar(e).append(icono('alerta', 'i-sm'), campos[k]); e.hidden = false; }
      const controles = U.$$('.control, input, select, textarea', c).filter((x) => x.type !== 'file');
      controles.forEach((x) => { x.setAttribute('aria-invalid', 'true'); if (x.classList.contains('control')) x.classList.add('invalido'); });
      U.$$('.segmentado, .visibilidad-opciones', c).forEach((x) => x.classList.add('invalido'));
      const foco = controles.find((x) => x.offsetParent !== null) || controles[0];
      if (!primero) primero = foco;
      items.push({ texto: campos[k], etiqueta: textoEtiqueta(c), foco });
    }
    if (!soloMarca && resumenEn && claves.length > 1) {
      const resumen = h('div', { class: 'errores-resumen', tabindex: '-1', role: 'alert' },
        h('strong', null, 'Faltan datos para continuar:'),
        h('ul', null, items.map((it) => h('li', null,
          it.foco ? h('button', { type: 'button', class: 'enlace-boton', style: 'color: inherit; text-decoration: underline;', onClick: () => it.foco.focus() }, it.etiqueta ? it.etiqueta + ': ' + it.texto : it.texto) : it.texto))));
      resumenEn.prepend(resumen);
      resumen.focus();
    } else if (primero) {
      primero.focus();
    }
  }

  /** Entrada de palabras clave como etiquetas. */
  function entradaPalabras(op) {
    let palabras = (op.valor || []).slice();
    const lista = h('div', { class: 'chips', 'aria-live': 'polite' });
    const input = h('input', { id: op.id, class: 'control', type: 'text', autocomplete: 'off', placeholder: op.placeholder || 'Escribí una palabra o frase y apretá Enter' });
    function cambio() { if (op.alCambiar) op.alCambiar(palabras.slice()); }
    function agregar() {
      const partes = input.value.split(',').map((x) => x.trim()).filter(Boolean);
      if (!partes.length) return;
      for (const t of partes) {
        if (!palabras.some((p) => U.normalizar(p) === U.normalizar(t))) palabras.push(t.toLowerCase());
      }
      input.value = '';
      pintar();
      cambio();
    }
    function quitar(i) { palabras.splice(i, 1); pintar(); cambio(); input.focus(); }
    function pintar() {
      U.vaciar(lista);
      palabras.forEach((p, i) => lista.append(h('span', { class: 'palabra-clave' }, p,
        h('button', { type: 'button', 'aria-label': 'Quitar «' + p + '»', onClick: () => quitar(i) }, icono('x', 'i-sm')))));
    }
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); agregar(); }
      else if (e.key === 'Backspace' && !input.value && palabras.length) quitar(palabras.length - 1);
    });
    // Si el foco pasa a un botón, la etiqueta no se agrega todavía: correría el botón y se perdería el clic.
    // La palabra no se pierde, valor() la toma al enviar.
    input.addEventListener('blur', (e) => { if (!(e.relatedTarget && e.relatedTarget.tagName === 'BUTTON')) agregar(); });
    pintar();
    return {
      el: h('div', { class: 'pila-sm' }, input, lista),
      input,
      valor() { agregar(); return palabras.slice(); },
      establecer(nuevas) { palabras = (nuevas || []).slice(); pintar(); },
    };
  }

  // ----------------------------------------------------------- Imágenes ---

  const MAX_BYTES = 5 * 1024 * 1024;

  function leerComoDataUrl(archivo) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(archivo);
    });
  }

  function cargarImagen(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('lectura'));
      img.src = src;
    });
  }

  /** Valida la imagen y conserva sus dimensiones originales. */
  async function procesarImagen(archivo) {
    if (archivo.size > MAX_BYTES) throw new Error('grande');
    const original = await leerComoDataUrl(archivo);
    await cargarImagen(original);
    return original;
  }

  function nombreArchivo(f) {
    if (f.name && !/^image\.(png|jpe?g|gif|webp)$/i.test(f.name)) return f.name;
    const d = new Date();
    return 'imagen-pegada-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.' + ((f.type.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('svg+xml', 'svg'));
  }

  // ----------------------------------------------- Texto con formato ---

  /** Formato del texto: se guarda con marcas, nunca como HTML. */
  const TOKEN_TEXTO = /\[\[imagen:([A-Za-z0-9_-]+)\]\]|\[(\/?)(b|i|color|resaltado)(?:=(#[0-9a-fA-F]{6}))?\]/g;
  const MAX_IMAGENES_TEXTO = 12;
  const COLORES_TEXTO = [
    { nombre: 'Negro', valor: '#000000' },
    { nombre: 'Rojo', valor: '#B42318' },
    { nombre: 'Azul', valor: '#1D78B4' },
    { nombre: 'Verde', valor: '#2E6B3A' },
    { nombre: 'Naranja', valor: '#B4530F' },
    { nombre: 'Violeta', valor: '#6B3FA0' },
  ];
  const COLORES_RESALTADO = [
    { nombre: 'Amarillo', valor: '#FFF1A6' },
    { nombre: 'Verde', valor: '#D3F0D8' },
    { nombre: 'Celeste', valor: '#D3E8F8' },
    { nombre: 'Rosa', valor: '#F9D6D6' },
  ];

  function spanFormato(tag, valor) {
    const s = document.createElement('span');
    if (tag === 'b') s.style.fontWeight = 'bold';
    else if (tag === 'i') s.style.fontStyle = 'italic';
    else if (tag === 'color') s.style.color = valor;
    else if (tag === 'resaltado') s.style.backgroundColor = valor;
    s.dataset.formato = tag;
    return s;
  }

  /** Arma los nodos de un texto con formato. */
  function nodosConFormato(texto, imagen) {
    const raiz = document.createDocumentFragment();
    const pila = [];
    const actual = () => (pila.length ? pila[pila.length - 1].el : raiz);
    const s = String(texto || '');
    let ultimo = 0;
    TOKEN_TEXTO.lastIndex = 0;
    let m;
    while ((m = TOKEN_TEXTO.exec(s))) {
      if (m.index > ultimo) actual().append(document.createTextNode(s.slice(ultimo, m.index)));
      ultimo = TOKEN_TEXTO.lastIndex;
      if (m[1]) {
        const n = imagen(m[1]);
        if (n) actual().append(n);
      } else if (m[2]) {
        // Cierra la marca abierta más cercana de ese tipo.
        const i = pila.map((x) => x.tag).lastIndexOf(m[3]);
        if (i >= 0) pila.length = i;
      } else if ((m[3] === 'color' || m[3] === 'resaltado') && !m[4]) {
        // Marca sin color válido: se ignora.
      } else {
        const el = spanFormato(m[3], m[4]);
        actual().append(el);
        pila.push({ tag: m[3], el });
      }
    }
    if (ultimo < s.length) actual().append(document.createTextNode(s.slice(ultimo)));
    return raiz;
  }

  function aHex(color) {
    const c = String(color || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(c)) return c.toUpperCase();
    const m = c.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/i);
    if (!m || (m[4] !== undefined && Number(m[4]) === 0)) return null;
    return '#' + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  /** Marcas de formato de un elemento del editor. */
  function formatoDe(n) {
    const st = n.style || {};
    const marcas = [];
    if (/^(B|STRONG)$/.test(n.nodeName) || /^(bold|[6-9]00)$/.test(st.fontWeight || '')) marcas.push(['b']);
    if (/^(I|EM)$/.test(n.nodeName) || st.fontStyle === 'italic') marcas.push(['i']);
    const color = aHex(n.nodeName === 'FONT' ? n.getAttribute('color') : st.color);
    if (color) marcas.push(['color', color]);
    const fondo = aHex(st.backgroundColor);
    if (fondo) marcas.push(['resaltado', fondo]);
    return marcas;
  }

  /** Campo de texto con formato básico e imágenes. */
  function editorTexto(op) {
    const o = op || {};
    const imagenes = new Map();
    const area = h('div', {
      id: o.id, class: 'control editor-texto', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true',
      'aria-label': o.etiqueta || null, 'data-placeholder': o.placeholder || '', spellcheck: 'true',
      style: '--filas:' + (o.filas || 5),
    });

    function avisar() {
      // Un editor vaciado deja un <br>: se limpia.
      if (!area.textContent.trim() && !area.querySelector('img')) U.vaciar(area);
      area.dispatchEvent(new Event('input', { bubbles: true }));
      if (o.alCambiar) o.alCambiar();
    }

    function nodoImagen(a) {
      imagenes.set(a.id, a);
      const abrir = () => lightbox([a], 0);
      return h('img', {
        src: a.dataUrl, alt: a.nombre || 'Imagen', class: 'img-en-texto', 'data-id': a.id, draggable: 'false',
        role: 'button', tabindex: '0', 'aria-label': 'Ver ' + (a.nombre || 'imagen') + ' en tamaño real', onClick: abrir,
        onKeydown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); abrir(); }
        },
      });
    }

    function cargar(texto, adjuntos) {
      U.vaciar(area);
      imagenes.clear();
      const porId = new Map((adjuntos || []).map((a) => [a.id, a]));
      area.append(nodosConFormato(texto, (id) => (porId.has(id) ? nodoImagen(porId.get(id)) : null)));
      // Las imágenes sin lugar en el texto van al final.
      const usados = new Set(U.idsImagenes(texto));
      (adjuntos || []).filter((a) => a.id && !usados.has(a.id)).forEach((a) => area.append(document.createTextNode('\n'), nodoImagen(a)));
    }

    function serializar(nodo) {
      let s = '';
      nodo.childNodes.forEach((n) => {
        if (n.nodeType === 3) s += n.nodeValue;
        else if (n.nodeName === 'BR') s += '\n';
        else if (n.nodeName === 'IMG') { if (n.dataset.id && imagenes.has(n.dataset.id)) s += U.marcaImagen(n.dataset.id); }
        else if (n.nodeType === 1) {
          if (/^(DIV|P|LI|H\d)$/.test(n.nodeName) && s && !s.endsWith('\n')) s += '\n';
          const interior = serializar(n);
          const marcas = interior ? formatoDe(n) : [];
          s += marcas.map(([t, v]) => '[' + t + (v ? '=' + v : '') + ']').join('') + interior + marcas.slice().reverse().map(([t]) => '[/' + t + ']').join('');
        }
      });
      return s;
    }

    function valor() {
      const texto = serializar(area).replace(/ /g, ' ').replace(/\s+$/, '');
      const adjuntos = U.idsImagenes(texto).map((id) => imagenes.get(id)).filter(Boolean).map((a) => Object.assign({}, a));
      return { texto, adjuntos };
    }

    // Selección guardada: leer una imagen es asíncrono.
    let ultimoRango = null;
    function rangoActual() {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && area.contains(sel.getRangeAt(0).commonAncestorContainer)) return sel.getRangeAt(0).cloneRange();
      if (ultimoRango && area.contains(ultimoRango.commonAncestorContainer)) return ultimoRango.cloneRange();
      const r = document.createRange();
      r.selectNodeContents(area);
      r.collapse(false);
      return r;
    }
    document.addEventListener('selectionchange', () => {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && area.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        ultimoRango = sel.getRangeAt(0).cloneRange();
        pintarEstado();
      }
    });

    function insertarEn(rango, nodos) {
      rango.deleteContents();
      nodos.forEach((n) => { rango.insertNode(n); rango.setStartAfter(n); rango.collapse(true); });
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(rango);
    }

    async function agregarImagenes(archivos, rango) {
      const lista = Array.from(archivos).filter((f) => /^image\//.test(f.type));
      for (const f of lista) {
        if (area.querySelectorAll('img').length >= MAX_IMAGENES_TEXTO) { toast('Podés agregar hasta ' + MAX_IMAGENES_TEXTO + ' imágenes en un mismo texto.', { tipo: 'aviso' }); break; }
        try {
          const dataUrl = await procesarImagen(f);
          insertarEn(rango, [nodoImagen({ id: U.uid('img'), nombre: nombreArchivo(f), dataUrl })]);
        } catch (e) {
          toast(e.message === 'grande' ? 'La imagen es demasiado grande.' : 'No se pudo leer la imagen.', { tipo: 'error' });
        }
      }
      avisar();
    }

    // ---- Barra de formato ----
    function aplicar(comando, valorCmd) {
      area.focus();
      const sel = window.getSelection();
      if (ultimoRango && sel && (!sel.rangeCount || !area.contains(sel.getRangeAt(0).commonAncestorContainer))) {
        sel.removeAllRanges();
        sel.addRange(ultimoRango);
      }
      document.execCommand('styleWithCSS', false, true);
      if (comando === 'hiliteColor' && !document.execCommand('hiliteColor', false, valorCmd)) document.execCommand('backColor', false, valorCmd);
      else if (comando !== 'hiliteColor') document.execCommand(comando, false, valorCmd);
      pintarEstado();
      avisar();
    }
    // Los botones no se llevan el foco.
    const sinFoco = (e) => e.preventDefault();
    function botonBarra(icono_, titulo, fn, extra) {
      return h('button', Object.assign({ type: 'button', class: 'editor-boton', title: titulo, 'aria-label': titulo, onMousedown: sinFoco, onClick: fn }, extra || {}), icono_);
    }
    const btnNegrita = botonBarra(h('b', null, 'N'), 'Negrita (Ctrl+B)', () => aplicar('bold'), { 'aria-pressed': 'false' });
    const btnCursiva = botonBarra(h('i', null, 'K'), 'Cursiva (Ctrl+I)', () => aplicar('italic'), { 'aria-pressed': 'false' });
    function pintarEstado() {
      try {
        btnNegrita.setAttribute('aria-pressed', String(document.queryCommandState('bold')));
        btnCursiva.setAttribute('aria-pressed', String(document.queryCommandState('italic')));
      } catch { /* sin estado disponible */ }
    }

    function menuColores(titulo, muestra, colores, comando, textoQuitar) {
      const panel = h('div', { class: 'editor-colores', role: 'group', 'aria-label': titulo, hidden: true },
        colores.map((c) => h('button', {
          type: 'button', class: 'editor-muestra', title: c.nombre, 'aria-label': titulo + ': ' + c.nombre, style: '--muestra:' + c.valor,
          onMousedown: sinFoco, onClick: () => { panel.hidden = true; aplicar(comando, c.valor); },
        })),
        textoQuitar ? h('button', { type: 'button', class: 'editor-quitar', onMousedown: sinFoco, onClick: () => { panel.hidden = true; aplicar(comando, 'transparent'); } }, textoQuitar) : null);
      const boton = botonBarra(muestra, titulo, () => { panel.hidden = !panel.hidden; }, { 'aria-haspopup': 'true' });
      document.addEventListener('mousedown', (e) => { if (!panel.hidden && !panel.contains(e.target) && e.target !== boton && !boton.contains(e.target)) panel.hidden = true; });
      return h('span', { class: 'editor-menu' }, boton, panel);
    }

    const barra = h('div', { class: 'editor-barra', role: 'toolbar', 'aria-label': 'Formato' + (o.etiqueta ? ' de ' + o.etiqueta.toLowerCase() : '') },
      btnNegrita, btnCursiva,
      h('span', { class: 'editor-sep', 'aria-hidden': 'true' }),
      menuColores('Color del texto', h('span', { class: 'editor-a' }, 'A'), COLORES_TEXTO, 'foreColor'),
      menuColores('Resaltado', icono('editar', 'i-sm'), COLORES_RESALTADO, 'hiliteColor', 'Sin resaltado'),
      botonBarra(icono('x', 'i-sm'), 'Quitar formato', () => aplicar('removeFormat')));

    area.addEventListener('paste', (e) => {
      const cd = e.clipboardData;
      if (!cd) return;
      e.preventDefault();
      const archivos = Array.from(cd.files || []).filter((f) => /^image\//.test(f.type));
      if (archivos.length) { agregarImagenes(archivos, rangoActual()); return; }
      // Sólo texto: el formato que traiga (Word, una página web) no se copia.
      const texto = cd.getData('text/plain');
      if (texto) { document.execCommand('insertText', false, texto); avisar(); }
    });
    area.addEventListener('dragover', (e) => { e.preventDefault(); area.classList.add('arrastrando'); });
    area.addEventListener('dragleave', () => area.classList.remove('arrastrando'));
    area.addEventListener('drop', (e) => {
      e.preventDefault();
      area.classList.remove('arrastrando');
      const dt = e.dataTransfer;
      let rango = null;
      if (document.caretRangeFromPoint) rango = document.caretRangeFromPoint(e.clientX, e.clientY);
      else if (document.caretPositionFromPoint) {
        const p = document.caretPositionFromPoint(e.clientX, e.clientY);
        if (p) { rango = document.createRange(); rango.setStart(p.offsetNode, p.offset); rango.collapse(true); }
      }
      if (!rango || !area.contains(rango.commonAncestorContainer)) rango = rangoActual();
      if (dt.files && dt.files.length) { agregarImagenes(dt.files, rango); return; }
      const texto = dt.getData('text/plain');
      if (texto) { insertarEn(rango, [document.createTextNode(texto)]); avisar(); }
    });
    area.addEventListener('keydown', (e) => {
      // Enter agrega un salto de línea simple (sin bloques).
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); document.execCommand('insertLineBreak'); avisar(); }
    });
    area.addEventListener('focus', () => { try { document.execCommand('styleWithCSS', false, true); } catch { /* navegador sin soporte */ } });
    area.addEventListener('input', (e) => { if (e.isTrusted && o.alCambiar) o.alCambiar(); });

    cargar(o.valor || '', o.adjuntos || []);
    const el = h('div', { class: 'editor' }, barra, area);
    return {
      el,
      area,
      valor,
      cargar,
      textoPlano: () => U.textoPlano(valor().texto),
      agregarFragmento(texto) {
        const separar = !!valor().texto.trim();
        area.focus({ preventScroll: true });
        const rango = document.createRange();
        rango.selectNodeContents(area);
        rango.collapse(false);
        const nodos = separar ? [h('br'), h('br')] : [];
        insertarEn(rango, [...nodos, document.createTextNode(texto)]);
        avisar();
        area.scrollTop = area.scrollHeight;
        area.scrollIntoView({ block: 'nearest' });
      },
      enfocar: () => area.focus(),
    };
  }

  /** Muestra un texto con su formato y sus imágenes. */
  function textoConImagenes(texto, adjuntos, op) {
    const o = op || {};
    const lista = adjuntos || [];
    const porId = new Map(lista.map((a) => [a.id, a]));
    const usados = new Set();
    const cont = h('div', { class: o.clase || 'bloque-texto' });
    cont.append(nodosConFormato(texto, (id) => {
      const a = porId.get(id);
      if (!a) return null;
      usados.add(a.id);
      return h('button', { type: 'button', class: 'img-en-texto-boton', 'aria-label': 'Ver ' + (a.nombre || 'imagen') + ' en grande', onClick: () => lightbox(lista, lista.indexOf(a)) },
        h('img', { src: a.dataUrl, alt: a.nombre || 'Imagen', class: 'img-en-texto', loading: 'lazy' }));
    }));
    const sueltas = lista.filter((a) => !usados.has(a.id));
    return [cont, galeria(sueltas, o)];
  }

  /** Miniaturas que abren la imagen en grande. */
  function galeria(adjuntos, op) {
    const lista = adjuntos || [];
    if (!lista.length) return null;
    return h('div', { class: 'miniaturas' }, lista.map((a, i) => h('div', { class: ['miniatura', op && op.grande && 'grande'] },
      h('button', { type: 'button', class: 'ver', 'aria-label': 'Ver imagen ' + (a.nombre || i + 1), onClick: () => lightbox(lista, i) },
        h('img', { src: a.dataUrl, alt: '', loading: 'lazy' })))));
  }

  function lightbox(lista, indice) {
    let i = indice || 0;
    const img = h('img', { alt: '', draggable: 'false' });
    const visor = h('button', { type: 'button', class: 'lightbox-imagen', 'aria-label': 'Ampliar imagen' }, img);
    const zoom = h('button', { type: 'button', class: 'btn btn-neutro btn-sm', onClick: () => alternarZoom() }, 'Ampliar');
    const pie = h('p', { class: 'chico suave centrado' });
    const descargar = h('a', { class: 'btn btn-neutro btn-sm', download: 'imagen' }, icono('descargar', 'i-sm'), 'Descargar');
    const anterior = h('button', { type: 'button', class: 'btn btn-neutro btn-sm', onClick: () => mover(-1) }, icono('flechaIzq', 'i-sm'), 'Anterior');
    const siguiente = h('button', { type: 'button', class: 'btn btn-neutro btn-sm', onClick: () => mover(1) }, 'Siguiente', icono('flechaDer', 'i-sm'));
    let posicion = { x: 0, y: 0 };
    let arrastre = null;
    let omitirClic = false;
    function desplazar(x, y) {
      const ancho = visor.clientWidth;
      const alto = visor.clientHeight;
      const escala = Math.min(ancho / img.naturalWidth, alto / img.naturalHeight);
      const limiteX = Math.max(0, img.naturalWidth * escala - ancho / 2) || 0;
      const limiteY = Math.max(0, img.naturalHeight * escala - alto / 2) || 0;
      posicion = { x: Math.max(-limiteX, Math.min(limiteX, x)), y: Math.max(-limiteY, Math.min(limiteY, y)) };
      img.style.setProperty('--imagen-x', `${posicion.x}px`);
      img.style.setProperty('--imagen-y', `${posicion.y}px`);
    }
    function ajustarZoom(ampliada, x = 0, y = 0) {
      visor.classList.toggle('ampliada', ampliada);
      visor.setAttribute('aria-label', ampliada ? 'Ver imagen completa' : 'Ampliar imagen');
      desplazar(x, y);
      zoom.textContent = ampliada ? 'Ver completa' : 'Ampliar';
    }
    function alternarZoom(x, y) {
      ajustarZoom(!visor.classList.contains('ampliada'), x, y);
    }
    visor.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      omitirClic = false;
      if (!visor.classList.contains('ampliada')) return;
      arrastre = { id: e.pointerId, inicioX: e.clientX, inicioY: e.clientY, ...posicion };
      visor.setPointerCapture(e.pointerId);
    });
    visor.addEventListener('pointermove', (e) => {
      if (arrastre?.id !== e.pointerId) return;
      const dx = e.clientX - arrastre.inicioX;
      const dy = e.clientY - arrastre.inicioY;
      if (!omitirClic && Math.hypot(dx, dy) < 4) return;
      omitirClic = true;
      visor.classList.add('arrastrando');
      desplazar(arrastre.x + dx, arrastre.y + dy);
    });
    visor.addEventListener('lostpointercapture', (e) => {
      if (arrastre?.id !== e.pointerId) return;
      arrastre = null;
      visor.classList.remove('arrastrando');
    });
    visor.addEventListener('click', (e) => {
      if (e.detail && omitirClic) { omitirClic = false; return; }
      if (!e.detail || visor.classList.contains('ampliada')) { alternarZoom(); return; }
      const rect = visor.getBoundingClientRect();
      alternarZoom(rect.left + rect.width / 2 - e.clientX, rect.top + rect.height / 2 - e.clientY);
    });
    function mostrar() {
      const a = lista[i];
      img.src = a.dataUrl;
      ajustarZoom(false);
      img.alt = a.nombre || 'Imagen adjunta';
      pie.textContent = [a.nombre, a.origen, lista.length > 1 ? (i + 1) + ' de ' + lista.length : null].filter(Boolean).join(' · ');
      descargar.href = a.dataUrl;
      descargar.setAttribute('download', a.nombre || 'imagen');
      anterior.hidden = siguiente.hidden = lista.length < 2;
    }
    function mover(d) { i = (i + d + lista.length) % lista.length; mostrar(); }
    const m = modal({
      titulo: 'Imagen adjunta', tamano: 'ancho', clase: 'lightbox',
      cuerpo: [visor, pie,
        h('div', { class: 'fila lightbox-controles' }, anterior, zoom, descargar, siguiente)],
      enfocar: '.modal-cabecera button',
    });
    m.el.addEventListener('keydown', (e) => {
      if (lista.length < 2) return;
      if (e.key === 'ArrowLeft') mover(-1);
      if (e.key === 'ArrowRight') mover(1);
    });
    mostrar();
  }

  // -------------------------------------------------------- Sugerencias ---

  function clasificacion(sistemaId, subsistemaId) {
    const S = App.store;
    if (!sistemaId) return 'General (sirve para cualquier sistema)';
    return S.nombre('sistemas', sistemaId) + (subsistemaId ? ' › ' + S.nombre('subsistemas', subsistemaId) : '');
  }

  /** Datos del ticket de una solución; vacío si la búsqueda no los informa. */
  function ticketDeSolucion(r) {
    if (r.ticketRelacionado === undefined) return '';
    const t = r.ticketRelacionado;
    if (!t) return ' · sin ticket de origen';
    const rotulo = r.solucion.ticketOrigenId === t.id ? 'ticket de origen #' : 'aplicada en el ticket #';
    return ' · ' + rotulo + t.numero + ' · ' + App.store.nombre('localidades', t.localidadId) + ' · ' + U.fecha(t.cerradoEn || t.creadoEn);
  }

  function fuenteSugerencia(r) {
    const S = App.store;
    if (r.tipo === 'catalogo') {
      return [icono('libro', 'i-sm'), h('span', { class: 'origen' }, 'Solución · ' + (r.usos ? 'usada ' + U.plural(r.usos, 'vez', 'veces') : 'sin usos') + ticketDeSolucion(r))];
    }
    const t = r.ticket;
    return [icono('ticket', 'i-sm'), h('span', { class: 'origen' }, 'Resolución del ticket #' + t.numero + ' · ' + S.nombre('localidades', t.localidadId) + ' · ' + U.fecha(t.cerradoEn))];
  }

  function motivos(r) {
    return h('div', { class: 'motivos' },
      r.similitud != null && h('span', { class: 'motivo' }, h('b', null, r.similitud + '% de similitud')),
      r.motivos.map((m) => h('span', { class: 'motivo' }, m.texto)));
  }

  /** Tarjeta de una sugerencia. */
  function tarjetaSugerencia(r, op) {
    const o = op || {};
    return h('article', { class: ['sugerencia', r.tipo === 'catalogo' && 'es-solucion'] },
      h('div', { class: 'fuente' }, fuenteSugerencia(r)),
      r.parecidos ? h('p', { class: 'parecidos' }, 'También se resolvió así en ' + U.plural(r.parecidos, 'caso más', 'casos más') + '.') : null,
      h('h4', null, r.titulo),
      h('p', { class: 'resumen' }, U.textoPlano(r.texto)),
      motivos(r),
      h('div', { class: 'acciones' },
        h('button', { type: 'button', class: 'btn btn-neutro btn-sm', onClick: () => modalSugerencia(r, o) }, 'Ver detalle'),
        o.alUsar && h('button', { type: 'button', class: 'btn btn-secundario btn-sm', onClick: () => o.alUsar(r) }, icono('check', 'i-sm'), o.textoUsar || 'Usar en la resolución')));
  }

  function modalSugerencia(r, op) {
    const S = App.store;
    const o = op || {};
    const partes = [];
    if (r.tipo === 'catalogo') {
      const s = r.solucion;
      partes.push(h('div', { class: 'fila-sm' }, badgeSolucion(s.estado), h('span', { class: 'chico suave' }, clasificacion(s.sistemaId, s.subsistemaId))));
      const origen = r.ticketRelacionado;
      if (origen) {
        partes.push(h('div', { class: 'meta' },
          h('span', null, s.ticketOrigenId === origen.id ? 'Ticket de origen: ' : 'Aplicada en el ticket: ', h('strong', null, '#' + origen.numero + ' · ' + origen.titulo)),
          h('span', null, 'Localidad: ', h('strong', null, S.nombre('localidades', origen.localidadId))),
          h('span', null, 'Sistema: ', h('strong', null, clasificacion(origen.sistemaId, origen.subsistemaId)))));
      }
      partes.push(textoConImagenes(s.descripcion, s.adjuntos, { clase: 'pasos', grande: true }));
      partes.push(h('div', { class: 'pila-sm' }, h('span', { class: 'chico fuerte' }, 'Palabras clave'),
        h('div', { class: 'chips' }, s.palabrasClave.map((p) => h('span', { class: ['palabra-clave', r.palabras.includes(p) && 'coincide'] }, p)))));
    } else {
      const t = r.ticket;
      partes.push(h('div', { class: 'meta' },
        h('span', null, 'Localidad: ', h('strong', null, S.nombre('localidades', t.localidadId))),
        h('span', null, 'Sistema: ', h('strong', null, clasificacion(t.sistemaId, t.subsistemaId))),
        h('span', null, 'Cerrado: ', h('strong', null, U.fechaHora(t.cerradoEn))),
        h('span', null, 'Por: ', h('strong', null, (S.usuario(t.solucion.autorId) || {}).nombre || '—'))));
      partes.push(h('div', { class: 'pila-sm' }, h('span', { class: 'chico fuerte' }, 'Problema'), textoConImagenes(t.descripcion, t.adjuntos)));
      partes.push(h('div', { class: 'solucion-ticket' }, h('h3', null, icono('checkCirculo'), 'Resolución'), textoConImagenes(t.solucion.texto, S.adjuntosSolucion(t)),
        t.solucion.solucionCatalogoId && h('p', { class: 'chico' }, 'Basada en la solución «', S.nombre('soluciones', t.solucion.solucionCatalogoId, ''), '».')));
      if (r.palabras.length) partes.push(h('p', { class: 'chico suave' }, 'Palabras en común: ', r.palabras.join(', ')));
    }
    partes.push(h('div', { class: 'pila-sm' }, h('span', { class: 'chico fuerte' }, 'Por qué aparece'), motivos(r)));
    const enlace = r.tipo === 'catalogo' ? '#/soluciones/' + r.id : '#/tickets/' + r.ticket.numero;
    const textoAbrir = r.tipo === 'catalogo' ? 'Abrir la solución' : 'Abrir el ticket';
    function abrirDetalle() {
      if (!o.abrirEnOtraPestana) {
        location.hash = enlace;
        return;
      }
      // La pestaña necesita heredar la sesión de sessionStorage antes de desvincularse.
      const nueva = window.open(enlace, '_blank');
      if (!nueva) throw new Error('Permití las ventanas emergentes para abrir el detalle en otra pestaña.');
      nueva.opener = null;
      return false;
    }
    const m = modal({
      antetitulo: r.tipo === 'catalogo' ? 'Solución' : 'Resolución del ticket #' + r.ticket.numero,
      titulo: r.titulo,
      tamano: 'ancho',
      cuerpo: partes,
      acciones: [
        { texto: 'Cerrar', clase: 'btn-neutro' },
        { texto: textoAbrir + (o.abrirEnOtraPestana ? ' en otra pestaña' : ''), clase: 'btn-secundario', fn: abrirDetalle },
        o.alUsar && { texto: o.textoUsar || 'Usar en la resolución', clase: 'btn-primario', icono: 'check', fn: () => { o.alUsar(r); } },
      ].filter(Boolean),
    });
    return m;
  }

  // ------------------------------------------------------------ Paginador ---

  function paginador(op) {
    const paginas = Math.max(1, Math.ceil(op.total / op.porPagina));
    const pagina = Math.min(Math.max(1, op.pagina), paginas);
    const desde = op.total ? (pagina - 1) * op.porPagina + 1 : 0;
    const hasta = Math.min(op.total, pagina * op.porPagina);
    return h('div', { class: 'paginador' },
      h('span', null, op.total ? 'Mostrando ' + desde + '–' + hasta + ' de ' + U.formatoNumero(op.total) : 'Sin resultados'),
      (op.tamanos || paginas > 1) && h('div', { class: 'fila-sm' },
        op.tamanos && h('label', { class: 'chico paginador-cantidad' }, 'Tickets por página',
          h('select', { value: op.porPagina, onChange: (e) => op.alCambiarCantidad(e.target.value) },
            op.tamanos.map((n) => h('option', { value: n }, n)))),
        paginas > 1 && [
          h('button', { type: 'button', class: 'btn btn-neutro btn-sm', disabled: pagina <= 1, onClick: () => op.alCambiar(pagina - 1) }, icono('flechaIzq', 'i-sm'), 'Anterior'),
          h('label', { class: 'chico' }, 'Página',
            h('select', { value: pagina, 'aria-label': 'Número de página', onChange: (e) => op.alCambiar(Number(e.target.value)) },
              Array.from({ length: paginas }, (_, i) => h('option', { value: i + 1 }, i + 1))),
            'de ' + paginas),
          h('button', { type: 'button', class: 'btn btn-neutro btn-sm', disabled: pagina >= paginas, onClick: () => op.alCambiar(pagina + 1) }, 'Siguiente', icono('flechaDer', 'i-sm')),
        ]));
  }

  /** Celda de tabla que en celulares muestra su etiqueta. */
  function celda(etiquetaTxt, contenido, clase) {
    return h('td', { 'data-label': etiquetaTxt, class: clase }, contenido);
  }

  App.ui = {
    ICONOS, icono, toast, mostrarError, modal, cerrarModales, confirmar,
    badgeEstado, pistaEstado, badgeCriticidad, badgeVisibilidad, badgeSolucion, badgeOrigenSolucion, botonFavorito, duracionTicket, badgePrivado, notaPrivada,
    pendiente, avisoPendiente, aviso, nombreRol, avatar, vacio, tiempo, cabecera,
    campo, grupo, select, segmentado, valorRadio, limpiarErrores, mostrarErrores, entradaPalabras,
    galeria, lightbox, editorTexto, textoConImagenes,
    clasificacion, tarjetaSugerencia, modalSugerencia,
    paginador, celda,
  };
})(window.App = window.App || {});
