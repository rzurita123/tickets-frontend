/* Filtros por días del calendario local. Los dos extremos son opcionales e inclusivos. */
(function (App) {
  'use strict';
  const U = App.util;
  const h = U.h;
  const clave = U.claveDia;
  const fecha = (v) => new Date(v + 'T00:00:00');
  const sumar = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const mes = (d, n, dia = 1) => new Date(d.getFullYear(), d.getMonth() + n, dia);
  const lunes = (d) => sumar(d, -((d.getDay() + 6) % 7));
  const valido = (v) => /^[1-9]\d{3}-\d{2}-\d{2}$/.test(v || '') && clave(fecha(v)) === v;

  function normalizar(q) {
    for (const k of ['desde', 'hasta']) if (!valido(q[k])) q[k] = '';
    if (q.desde && q.hasta && q.desde > q.hasta) [q.desde, q.hasta] = [q.hasta, q.desde];
  }

  function limites(q) {
    return {
      desde: q.desde ? +fecha(q.desde) : -Infinity,
      hasta: q.hasta ? +sumar(fecha(q.hasta), 1) : Infinity,
    };
  }

  function texto({ desde, hasta }) {
    const corto = (v) => v.split('-').reverse().join('/');
    if (!desde && !hasta) return 'Todas las fechas';
    if (!desde) return 'Hasta ' + corto(hasta);
    if (!hasta) return 'Desde ' + corto(desde);
    if (desde === hasta) return corto(desde);
    return corto(desde) + ' – ' + corto(hasta);
  }

  function periodos(hoy) {
    const semana = lunes(hoy);
    const enero = new Date(hoy.getFullYear(), 0, 1);
    const primera = hoy.getDate() <= 15;
    const ultimos = (n) => ['Últimos ' + n + ' días', sumar(hoy, 1 - n), hoy];
    const ayer = sumar(hoy, -1);
    return [
      ['Hoy', hoy, hoy], ['Ayer', ayer, ayer], ultimos(7),
      ['Esta semana', semana, sumar(semana, 6)], ['Semana pasada', sumar(semana, -7), sumar(semana, -1)], ultimos(15),
      ['Esta quincena', mes(hoy, 0, primera ? 1 : 16), primera ? mes(hoy, 0, 15) : mes(hoy, 1, 0)],
      ['Quincena pasada', primera ? mes(hoy, -1, 16) : mes(hoy, 0), primera ? mes(hoy, 0, 0) : mes(hoy, 0, 15)], ultimos(30),
      ['Este mes', mes(hoy, 0), mes(hoy, 1, 0)], ['Mes pasado', mes(hoy, -1), mes(hoy, 0, 0)], ultimos(365),
      ['Este año', enero, mes(enero, 12, 0)], ['Año pasado', mes(enero, -12), mes(enero, 0, 0)],
      ...[3, 6, 12].map((n) => ['Últimos ' + n + ' meses', mes(hoy, 1 - n), hoy]),
    ];
  }

  function selector(id, leer, aplicar) {
    const rotulo = h('span');
    const control = h('button', { id, type: 'button', class: 'control fecha-abrir', 'aria-haspopup': 'dialog', onClick: abrir },
      App.ui.icono('calendario', 'i-sm'), rotulo);
    function actualizar() {
      const r = leer();
      rotulo.textContent = r.texto || texto(r);
      control.title = rotulo.textContent;
    }
    actualizar();

    function abrir() {
      const hoy = U.inicioDelDia(new Date());
      const inicial = leer();
      let vista = mes(fecha(inicial.desde || inicial.hasta || clave(hoy)), 0);
      const campo = (nombre, valor) => h('input', { type: 'date', class: 'control', 'aria-label': nombre,
        min: '1000-01-01', max: '9999-12-31', value: valor || '' });
      const desde = campo('Desde', inicial.desde);
      const hasta = campo('Hasta', inicial.hasta);
      const meses = h('div', { class: 'fecha-meses' });
      const atajos = h('div', { class: 'fecha-atajos', hidden: true });
      const aviso = h('div', { class: 'chico suave', role: 'status' });
      const boton = (nombre, fn, attrs) => h('button', { type: 'button', onClick: fn, ...attrs }, nombre);
      const alternar = boton('Períodos rápidos', () => {
        atajos.hidden = !atajos.hidden;
        meses.hidden = !atajos.hidden;
        alternar.textContent = atajos.hidden ? 'Períodos rápidos' : 'Ver calendario';
        alternar.setAttribute('aria-expanded', String(!atajos.hidden));
        if (!atajos.hidden) pintarAtajos();
      }, { class: 'btn btn-secundario btn-sm', 'aria-expanded': 'false' });

      function marcar() {
        const a = desde.value;
        const b = hasta.value;
        const error = !desde.validity.valid || !hasta.validity.valid || (a && b && a > b);
        aviso.classList.toggle('fecha-error', !!error);
        aviso.textContent = error ? 'Revisá las fechas. Desde no puede ser posterior a Hasta.'
          : a && !b ? 'Elegí Hasta o aplicá solo la fecha de inicio.'
          : 'Podés dejar Desde o Hasta sin completar. Se incluye el día final.';
        meses.querySelectorAll('[data-dia]').forEach((el) => {
          const dia = el.dataset.dia;
          el.setAttribute('aria-pressed', String(dia === a || dia === b));
          el.classList.toggle('intermedio', !!(a && b && dia > a && dia < b));
        });
        return !error;
      }

      function elegir(v) {
        if (!desde.value || hasta.value) {
          desde.value = v;
          hasta.value = '';
        } else if (v < desde.value) {
          hasta.value = desde.value;
          desde.value = v;
        } else hasta.value = v;
        marcar();
      }

      function seleccionar(a, b) {
        desde.value = clave(a);
        hasta.value = clave(b);
        marcar();
      }

      function pintarMeses() {
        U.vaciar(meses);
        for (let i = 0; i < 3; i++) {
          const inicio = mes(vista, i);
          if (inicio.getFullYear() > 9999) break;
          const grilla = h('div', { class: 'fecha-grilla' },
            ['Sem', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((s) => h('span', null, s)));
          for (let n = 1; n <= mes(inicio, 1, 0).getDate(); n++) {
            const d = mes(inicio, 0, n);
            const v = clave(d);
            if (n === 1 || d.getDay() === 1) {
              const a = lunes(d);
              const b = sumar(a, 6);
              const titulo = 'Seleccionar semana del ' + U.fecha(a) + ' al ' + U.fecha(b);
              grilla.append(boton('›', () => seleccionar(a, b), {
                class: 'fecha-semana', title: titulo, 'aria-label': titulo,
              }));
            }
            grilla.append(boton(String(n), () => elegir(v), {
              dataset: { dia: v }, 'aria-label': U.fecha(d), 'aria-current': v === clave(hoy) ? 'date' : null,
              style: n === 1 ? { gridColumnStart: (d.getDay() || 7) + 1 } : null,
            }));
          }
          meses.append(h('section', null, h('h3', null, U.capitalizar(U.mesLargo(inicio))), grilla));
        }
        marcar();
      }

      function pintarAtajos() {
        U.vaciar(atajos);
        const enero = new Date(vista.getFullYear(), 0, 1);
        function opcion([nombre, a, b]) {
          return boton(nombre, () => {
            seleccionar(a, b);
            vista = mes(a, 0);
            alternar.click();
            pintarMeses();
            alternar.focus();
          });
        }
        const grupo = (titulo, opciones) => h('section', null, h('h3', null, titulo),
          h('div', null, opciones.map(opcion)));
        const bloques = (n, tipo) => Array.from({ length: 12 / n }, (_, i) =>
          [(i + 1) + '.º ' + tipo, mes(enero, i * n), mes(enero, (i + 1) * n, 0)]);
        const calendario = bloques(1, 'mes').map(([, a, b]) => {
          const nombre = U.mesLargo(a).split(' ')[0];
          const mitad = mes(a, 0, 15);
          return h('div', { class: 'fecha-quincenas' }, opcion([nombre, a, b]),
            ...[[a, mitad], [sumar(mitad, 1), b]].map(([inicio, fin], i) => {
              const btn = opcion([(i + 1) + '.ª', inicio, fin]);
              btn.title = (i ? 'Segunda' : 'Primera') + ' quincena de ' + nombre;
              btn.setAttribute('aria-label', btn.title);
              return btn;
            }));
        });
        atajos.append(grupo('Períodos comunes', periodos(hoy)),
          grupo('Períodos comerciales · ' + vista.getFullYear(), [...bloques(3, 'trimestre'), ...bloques(6, 'semestre')]),
          h('section', null, h('h3', null, 'Meses y quincenas · ' + vista.getFullYear()), h('div', null, calendario)));
      }

      function mover(n) {
        const d = mes(vista, n * (atajos.hidden ? 1 : 12));
        if (d.getFullYear() < 1000 || d.getFullYear() > 9999) return;
        vista = d;
        pintarMeses();
        if (!atajos.hidden) pintarAtajos();
      }
      for (const input of [desde, hasta]) input.addEventListener('change', () => {
        if (valido(input.value)) vista = mes(fecha(input.value), 0);
        pintarMeses();
        if (!atajos.hidden) pintarAtajos();
      });
      function confirmar(a, b) {
        aplicar(a, b);
        actualizar();
      }
      pintarMeses();
      App.ui.modal({
        titulo: 'Seleccionar período', tamano: 'ancho', clase: 'fecha-modal',
        cuerpo: [
          h('div', { class: 'fecha-campos' }, h('label', null, 'Desde', desde), h('label', null, 'Hasta', hasta),
            alternar, boton('‹', () => mover(-1), { class: 'btn btn-neutro', 'aria-label': 'Retroceder' }),
            boton('›', () => mover(1), { class: 'btn btn-neutro', 'aria-label': 'Avanzar' })),
          meses, atajos, aviso,
        ],
        acciones: [
          { texto: 'Todas las fechas', clase: 'btn-fantasma', fn: () => confirmar('', '') },
          { texto: 'Cancelar', clase: 'btn-neutro' },
          { texto: 'Aplicar', clase: 'btn-primario', fn: () => marcar() ? confirmar(desde.value, hasta.value) : false },
        ],
      });
    }
    return { control, actualizar };
  }

  App.fechas = { selector, texto, limites, normalizar, periodos };
})(window.App);
