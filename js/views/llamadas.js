/* Llamadas disponibles para el alta de tickets de Ormen. */
(function (App) {
  'use strict';

  App.panelLlamadas = function (ctx, sugerencias, editor) {
    const { h } = App.util;
    const { icono, toast } = App.ui;
    const ruta = '/api/grabaciones';
    const vida = new AbortController();
    let consulta, descarga, urlAudio, reproductor, elegida;
    const pendientes = new Map();
    const lista = h('div', { class: 'll-lista' });
    const estado = h('p', { class: 'chico suave', role: 'status' });
    const detalle = h('div', { class: 'll-detalle', hidden: true });
    const recargar = h('button', { type: 'button', class: 'btn btn-fantasma btn-sm',
      'aria-label': 'Actualizar llamadas', title: 'Actualizar llamadas', onClick: cargar }, icono('refrescar', 'i-sm'));
    const indice = h('div', {}, h('div', { class: 'fila-entre ll-cabecera' },
      h('h2', {}, 'Últimas llamadas'), recargar), estado, lista);
    const llamadas = h('section', { class: 'll-panel', 'aria-label': 'Llamadas' }, indice, detalle);
    const boton = (nombre, dibujo, abrir) => h('button', { type: 'button', onClick: abrir },
      icono(dibujo, 'i-sm'), nombre);
    const tabLlamadas = boton('Llamadas', 'telefono', () => mostrar(true));
    const tabSugerencias = boton('Sugerencias', 'bombilla', () => mostrar(false));
    const panel = h('aside', { class: 'panel-sugerencias ll-lateral', 'aria-label': 'Ayuda para crear el ticket' },
      h('div', { class: 'll-tabs' }, tabSugerencias, tabLlamadas), sugerencias, llamadas);
    function mostrar(ver) {
      llamadas.hidden = !ver;
      sugerencias.hidden = ver;
      tabLlamadas.setAttribute('aria-pressed', String(ver));
      tabSugerencias.setAttribute('aria-pressed', String(!ver));
      if (!ver) reproductor?.pause();
      if (ver) cargar();
    }

    const dos = n => String(n).padStart(2, '0');
    function fecha(g) {
      const d = new Date(g.fechaHora);
      return dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + ' · ' + dos(d.getHours()) + ':' + dos(d.getMinutes());
    }
    function duracion(g) {
      const s = Math.round(g.duracionSegundos);
      return Math.floor(s / 60) + ':' + dos(s % 60);
    }
    const endpoint = g => ruta + '/' + encodeURIComponent(g.id);
    function fila(g) {
      const rotulo = pendientes.has(g.id) ? 'Procesando…' : g.tieneTranscripcion ? 'Transcripta' : '';
      return h('button', { type: 'button', class: 'll-fila', onClick: () => abrir(g), dataset: { id: g.id } },
        h('span', { class: 'll-datos' }, h('strong', {}, g.telefono),
          h('span', {}, [g.etiqueta, 'Int. ' + g.interno].filter(Boolean).join(' · '))),
        h('span', { class: 'll-hora' }, fecha(g), h('span', { class: 'll-meta' },
          rotulo && h('span', { class: g.tieneTranscripcion ? 'll-lista-ok' : '' }, rotulo), duracion(g))),
        icono('derecha', 'i-sm'),
        g.transcribiendoPor && !pendientes.has(g.id) &&
          h('span', { class: 'll-ocupada' }, g.transcribiendoPor + ' transcribiendo…'));
    }
    async function pedir(url, signal, method = 'GET') {
      const res = await fetch(App.config.apiUrl + url, {
        method, signal, headers: { Authorization: 'Bearer ' + App.auth.token() },
      });
      if (!res.ok) {
        const problema = await res.json().catch(() => null);
        if (res.status === 409 && problema?.transcribiendoPor) {
          throw Object.assign(new Error('Transcripción en curso'), { operador: problema.transcribiendoPor });
        }
        throw new Error(res.status === 404 ? 'La grabación o el texto ya no están disponibles.' :
          res.status === 401 ? 'Tu sesión venció. Volvé a ingresar.' :
          problema?.title || 'No se pudo completar la solicitud. Volvé a intentar.');
      }
      return res;
    }
    async function cargar() {
      if (vida.signal.aborted) return;
      consulta?.abort();
      consulta = new AbortController();
      const { signal } = consulta;
      recargar.disabled = true;
      estado.textContent = 'Actualizando llamadas…';
      try {
        const res = await pedir(ruta, signal);
        const datos = await res.json();
        if (signal.aborted) return;
        estado.textContent = res.headers.get('X-Grabaciones-Desactualizadas') ?
          'Sin conexión al origen. Se muestra el último listado guardado.' :
          datos.length ? 'Elegí una llamada para escucharla o ver su texto.' : 'Todavía no hay llamadas.';
        lista.replaceChildren(...datos.map(fila));
        const actual = datos.find(g => g.id === elegida?.id);
        if (actual && !elegida.tieneTranscripcion && !pendientes.has(actual.id)) {
          const anterior = elegida.transcribiendoPor;
          elegida.transcribiendoPor = actual.transcribiendoPor;
          if (actual.tieneTranscripcion) {
            elegida.tieneTranscripcion = true;
            leer(elegida);
          } else if (anterior !== actual.transcribiendoPor) ofrecer(elegida);
        }
      } catch (e) {
        if (!signal.aborted) estado.textContent = e.message;
      } finally {
        if (!signal.aborted) recargar.disabled = false;
      }
    }
    function liberar() {
      descarga?.abort();
      reproductor?.pause();
      if (urlAudio) URL.revokeObjectURL(urlAudio);
      urlAudio = reproductor = elegida = null;
    }
    const texto = h('div', { class: 'll-texto' });
    function abrir(g) {
      liberar();
      elegida = g;
      indice.hidden = true;
      detalle.hidden = false;
      const volver = h('button', { type: 'button', class: 'btn btn-fantasma btn-sm', onClick() {
        liberar();
        detalle.hidden = true;
        indice.hidden = false;
        Array.from(lista.children).find(f => f.dataset.id === g.id)?.focus();
      } }, icono('flechaIzq', 'i-sm'), 'Todas las llamadas');
      const audio = h('div', { class: 'll-audio' });
      detalle.replaceChildren(volver, h('div', {}, h('h2', {}, g.telefono),
        h('p', { class: 'suave chico' }, [g.etiqueta, 'Int. ' + g.interno, fecha(g), duracion(g)].filter(Boolean).join(' · '))),
        audio, texto);
      volver.focus({ preventScroll: true });
      cargarAudio(g, audio);
      if (pendientes.has(g.id)) esperar(g, pendientes.get(g.id));
      else if (g.tieneTranscripcion) leer(g);
      else ofrecer(g);
    }
    async function cargarAudio(g, zona) {
      descarga = new AbortController();
      const { signal } = descarga;
      zona.textContent = 'Cargando audio…';
      try {
        const res = await pedir(endpoint(g) + '/audio', signal);
        const blob = await res.blob();
        if (signal.aborted) return;
        urlAudio = URL.createObjectURL(blob);
        reproductor = h('audio', { controls: true, src: urlAudio, 'aria-label': 'Audio de la llamada' });
        reproductor.addEventListener('error', () => {
          if (!signal.aborted) zona.textContent = 'No se pudo reproducir este audio.';
        }, { once: true });
        zona.replaceChildren(reproductor);
      } catch {
        if (!signal.aborted) zona.replaceChildren('Audio no disponible. ',
          h('button', { type: 'button', class: 'btn btn-neutro btn-sm', onClick: () => cargarAudio(g, zona) }, 'Reintentar'));
      }
    }
    function ofrecer(g, error) {
      if (g.transcribiendoPor && !g.tieneTranscripcion) {
        texto.replaceChildren(
          h('p', { class: 'll-ocupada', role: 'status' }, g.transcribiendoPor + ' transcribiendo…'),
          h('p', { class: 'chico suave' }, 'El texto aparecerá acá cuando esté listo.'),
          h('button', { type: 'button', class: 'btn btn-neutro', onClick: cargar }, 'Actualizar estado'));
        return;
      }
      const accion = h('button', { type: 'button', class: 'btn btn-primario', onClick() {
        if (g.tieneTranscripcion) return leer(g);
        const solicitud = pedir(endpoint(g) + '/transcribir', vida.signal, 'POST').then(r => r.json());
        pendientes.set(g.id, solicitud);
        esperar(g, solicitud);
        cargar();
      } }, icono('documento', 'i-sm'), error ? 'Reintentar' : 'Transcribir llamada');
      texto.replaceChildren(h('p', { class: 'chico suave', role: 'status' },
        error || 'Podés seguir completando el ticket mientras se genera el texto.'), accion);
    }
    async function leer(g) {
      texto.replaceChildren(h('p', { role: 'status' }, 'Buscando transcripción…'));
      try {
        const res = await pedir(endpoint(g) + '/transcripcion', vida.signal);
        presentar(g, await res.json());
      } catch (e) { if (elegida === g) ofrecer(g, e.message); }
    }
    async function esperar(g, solicitud) {
      texto.replaceChildren(h('p', { role: 'status', class: 'll-espera' }, 'Transcribiendo la llamada…'),
        h('p', { class: 'chico suave' }, 'Podés seguir escribiendo en el ticket.'));
      try { presentar(g, await solicitud); }
      catch (e) {
        if (e.operador) g.transcribiendoPor = e.operador;
        if (elegida === g) ofrecer(g, e.message);
      }
      finally {
        if (pendientes.delete(g.id)) cargar();
      }
    }
    function presentar(g, resultado) {
      if (elegida !== g) return;
      g.tieneTranscripcion = true;
      const area = h('textarea', { class: 'control ll-fragmento', readonly: true, value: resultado.texto,
        'aria-label': 'Transcripción de la llamada', spellcheck: 'false' });
      const seleccion = () => area.value.slice(area.selectionStart, area.selectionEnd).trim();
      const agregar = h('button', { type: 'button', class: 'btn btn-primario', disabled: true, onClick() {
        const fragmento = seleccion();
        if (!fragmento) return;
        editor.agregarFragmento(fragmento);
        area.setSelectionRange(0, 0);
        agregar.disabled = true;
        toast('Fragmento agregado a la descripción.');
      } }, icono('flechaIzq', 'i-sm'), 'Agregar a la descripción');
      const actualizar = () => { agregar.disabled = !seleccion(); };
      for (const evento of ['select', 'selectionchange', 'keyup', 'pointerup']) area.addEventListener(evento, actualizar);
      texto.replaceChildren(h('div', { class: 'fila-entre' }, h('h3', {}, 'Transcripción'),
        h('span', { class: 'll-lista-ok' }, resultado.modelo)),
        h('p', { class: 'chico suave' }, 'Seleccioná el fragmento que quieras agregar o copialo con Ctrl+C.'),
        area, agregar);
    }
    mostrar(false);
    window.addEventListener('grabacionesCambiaron', cargar);
    ctx.alSalir(() => {
      window.removeEventListener('grabacionesCambiaron', cargar);
      vida.abort();
      consulta?.abort();
      liberar();
    });
    return panel;
  };
})(window.App = window.App || {});
