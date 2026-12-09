/* Alta de tickets. */
(function (App) {
  'use strict';

  const U = App.util;
  const h = U.h;

  function formularioTicket(ctx, op) {
    const S = App.store;
    const ui = App.ui;
    const u = ctx.usuario;
    const esOperador = S.esOrmen(u); // Mesa de ayuda o administración
    // ORMEN elige la localidad; el cliente usa la suya.
    const eligeLocalidad = u.rol !== 'CLIENTE';
    const b = op.borrador || null;
    const pre = op.prefill || {}; // datos que llegan desde la búsqueda de soluciones
    // ORMEN elige Cerrado o Pendiente; el del cliente queda Abierto.
    const esCliente = u.rol === 'CLIENTE';
    let modo = !b && !esCliente && op.modoInicial === 'resuelto' ? 'resuelto' : 'nuevo';
    let solucionCatalogoId = null;
    let ticketOrigen = null; // número del ticket del que se copió la solución (sólo informativo)
    const marcar = () => ctx.marcarSucio(true);

    // ------------------------------------------------------- Controles ---
    const selLocalidad = eligeLocalidad
      ? ui.select({ id: 't-localidad', vacio: 'Elegí la localidad del cliente', valor: b ? b.localidadId : pre.localidadId || '', opciones: S.localidades(true).map((l) => ({ valor: l.id, texto: l.nombre })) })
      : h('input', { id: 't-localidad', class: 'control', type: 'text', readonly: true, value: S.nombre('localidades', u.localidadId) });
    const selSistema = ui.select({ id: 't-sistema', vacio: 'Elegí el sistema o servicio', valor: b ? b.sistemaId : pre.sistemaId || '', opciones: S.sistemas(true).map((s) => ({ valor: s.id, texto: s.nombre })) });
    const selSub = h('select', { id: 't-subsistema', class: 'control' });
    function cargarSubsistemas(valor) {
      U.vaciar(selSub);
      const subs = selSistema.value ? S.subsistemasDe(selSistema.value, true) : [];
      selSub.append(h('option', { value: '' }, selSistema.value ? 'Sin subsistema' : 'Elegí primero el sistema'));
      subs.forEach((x) => selSub.append(h('option', { value: x.id }, x.nombre)));
      selSub.disabled = !selSistema.value;
      selSub.value = valor && subs.some((x) => x.id === valor) ? valor : '';
    }
    cargarSubsistemas(b ? b.subsistemaId : pre.subsistemaId || '');
    selSistema.addEventListener('change', () => cargarSubsistemas(''));

    const ordenCriticidad = { 'cri-alta': 1, 'cri-media': 2, 'cri-baja': 3 };
    const criticidades = S.catalogo('criticidades', true)
      .sort((a, b) => (ordenCriticidad[a.id] ?? 4) - (ordenCriticidad[b.id] ?? 4));
    const segCri = ui.segmentado({
      nombre: 'criticidad', valor: b?.criticidadId ?? '',
      opciones: criticidades.map((c) => ({ valor: c.id, texto: c.nombre, punto: ordenCriticidad[c.id] ? c.id : c.clase })),
    });
    const selTipoProblema = esOperador ? ui.select({ id: 't-tipo-problema', valor: (b && b.tipoProblemaId) || 'tp-nodef', opciones: S.catalogo('tiposProblema', true).map((x) => ({ valor: x.id, texto: x.nombre })) }) : null;
    const inTitulo = h('input', { id: 't-titulo', class: 'control', type: 'text', maxlength: '120', autocomplete: 'off', value: b ? b.titulo : pre.titulo || '', placeholder: 'Por ejemplo: la impresora de la terminal no imprime' });
    const etiquetaDescripcion = b && esOperador ? 'Anotaciones del incidente' : 'Descripción';
    // Las imágenes se pegan dentro del texto.
    const editorDesc = ui.editorTexto({
      id: 't-descripcion', filas: 6, etiqueta: etiquetaDescripcion,
      valor: b ? b.descripcion : pre.descripcion || '', adjuntos: b ? b.adjuntos : [],
      placeholder: (esOperador ? 'Qué cuenta la agencia: qué pasa, desde cuándo, qué mensaje aparece…' : 'Contanos qué pasa, desde cuándo y qué mensaje aparece en pantalla.') + ' Podés pegar capturas acá mismo.',
    });
    const inDesc = editorDesc.el;

    // Si se resolvió en la llamada, la resolución va en la descripción.
    const basadaEn = h('div', { class: 'fila-sm' });

    function pintarBasadaEn() {
      U.vaciar(basadaEn);
      if (solucionCatalogoId) {
        const s = S.solucion(solucionCatalogoId);
        basadaEn.append(h('span', { class: 'chip-activo' }, ui.icono('libro', 'i-sm'), 'Basada en la solución reutilizable «' + (s ? s.titulo : '') + '»',
          h('button', { type: 'button', 'aria-label': 'Quitar la referencia a la solución reutilizable', onClick: () => { solucionCatalogoId = null; pintarBasadaEn(); marcar(); } }, ui.icono('x', 'i-sm'))));
      } else if (ticketOrigen) {
        basadaEn.append(h('span', { class: 'chip-activo' }, ui.icono('ticket', 'i-sm'), 'Se agregó la resolución del ticket #' + ticketOrigen));
      }
    }
    pintarBasadaEn();

    const tituloPagina = h('h1', { id: 'titulo-pagina', tabindex: '-1', class: 'sr-only' });

    // ------------------------------------------------------- Secciones ---
    const chkPrivado = esCliente ? null : h('input', { type: 'checkbox', id: 't-privado', checked: b ? !!b.privado : true });
    const iconoPrivado = esCliente ? null : h('span', { class: 'candado-privado', 'aria-hidden': 'true' });
    function pintarPrivacidad(animar) {
      if (!iconoPrivado) return;
      U.vaciar(iconoPrivado).append(ui.icono(chkPrivado.checked ? 'candado' : 'candadoAbierto'));
      iconoPrivado.classList.toggle('es-privado', chkPrivado.checked);
      if (!animar) return;
      iconoPrivado.classList.remove('cambio-privacidad');
      requestAnimationFrame(() => iconoPrivado.classList.add('cambio-privacidad'));
    }
    if (chkPrivado) chkPrivado.addEventListener('change', () => pintarPrivacidad(true));
    pintarPrivacidad();
    const segModo = b ? null : esCliente
      ? h('div', { class: 'modo-fijo' },
        h('strong', null, 'Abierto'), h('span', null, App.api.activa
          ? 'Mesa de ayuda lo va a tomar.'
          : 'Mesa de ayuda lo va a tomar y te avisamos por correo cuando haya novedades.'))
      : h('fieldset', { class: 'modo-registro modo-ormen' },
        h('legend', { class: 'sr-only' }, '¿Cómo queda el ticket?'),
        ui.segmentado({
          nombre: 'modo',
          valor: modo,
          opciones: [
            { valor: 'resuelto', texto: 'Cerrado', detalle: 'Se resolvió durante la llamada', icono: 'checkCirculo' },
            { valor: 'nuevo', texto: 'Pendiente', detalle: 'Todavía no está resuelto', icono: 'reloj' },
          ],
          onChange: (v) => cambiarModo(v),
        }));

    const opcionesDatos = h('div', { class: 'datos-opciones' },
      h('fieldset', { class: ['campo', 'criticidad-inline'], dataset: { campo: 'criticidadId' }, 'aria-describedby': 'criticidadId-error' },
        h('legend', null,
          h('span', { id: 'criticidad-info', class: 'info-control', title: 'Alta: impacto crítico. Media: afecta parte del servicio. Baja: inconveniente menor.', 'aria-label': 'Información sobre criticidad' }, ui.icono('info', 'i-sm')),
          'Criticidad'),
        segCri,
        h('div', { class: 'error-campo', id: 'criticidadId-error', hidden: true })));

    const cardDatos = h('section', { class: 'hoja-seccion pila', 'aria-labelledby': 'sec-datos' },
      h('h2', { id: 'sec-datos' }, 'Datos del ticket'),
      h('div', { class: 'datos-layout' },
        h('div', { class: 'datos-campos' },
          ui.campo({ nombre: 'localidadId', id: 't-localidad', etiqueta: eligeLocalidad ? 'Localidad del cliente' : 'Localidad', requerido: eligeLocalidad, control: selLocalidad }),
          ui.campo({ nombre: 'sistemaId', id: 't-sistema', etiqueta: 'Sistema o servicio afectado', requerido: true, control: selSistema }),
          ui.campo({ nombre: 'subsistemaId', id: 't-subsistema', etiqueta: 'Subsistema', opcional: true, control: selSub }),
          esOperador ? ui.campo({ nombre: 'tipoProblemaId', id: 't-tipo-problema', etiqueta: 'Tipo de problema', opcional: true, control: selTipoProblema }) : h('div')),
        opcionesDatos));

    const cardProblema = h('section', { class: 'hoja-seccion pila', 'aria-labelledby': 'sec-problema' },
      h('div', { class: 'cabecera-problema' },
        h('h2', { id: 'sec-problema' }, 'Problema'),
        esCliente ? null : h('label', { class: 'check check-privado compacto', for: 't-privado', title: 'Marcá esta opción para que sólo ORMEN vea el ticket.' },
          chkPrivado,
          h('span', { class: 'sr-only' }, 'Ticket privado'),
          iconoPrivado,
          h('span', { class: 'info-control', 'aria-hidden': 'true' }, ui.icono('info', 'i-sm')))),
      ui.campo({ nombre: 'titulo', id: 't-titulo', etiqueta: 'Título', requerido: true, control: inTitulo }),
      ui.campo({ nombre: 'descripcion', id: 't-descripcion', etiqueta: etiquetaDescripcion, requerido: true, control: inDesc }),
      basadaEn);

    const btnCrear = h('button', { type: 'submit', class: 'btn btn-primario btn-lg' });
    const btnBorrador = App.auth.puede('borradores', u) ? h('button', { type: 'button', class: 'btn btn-neutro btn-lg', onClick: guardarBorrador }, ui.icono('borrador', 'i-sm'), 'Guardar borrador') : null;
    const btnDescartar = b ? h('button', { type: 'button', class: 'btn btn-peligro', onClick: descartar }, ui.icono('basura', 'i-sm'), 'Descartar borrador') : null;
    const rutaBorradores = App.api.activa ? '/borradores' : '/?vista=borradores';
    const acciones = h('div', { class: 'barra-form' },
      btnCrear, btnBorrador,
      h('a', { class: 'btn btn-fantasma btn-lg', href: b ? '#' + rutaBorradores : '#/' }, 'Cancelar'),
      btnDescartar && h('span', { class: 'crecer' }), btnDescartar);

    // Orden: datos del ticket, problema y modo de registro.
    const hojaForm = h('div', { class: 'hoja' }, cardDatos, cardProblema, segModo, acciones);
    const form = h('form', { class: 'pila-lg', novalidate: true, 'aria-labelledby': 'titulo-pagina' },
      hojaForm);
    const marcarErrores = (errores) => ui.mostrarErrores(form, errores, null, { soloMarca: true });
    // Elegir Cerrado o Pendiente no cuenta como un cambio sin guardar.
    const marcarSalvoModo = (e) => {
      if (e.target.name === 'modo') return;
      marcar();
      if (!form.querySelector('[aria-invalid="true"]')) return;
      const errores = S.validarTicket(leer(), u);
      form.querySelectorAll('[data-campo]').forEach((campo) => {
        if (!errores[campo.dataset.campo]) ui.limpiarErrores(campo);
      });
    };
    form.addEventListener('input', marcarSalvoModo);
    form.addEventListener('change', marcarSalvoModo);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await crear();
    });

    // ----------------------------------------------------- Sugerencias ---
    const listaSug = h('div', { class: 'sugerencias lista-scroll' });
    const estadoSug = h('p', { class: 'chico suave', 'aria-live': 'polite' });
    function actualizarSugerencias() {
      if (App.api.activa) return;
      const texto = inTitulo.value + ' ' + editorDesc.textoPlano();
      const res = App.sugerencias.buscar({ texto, sistemaId: selSistema.value, subsistemaId: selSub.value, localidadId: eligeLocalidad ? selLocalidad.value : u.localidadId });
      U.vaciar(listaSug);
      if (!texto.trim() && !selSistema.value) {
        estadoSug.textContent = 'Escribí el problema para ver soluciones parecidas.';
        return;
      }
      if (!res.length) {
        estadoSug.textContent = 'Sin coincidencias.';
        return;
      }
      estadoSug.textContent = U.plural(res.length, 'sugerencia', 'sugerencias');
      res.forEach((r) => listaSug.append(ui.tarjetaSugerencia(r, { alUsar: usarSolucion, textoUsar: 'Agregar a la descripción' })));
    }
    const actualizarDiferido = U.debounce(actualizarSugerencias, 250);
    [inTitulo, inDesc].forEach((el) => el.addEventListener('input', actualizarDiferido));
    [selSistema, selSub, selLocalidad].forEach((el) => el.addEventListener('change', actualizarSugerencias));

    /** Agrega la resolución sugerida a la descripción. */
    function agregarADescripcion(texto, adjuntos) {
      const actual = editorDesc.valor();
      const junto = actual.texto.trim() ? actual.texto.replace(/\s+$/, '') + '\n\nResolución:\n' + texto : texto;
      editorDesc.cargar(junto, actual.adjuntos.concat(adjuntos || []));
    }

    function usarSolucion(r) {
      ui.cerrarModales();
      if (modo !== 'resuelto') {
        cambiarModo('resuelto');
        const radio = form.querySelector('input[name="modo"][value="resuelto"]');
        if (radio) radio.checked = true;
        ui.toast('El ticket pasó a Cerrado. Revisá la descripción antes de crearlo.', { tipo: 'aviso' });
      }
      agregarADescripcion(r.texto, r.adjuntos);
      solucionCatalogoId = r.tipo === 'catalogo' ? r.id : r.solucionCatalogoId || null;
      ticketOrigen = r.tipo === 'ticket' ? r.ticket.numero : null;
      pintarBasadaEn();
      marcar();
      inDesc.scrollIntoView({ behavior: 'smooth', block: 'center' });
      editorDesc.area.focus({ preventScroll: true });
    }

    function cambiarModo(v) {
      modo = v;
      const elegido = modo !== null;
      hojaForm.hidden = !elegido;
      // Las sugerencias aparecen junto con el formulario, no antes.
      if (lateral) {
        lateral.hidden = !elegido;
        columnas.className = elegido ? 'dos-columnas-anchas' : 'columna-unica';
      }
      U.vaciar(btnCrear).append(ui.icono(modo === 'resuelto' ? 'checkCirculo' : 'enviar', 'i-sm'), modo === 'resuelto' ? 'Crear ticket cerrado' : 'Crear ticket');
      tituloPagina.textContent = b ? 'Continuar borrador' : 'Crear ticket';
      ctx.titulo(tituloPagina.textContent);
      if (!b && !esCliente) App.router.actualizarQuery(modo === 'resuelto' ? { modo: 'resuelto' } : {});
    }

    // ----------------------------------------------------------- Acciones ---
    function leer() {
      return {
        localidadId: eligeLocalidad ? selLocalidad.value : u.localidadId,
        sistemaId: selSistema.value,
        subsistemaId: selSub.value,
        criticidadId: ui.valorRadio(form, 'criticidad'),
        tipoProblemaId: selTipoProblema ? selTipoProblema.value : null,
        titulo: inTitulo.value,
        descripcion: editorDesc.valor().texto,
        adjuntos: editorDesc.valor().adjuntos,
      };
    }

    const botonesGuardado = [btnCrear, btnBorrador, btnDescartar].filter(Boolean);
    const bloquearGuardado = (bloqueado) => botonesGuardado.forEach((boton) => { boton.disabled = bloqueado; });

    async function crear() {
      if (btnCrear.disabled) return;
      try {
        const opciones = {
          borradorId: b ? b.id : null,
          privado: !!chkPrivado?.checked,
          registroDirecto: modo === 'resuelto',
          solucionCatalogoId: modo === 'resuelto' ? solucionCatalogoId : null,
        };
        const datos = leer();
        ui.limpiarErrores(form);
        const errores = S.validarTicket(datos, u);
        if (Object.keys(errores).length) {
          marcarErrores(errores);
          return;
        }
        bloquearGuardado(true);
        const t = await S.crearTicket(datos, u, opciones);
        ctx.marcarSucio(false);
        ui.toast(modo === 'resuelto' ? 'Ticket #' + t.numero + ' registrado como cerrado.' : 'Ticket #' + t.numero + ' creado.' + (esOperador ? ' Queda pendiente, sin asignar.' : ''));
        App.router.ir('/tickets/' + t.numero);
      } catch (e) {
        if (e.campos) marcarErrores(e.campos);
        else ui.mostrarError(e);
      } finally {
        bloquearGuardado(false);
      }
    }

    async function guardarBorrador() {
      if (btnCrear.disabled) return;
      bloquearGuardado(true);
      try {
        const nuevo = await S.guardarBorrador(leer(), u, b ? b.id : null);
        ctx.marcarSucio(false);
        ui.limpiarErrores(form);
        ui.toast('Borrador guardado.');
        if (!b) App.router.ir('/borradores/' + nuevo.id, { reemplazar: true });
        else ctx.refrescar();
      } catch (e) {
        if (e.campos) marcarErrores(e.campos);
        else ui.mostrarError(e);
      } finally {
        bloquearGuardado(false);
      }
    }

    async function descartar() {
      const ok = await ui.confirmar({ titulo: 'Descartar el borrador', mensaje: 'Se borra el borrador y lo que tenga cargado. No se puede deshacer.', textoConfirmar: 'Descartar', peligro: true });
      if (!ok || btnCrear.disabled) return;
      bloquearGuardado(true);
      try {
        await S.descartarBorrador(b.id, u);
        ctx.marcarSucio(false);
        ui.toast('Borrador descartado.');
        App.router.ir(rutaBorradores);
      } catch (e) { ui.mostrarError(e); }
      finally { bloquearGuardado(false); }
    }

    // --------------------------------------------------------- Columnas ---
    const lateral = esOperador && !App.api.activa
      ? h('aside', { class: 'panel-sugerencias', 'aria-labelledby': 'sec-sugerencias' },
        h('section', { class: 'card pila' },
          h('div', { class: 'fila-entre' },
            h('h2', { id: 'sec-sugerencias', class: 'fila-sm' }, ui.icono('bombilla'), 'Sugerencias'),
            estadoSug),
          listaSug))
      : null;

    const encabezado = h('div', { class: 'cabecera' },
      h('div', { class: 'titulos' },
        h('nav', { class: 'migas', 'aria-label': 'Ubicación' },
          b ? [h('a', { href: '#' + rutaBorradores }, 'Mis borradores'), ui.icono('derecha', 'i-sm'), h('span', { 'aria-current': 'page' }, 'Continuar')]
            : [h('a', { href: esCliente ? '#/' : '#/tickets' }, esCliente ? 'Inicio' : 'Tickets'), ui.icono('derecha', 'i-sm'), h('span', { 'aria-current': 'page' }, 'Crear')]),
        tituloPagina),
      b ? h('span', { class: 'badge contorno grande' }, ui.icono('borrador', 'i-sm'), 'Borrador · guardado ', ui.tiempo(b.actualizadoEn)) : null);

    form.classList.add('formulario-ticket');
    const columnas = h('div', { class: lateral ? 'dos-columnas-anchas' : 'columna-unica' }, form, lateral);
    cambiarModo(modo);
    if (pre.usar && modo === 'resuelto') {
      agregarADescripcion(pre.usar.texto, pre.usar.adjuntos || []);
      solucionCatalogoId = pre.usar.solucionCatalogoId || null;
      ticketOrigen = pre.usar.ticketNumero || null;
      pintarBasadaEn();
    }
    // Avisa antes de perder lo que llegó desde la búsqueda.
    if (pre.descripcion || pre.titulo || pre.usar) marcar();
    setTimeout(actualizarSugerencias, 0);

    const contenido = [
      encabezado,
      columnas,
    ];
    return h('div', { class: ['pila', 'vista-ticket-form'] }, contenido);
  }

  /** Admite datos iniciales en la dirección. */
  App.vistas.ticketNuevo = function (ctx) {
    const S = App.store;
    const q = ctx.query;
    const pre = { titulo: q.titulo || '', descripcion: q.descripcion || '', sistemaId: q.sis || '', subsistemaId: q.sub || '', localidadId: q.loc || '' };
    let modoInicial = q.modo === 'resuelto' ? 'resuelto' : 'nuevo';
    if (q.usar && S.esOrmen(ctx.usuario)) {
      const i = q.usar.indexOf(':');
      const tipo = q.usar.slice(0, i);
      const id = q.usar.slice(i + 1);
      if (tipo === 'catalogo') {
        const s = S.solucion(id);
        if (s && s.estado === 'APROBADA') {
          pre.usar = { texto: s.descripcion, adjuntos: s.adjuntos || [], solucionCatalogoId: s.id };
          if (!pre.sistemaId && s.sistemaId) { pre.sistemaId = s.sistemaId; pre.subsistemaId = s.subsistemaId || ''; }
        }
      } else if (tipo === 'ticket') {
        const t = S.ticket(id);
        if (t && t.estado === 'CERRADO' && t.solucion) {
          const cat = t.solucion.solucionCatalogoId ? S.solucion(t.solucion.solucionCatalogoId) : null;
          pre.usar = { texto: t.solucion.texto, adjuntos: S.adjuntosSolucion(t), solucionCatalogoId: cat && cat.estado === 'APROBADA' ? cat.id : null, ticketNumero: t.numero };
          if (!pre.sistemaId) { pre.sistemaId = t.sistemaId; pre.subsistemaId = t.subsistemaId || ''; }
        }
      }
      if (pre.usar) modoInicial = 'resuelto';
      else App.ui.toast('La solución o resolución elegida ya no está disponible.', { tipo: 'aviso' });
    }
    return formularioTicket(ctx, { modoInicial, prefill: pre });
  };

  App.vistas.borrador = function (ctx) {
    const b = App.store.borradorParaUsuario(ctx.params.id, ctx.usuario);
    if (!b) {
      return h('div', { class: 'card' }, h('h1', { id: 'titulo-pagina', tabindex: '-1', class: 'sr-only' }, 'Borrador no encontrado'), App.ui.vacio({
        icono: 'borrador',
        titulo: 'No encontramos el borrador',
        accion: h('a', { class: 'btn btn-primario', href: App.api.activa ? '#/borradores' : '#/?vista=borradores' }, 'Ver mis borradores'),
      }));
    }
    return formularioTicket(ctx, { borrador: b });
  };
})(window.App = window.App || {});
