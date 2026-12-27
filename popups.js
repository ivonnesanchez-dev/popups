/*! Avisos v2.2 — motor de avisos emergentes con fecha de inicio y de retiro.
 *  No necesitas editar este archivo. Los avisos se configuran en popups-config.json
 *  (usa el Panel de avisos para crearlo). Ese archivo solo tiene datos: nunca se ejecuta como código.
 */
(function () {
  'use strict';
  if (window.Avisos && window.Avisos.__cargado) return;

  var scriptActual = document.currentScript;
  var SITIO = scriptActual ? (scriptActual.getAttribute('data-sitio') || '').toLowerCase() : '';
  var MOVIL_MAX = 640;

  /* ---------- fuentes (solo de Google Fonts y solo estas) ---------- */
  var GOOGLE = {
    montserrat: 'Montserrat:wght@400;500;600;700;800',
    mulish: 'Mulish:wght@400;600;700',
    playfair: 'Playfair+Display:wght@600;700;800',
    roboto: 'Roboto:wght@400;500;700'
  };
  var PILA = {
    sistema: 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
    elegante: 'Georgia,"Times New Roman",serif',
    redondeada: '"Trebuchet MS","Avenir Next",Avenir,"Segoe UI",sans-serif',
    montserrat: '"Montserrat",system-ui,sans-serif',
    mulish: '"Mulish","Muli",system-ui,sans-serif',
    playfair: '"Playfair Display",Georgia,serif',
    roboto: '"Roboto",system-ui,sans-serif'
  };

  /* ---------- temas: colores generales + marcas ---------- */
  function tema(acento, suave, extra) {
    var t = { fondo: '#ffffff', texto: '#1f2937', acento: acento, acentoTexto: '#ffffff', suave: suave };
    for (var k in extra || {}) t[k] = extra[k];
    return t;
  }
  var TEMAS = {
    azul: tema('#2563eb', '#eff6ff'),
    verde: tema('#15803d', '#ecfdf3'),
    rojo: tema('#dc2626', '#fef2f2'),
    naranja: tema('#ea580c', '#fff7ed'),
    morado: tema('#7c3aed', '#f5f3ff'),
    rosa: tema('#db2777', '#fdf2f8'),
    dorado: tema('#b45309', '#fef3c7', { fondo: '#fffbeb', texto: '#3b2a0b' }),
    navidad: tema('#b91c1c', '#ecfdf5'),
    oscuro: tema('#facc15', '#1f2937', { fondo: '#111827', texto: '#f9fafb', acentoTexto: '#111827', oscuro: true }),

    'spring-living': {
      marca: 'Spring Living', fondo: '#ffffff', texto: '#003F53', acento: '#003F53', acentoTexto: '#ffffff',
      boton: '#B9C731', botonTexto: '#002E46', botonClaro: '#B9C731', botonClaroTexto: '#002E46',
      etiqFondo: '#EEF2C8', etiqTexto: '#315428', suave: '#EAF2F4', logoFondo: '#ffffff',
      gradiente: 'linear-gradient(90deg,#8DA83E,#003F53)',
      radial: 'radial-gradient(circle at 30% 25%,#B9C731,#003F53 72%)',
      adorno: ['#B9C731', '#8CA83D', '#315428', '#003F53'],
      titulo: 'montserrat', cuerpo: 'montserrat'
    },
    horizon: {
      marca: 'Horizon', fondo: '#ffffff', texto: '#34401C', acento: '#34401C', acentoTexto: '#ffffff',
      boton: '#592333', botonTexto: '#ffffff', botonClaro: '#ffffff', botonClaroTexto: '#34401C',
      etiqFondo: '#C2BDA0', etiqTexto: '#34401C', suave: '#F4F2EA', logoFondo: '#ffffff',
      gradiente: 'linear-gradient(135deg,#666F36,#34401C)',
      radial: 'radial-gradient(circle at 30% 25%,#666F36,#34401C 72%)',
      adorno: ['#C2BDA0', '#666F36', '#592333', '#34401C'],
      titulo: 'montserrat', cuerpo: 'mulish'
    },
    metta: {
      marca: 'METTA', fondo: '#ffffff', texto: '#0C1F40', acento: '#0C1F40', acentoTexto: '#ffffff',
      boton: '#7BAC75', botonTexto: '#0C1F40', botonClaro: '#CDE6CD', botonClaroTexto: '#0C1F40',
      etiqFondo: '#CDE6CD', etiqTexto: '#0C1F40', suave: '#EEF6EE', logoFondo: '#ffffff',
      gradiente: 'linear-gradient(135deg,#6A85A2,#0C1F40)',
      radial: 'radial-gradient(circle at 30% 25%,#587892,#0C1F40 72%)',
      adorno: ['#7BAC75', '#CDE6CD', '#6A85A2', '#88AC86'],
      titulo: 'playfair', cuerpo: 'roboto'
    }
  };

  var PLANTILLAS = { clasico: 1, destacado: 1, imagen: 1, banner: 1, esquina: 1 };
  var FONDOS = { color: 1, degradado: 1, radial: 1, nieve: 1, confeti: 1, puntos: 1, ondas: 1, rayas: 1, imagen: 1 };
  
  var ICONO_X = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  var CSS = [
    ':host{all:initial}',
    '*,*::before,*::after{box-sizing:border-box}',
    '.avz{font-family:var(--fuente);color:var(--texto);font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased;transition:opacity .2s}',
    '.avz.saliendo{opacity:0}',
    '.capa{position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:20px;z-index:2147483000;animation:avz-fade .25s ease both}',
    '.tarjeta{position:relative;background:var(--fondo);color:var(--texto);width:100%;max-width:var(--ancho);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.28);overflow:hidden auto;max-height:calc(100vh - 40px);animation:avz-subir .32s cubic-bezier(.2,.8,.2,1) both}',
    '.cuerpo{padding:30px 30px 26px}',
    '.centro .cuerpo,.centro .cabecera{text-align:center}.centro .acciones{justify-content:center}',
    '.etiqueta{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.04em;color:var(--etiqTexto);background:var(--etiqFondo);padding:4px 11px;border-radius:999px;margin:0 0 12px}',
    '.titulo{display:block;font-family:var(--fuenteTitulo);font-size:var(--t-titulo,24px);font-weight:800;line-height:1.2;margin:0 0 10px;color:inherit}',
    '.f-playfair .titulo{font-weight:700}',
    '.texto{font-size:var(--t-texto,16px);margin:0;opacity:.85}',
    '.acciones{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}',
    '.btn{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:700;font-size:15px;padding:12px 22px;min-height:44px;border-radius:10px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;background:var(--boton);color:var(--botonTexto);transition:filter .15s,transform .15s}',
    '.btn:hover{filter:brightness(1.08)}.btn:active{transform:scale(.98)}',
    '.btn:focus-visible,.x:focus-visible{outline:3px solid var(--acento);outline-offset:2px}',
    '.btn.sec{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor;opacity:.75}',
    '.x{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.07);color:var(--texto);cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2;padding:0}',
    '.x:hover{background:rgba(0,0,0,.14)}.oscuro .x{background:rgba(255,255,255,.12)}',
    '.m{display:none!important}',
    '.logo{display:flex;width:fit-content;align-items:center;justify-content:center;background:var(--logoFondo);border-radius:10px;padding:8px 12px;margin:0 0 16px;max-width:100%}',
    '.centro .logo{margin-left:auto;margin-right:auto}',
    '.logo img{display:block;height:var(--logoAlto,40px);width:auto;max-width:220px;object-fit:contain}',
    /* fondos */
    '.sobre-oscuro{color:#ffffff!important}',
    '.sobre-oscuro .texto{opacity:.92}',
    '.sobre-oscuro .etiqueta{background:rgba(255,255,255,.18);color:#ffffff}',
    '.sobre-oscuro .btn{background:var(--botonClaro);color:var(--botonClaroTexto)}',
    '.sobre-oscuro .btn.sec{background:transparent;color:#ffffff}',
    '.sobre-oscuro .x,.sobre-oscuro~.x{background:rgba(255,255,255,.2);color:#ffffff}',
    '.f-img{background-image:var(--capa),var(--img)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}',
    /* destacado */
    '.cabecera{background:var(--acento);color:var(--acentoTexto);padding:34px 30px 26px}',
    '.cabecera .etiqueta{background:rgba(255,255,255,.2);color:inherit}',
    '.cabecera .titulo{font-size:calc(var(--t-titulo,24px) + 6px);margin:0}',
    '.p-destacado>.x{background:rgba(255,255,255,.2);color:var(--acentoTexto)}',
    '.cabecera.sobre-claro{color:var(--texto)}',
    '.cabecera.sobre-claro .etiqueta{background:var(--etiqFondo);color:var(--etiqTexto)}',
    '.p-destacado.claro-arriba>.x{background:rgba(0,0,0,.07);color:var(--texto)}',
    /* imagen */
    '.p-imagen{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);max-width:var(--ancho-img)}',
    '.p-imagen.sin-foto{display:block;max-width:var(--ancho)}',
    '.foto{background:var(--suave) center/cover no-repeat;min-height:280px}',
    '.p-imagen .cuerpo{align-self:stretch;display:flex;flex-direction:column;justify-content:center}',
    '.p-imagen .cuerpo>*{align-self:flex-start}.centro .p-imagen .cuerpo>*{align-self:center}',
    /* banner */
    '.banner{position:fixed;left:0;right:0;z-index:2147483000;background:var(--acento);color:var(--acentoTexto);padding:12px 60px 12px 20px;display:flex;align-items:center;justify-content:center;gap:12px 18px;flex-wrap:wrap;box-shadow:0 4px 20px rgba(0,0,0,.15);animation:avz-fade .3s ease both}',
    '.banner.arriba{top:0}.banner.abajo{bottom:0}',
    '.banner .logo{display:inline-flex;margin:0;padding:5px 9px}.banner .logo img{height:26px}',
    '.banner .titulo{display:inline;font-size:16px;margin:0 6px 0 0}',
    '.banner .texto{display:inline;font-size:15px;opacity:.95}',
    '.banner .acciones{margin:0}',
    '.banner .btn{background:var(--botonClaro);color:var(--botonClaroTexto);padding:8px 16px;min-height:38px;font-size:14px}',
    '.banner .btn.sec{background:transparent;color:inherit}',
    '.banner .x{top:50%;transform:translateY(-50%);background:rgba(255,255,255,.18);color:inherit}',
    '.banner.sobre-claro{color:var(--texto)}',
    '.banner.sobre-claro .btn{background:var(--boton);color:var(--botonTexto)}',
    '.banner.sobre-claro .btn.sec{background:transparent;color:inherit}',
    '.banner.sobre-claro .x{background:rgba(0,0,0,.07)}',
    /* esquina */
    '.esquina{position:fixed;right:20px;bottom:20px;max-width:360px;width:calc(100% - 40px);z-index:2147483000}',
    '.esquina .cuerpo{padding:22px 22px 20px}',
    '.esquina .titulo{font-size:calc(var(--t-titulo,24px) - 5px);padding-right:30px}',
    '.esquina .acciones{margin-top:16px}',
    '.esquina .logo{margin-bottom:12px}.esquina .logo img{height:32px}',
    /* móvil */
    '@media (max-width:' + MOVIL_MAX + 'px){',
    '  .avz{--t-titulo:var(--tm-titulo,21px);--t-texto:var(--tm-texto,15px)}',
    '  .con-m .d{display:none!important}.con-m .m{display:block!important}.con-m .banner .m{display:inline!important}',
    '  .f-img.f-img-m{background-image:var(--capa),var(--img-m)!important}',
    '  .capa{padding:14px}',
    '  .cuerpo{padding:26px 22px 22px}',
    '  .cabecera{padding:30px 22px 20px}',
    '  .p-imagen{display:block}',
    '  .foto{min-height:170px}',
    '  .acciones .btn{flex:1 1 100%}',
    '  .hoja .capa{align-items:flex-end;padding:0}',
    '  .hoja .tarjeta{border-radius:20px 20px 0 0;max-width:none;max-height:88vh;animation-name:avz-hoja}',
    '  .banner{padding:12px 54px 12px 16px;justify-content:flex-start}',
    '  .banner .acciones .btn{flex:0 0 auto}',
    '  .esquina{right:12px;left:12px;bottom:12px;width:auto;max-width:none}',
    '  .logo img{height:calc(var(--logoAlto,40px) - 6px)}',
    '}',
    '@keyframes avz-fade{from{opacity:0}to{opacity:1}}',
    '@keyframes avz-subir{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}',
    '@keyframes avz-hoja{from{transform:translateY(100%)}to{transform:none}}',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'
  ].join('\n');

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function formato(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }
  // Solo enlaces web normales; nunca javascript:
  function enlaceSeguro(u) {
    u = String(u || '').trim();
    if (/^(https?:|mailto:|tel:|\/|#|\?)/i.test(u)) return u;
    if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(u)) return 'https://' + u;
    return '#';
  }
  // Solo imágenes https (o data:image para la vista previa del panel)
  function imagenSegura(u) {
    u = String(u || '').trim();
    if (/^https:\/\//i.test(u) || /^data:image\/(png|jpe?g|gif|webp|svg\+xml)[;,]/i.test(u)) return u;
    if (/^\/[^\/]/.test(u)) return u;
    return '';
  }
  function cssUrl(u) { return 'url("' + u.replace(/["\\\n\r]/g, encodeURIComponent) + '")'; }
  function colorValido(c) { return typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c); }
  function contraste(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 165 ? '#111827' : '#ffffff';
  }
  function slug(s) {
    return String(s || 'aviso').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'aviso';
  }
  function own(o, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }
  function svgUrl(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }

  var fuentesCargadas = {};
  function cargarFuentes(claves) {
    var faltan = claves.filter(function (k) { return own(GOOGLE, k) && !fuentesCargadas[k]; });
    if (!faltan.length) return;
    faltan.forEach(function (k) { fuentesCargadas[k] = 1; });
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + faltan.map(function (k) { return 'family=' + GOOGLE[k]; }).join('&') + '&display=swap';
    (document.head || document.documentElement).appendChild(l);
  }

  // "2026-12-24 18:00" + zona "-05:00" → Date.  null = sin fecha, undefined = fecha mal escrita
  function fecha(txt, zona, esFin) {
    if (!txt) return null;
    var t = String(txt).trim().replace(' ', 'T');
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) t += esFin ? 'T23:59:59' : 'T00:00:00';
    else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t)) t += ':00';
    if (!/(Z|[+-]\d{2}:\d{2})$/.test(t)) t += (/^[+-]\d{2}:\d{2}$/.test(zona || '') ? zona : '-05:00');
    var d = new Date(t);
    return isNaN(d.getTime()) ? undefined : d;
  }

  function leer(k, sesion) { try { return (sesion ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
  function guardar(k, v, sesion) { try { (sesion ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* sin almacenamiento */ } }

  function yaVisto(a) {
    var f = a.frecuencia || 'cada-dia', k = 'avz-' + a.id;
    if (f === 'siempre') return false;
    if (f === 'por-visita') return !!leer(k, true);
    var v = leer(k);
    if (!v) return false;
    if (f === 'una-vez') return true;
    return (Date.now() - Number(v)) < 86400000;
  }
  function marcarVisto(a) {
    var f = a.frecuencia || 'cada-dia', k = 'avz-' + a.id;
    if (f === 'siempre') return;
    if (f === 'por-visita') guardar(k, '1', true); else guardar(k, String(Date.now()));
  }

  function esMovil() {
    return window.matchMedia ? window.matchMedia('(max-width:' + MOVIL_MAX + 'px)').matches : window.innerWidth <= MOVIL_MAX;
  }

  /* ---------- páginas ---------- */
  // Acepta "/tienda", "tienda", "https://misitio.com/tienda/". Termina en * para incluir subpáginas.
  function limpiarRuta(p) {
    p = String(p == null ? '' : p).trim();
    if (!p) return '';
    var m = p.match(/^[a-z][a-z0-9+.-]*:\/\/[^\/?#]*(.*)$/i);
    if (m) p = m[1] || '/';
    else if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(p) && !/^\//.test(p)) p = p.replace(/^[^\/]+/, '') || '/';
    p = p.split('#')[0];
    var q = '';
    var i = p.indexOf('?');
    if (i >= 0) { q = p.slice(i); p = p.slice(0, i); }
    try { p = decodeURIComponent(p); } catch (e) { /* tal cual */ }
    if (p.charAt(0) !== '/') p = '/' + p;
    p = p.toLowerCase();
    var estrella = /\*$/.test(p);
    p = p.replace(/\*$/, '');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return { p: p || '/', q: q.toLowerCase(), todo: estrella };
  }
  function coincide(regla, ruta) {
    var r = limpiarRuta(regla);
    if (!r) return false;
    if (r.q && r.q !== ruta.q) return false;
    if (r.todo) return r.p === '/' || ruta.p === r.p || ruta.p.indexOf(r.p + '/') === 0;
    return ruta.p === r.p;
  }
  function paginaPermitida(a, url) {
    var ruta = limpiarRuta(url == null ? location.pathname + location.search : url) || { p: '/', q: '' };
    var excl = Array.isArray(a.excluir) ? a.excluir : [];
    for (var i = 0; i < excl.length; i++) if (coincide(excl[i], ruta)) return false;
    var incl = Array.isArray(a.paginas) ? a.paginas.filter(function (x) { return String(x || '').trim(); }) : [];
    if (!incl.length) return true;
    for (var j = 0; j < incl.length; j++) if (coincide(incl[j], ruta)) return true;
    return false;
  }

  /* ---------- ¿se debe mostrar? ---------- */
  function estado(a, cfg, ahora) {
    var zona = (cfg && cfg.zonaHoraria) || '-05:00';
    var ini = fecha(a.inicio, zona, false), fin = fecha(a.fin, zona, true);
    if (ini === undefined || fin === undefined) return 'error';
    if (a.activo === false) return 'pausado';
    if (ini && ahora < ini) return 'programado';
    if (fin && ahora > fin) return 'vencido';
    return 'activo';
  }

  function aplica(a, cfg, ahora) {
    if (!a || typeof a !== 'object') return false;
    if (!a.id) a.id = slug(a.titulo);
    var e = estado(a, cfg, ahora);
    if (e === 'error') { console.warn('[Avisos] Fecha mal escrita en "' + a.id + '". Usa el formato 2026-12-24 18:00'); return false; }
    if (e !== 'activo') return false;
    if (SITIO && Array.isArray(a.sitios) && a.sitios.length && a.sitios.indexOf(SITIO) === -1 && a.sitios.indexOf('todos') === -1) return false;
    var movil = esMovil();
    if (movil && a.movil && a.movil.ocultar) return false;
    if (!movil && a.ocultarEnEscritorio) return false;
    if (!paginaPermitida(a)) return false;
    return !yaVisto(a);
  }

  /* ---------- fondos decorativos ---------- */
  function fondoDecorativo(tipo, c) {
    var ad = c.adorno;
    if (tipo === 'degradado') return { bg: c.gradiente, oscuro: true };
    if (tipo === 'radial') return { bg: c.radial, oscuro: true };
    if (tipo === 'nieve') {
      var copos = [[14, 18, 3], [62, 8, 2], [98, 30, 4], [36, 52, 2.5], [80, 70, 3], [10, 88, 2], [52, 100, 3.5], [110, 104, 2]];
      var s = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">' + copos.map(function (k, i) {
        return '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="' + k[2] + '" fill="#ffffff" opacity="' + (i % 2 ? .45 : .8) + '"/>';
      }).join('') + '</svg>';
      return { bg: svgUrl(s) + ',' + c.radial, oscuro: true };
    }
    if (tipo === 'confeti') {
      var piezas = [[10, 14, 20], [58, 6, -30], [104, 22, 45], [30, 58, 70], [84, 52, -15], [128, 70, 30], [12, 104, -50], [60, 96, 15], [110, 118, 60], [140, 12, -70]];
      var s2 = '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="140">' + piezas.map(function (k, i) {
        return '<rect x="' + k[0] + '" y="' + k[1] + '" width="9" height="4" rx="1.5" fill="' + ad[i % ad.length] + '" opacity=".75" transform="rotate(' + k[2] + ' ' + (k[0] + 4) + ' ' + (k[1] + 2) + ')"/>';
      }).join('') + '</svg>';
      return { bg: 'radial-gradient(ellipse at center,' + c.fondo + ' 38%,transparent 72%),' + svgUrl(s2) + ',' + c.fondo, oscuro: !!c.oscuro };
    }
    if (tipo === 'puntos') {
      var s3 = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><circle cx="11" cy="11" r="2" fill="' + c.acento + '" opacity=".14"/></svg>';
      return { bg: svgUrl(s3) + ',' + c.fondo, oscuro: !!c.oscuro };
    }
    if (tipo === 'rayas') {
      return { bg: 'repeating-linear-gradient(135deg,' + c.suave + ' 0 14px,' + c.fondo + ' 14px 28px)', oscuro: !!c.oscuro };
    }
    if (tipo === 'ondas') {
      var s4 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 80" preserveAspectRatio="none">' +
        '<path d="M0 40 C80 10 160 70 240 40 S360 20 400 35 V80 H0Z" fill="' + ad[0] + '" opacity=".35"/>' +
        '<path d="M0 55 C90 30 170 80 260 55 S370 40 400 52 V80 H0Z" fill="' + c.acento + '" opacity=".9"/></svg>';
      return { bg: svgUrl(s4) + ' bottom/100% 64px no-repeat,' + c.fondo, oscuro: !!c.oscuro, ondas: true };
    }
    return null;
  }

  /* ---------- dibujar ---------- */
  function cerrarTodo() {
    var hs = document.querySelectorAll('[data-avisos]');
    for (var i = 0; i < hs.length; i++) hs[i].parentNode.removeChild(hs[i]);
  }

  function bloque(cls, val, valMovil, tag) {
    if (!val && !valMovil) return '';
    if (valMovil) {
      return '<' + tag + ' class="' + cls + ' d">' + formato(val) + '</' + tag + '>' +
             '<' + tag + ' class="' + cls + ' m">' + formato(valMovil) + '</' + tag + '>';
    }
    return '<' + tag + ' class="' + cls + '">' + formato(val) + '</' + tag + '>';
  }

  function colores(a) {
    var t = own(TEMAS, a.tema) ? TEMAS[a.tema] : TEMAS.azul;
    var c = {};
    for (var k in t) c[k] = t[k];
    if (colorValido(a.color)) {
      c.acento = a.color; c.acentoTexto = contraste(a.color);
      c.boton = a.color; c.botonTexto = c.acentoTexto;
      c.suave = 'color-mix(in srgb,' + a.color + ' 12%,' + c.fondo + ')';
      c.etiqFondo = c.suave; c.etiqTexto = a.color;
      delete c.gradiente; delete c.radial; delete c.adorno; delete c.botonClaro; delete c.botonClaroTexto;
    }
    c.boton = c.boton || c.acento; c.botonTexto = c.botonTexto || c.acentoTexto;
    c.botonClaro = c.botonClaro || c.fondo; c.botonClaroTexto = c.botonClaroTexto || c.acento;
    c.etiqFondo = c.etiqFondo || c.suave; c.etiqTexto = c.etiqTexto || c.acento;
    c.logoFondo = c.logoFondo || '#ffffff';
    c.gradiente = c.gradiente || 'linear-gradient(135deg,color-mix(in srgb,' + c.acento + ' 70%,#ffffff),' + c.acento + ' 55%,color-mix(in srgb,' + c.acento + ' 70%,#000000))';
    c.radial = c.radial || 'radial-gradient(circle at 30% 25%,color-mix(in srgb,' + c.acento + ' 60%,#ffffff),' + c.acento + ' 70%)';
    c.adorno = c.adorno || [c.acento, 'color-mix(in srgb,' + c.acento + ' 50%,#ffffff)', '#f59e0b', '#10b981'];
    // confeti: en SVG no sirve color-mix
    if (/color-mix/.test(c.adorno[1])) c.adorno = [c.acento, '#f59e0b', '#10b981', '#ec4899'];
    if (!colorValido(c.acento)) c.adorno = ['#f59e0b', '#10b981', '#ec4899', '#3b82f6'];
    return c;
  }

  function mostrar(a, cfg) {
    cfg = cfg || {};
    if (!a || typeof a !== 'object') return null;
    if (!a.id) a.id = slug(a.titulo);
    cerrarTodo();

    var plantilla = own(PLANTILLAS, a.plantilla) ? a.plantilla : 'clasico';
    var m = a.movil || {};
    var c = colores(a);
    var marca = own(TEMAS, a.tema) && TEMAS[a.tema].marca;

    // fuentes
    var fTitulo, fCuerpo;
    if ((!a.fuente || a.fuente === 'marca') && marca) { fTitulo = TEMAS[a.tema].titulo; fCuerpo = TEMAS[a.tema].cuerpo; }
    else if (own(PILA, a.fuente)) { fTitulo = fCuerpo = a.fuente; }
    else { fTitulo = fCuerpo = 'sistema'; }
    cargarFuentes([fTitulo, fCuerpo]);
    var pilaCuerpo = a.fuente === 'sitio' && document.body ? getComputedStyle(document.body).fontFamily : PILA[fCuerpo];
    var pilaTitulo = a.fuente === 'sitio' && document.body ? pilaCuerpo : PILA[fTitulo];

    var logoUrl = imagenSegura(a.logo);
    var logo = logoUrl ? '<div class="logo"><img alt=""></div>' : '';
    var etiqueta = a.etiqueta ? '<span class="etiqueta">' + esc(a.etiqueta) + '</span>' : '';
    var titulo = bloque('titulo', a.titulo, m.titulo, plantilla === 'banner' ? 'strong' : 'h2');
    var texto = bloque('texto', a.texto, m.texto, plantilla === 'banner' ? 'span' : 'p');
    var b = a.boton || {};
    var acciones = '';
    if (b.texto) {
      acciones += b.enlace
        ? '<a class="btn" data-boton href="' + esc(enlaceSeguro(b.enlace)) + '"' + (b.nuevaPestana ? ' target="_blank" rel="noopener"' : '') + '>' + esc(b.texto) + '</a>'
        : '<button type="button" class="btn" data-cerrar>' + esc(b.texto) + '</button>';
    }
    if (a.textoCerrar) acciones += '<button type="button" class="btn sec" data-cerrar>' + esc(a.textoCerrar) + '</button>';
    if (acciones) acciones = '<div class="acciones">' + acciones + '</div>';
    var x = '<button type="button" class="x" data-cerrar aria-label="' + esc(a.textoX || 'Cerrar') + '">' + ICONO_X + '</button>';
    var nombre = esc(a.titulo || m.titulo || 'Aviso');
    var html;

    if (plantilla === 'banner') {
      html = '<div class="banner lienzo ' + (a.posicion === 'arriba' ? 'arriba' : 'abajo') + '" role="region" aria-label="' + nombre + '">' +
             logo + '<div class="banner-txt">' + titulo + texto + '</div>' + acciones + x + '</div>';
    } else if (plantilla === 'esquina') {
      html = '<div class="esquina tarjeta lienzo" role="dialog" aria-label="' + nombre + '"><div class="cuerpo">' +
             logo + etiqueta + titulo + texto + acciones + '</div>' + x + '</div>';
    } else {
      var interior, extra = '';
      if (plantilla === 'destacado') {
        interior = '<div class="cabecera lienzo">' + logo + etiqueta + titulo + '</div><div class="cuerpo">' + texto + acciones + '</div>';
      } else if (plantilla === 'imagen') {
        if (!imagenSegura(a.imagen)) extra = ' sin-foto';
        interior = (extra ? '' : '<div class="foto" role="img" aria-label="' + esc(a.textoImagen || '') + '"></div>') +
                   '<div class="cuerpo lienzo">' + logo + etiqueta + titulo + texto + acciones + '</div>';
      } else {
        interior = '<div class="cuerpo">' + logo + etiqueta + titulo + texto + acciones + '</div>';
        extra = ' lienzo';
      }
      html = '<div class="capa" data-capa><div class="tarjeta p-' + plantilla + extra + '" role="dialog" aria-modal="true" aria-label="' + nombre + '">' +
             interior + x + '</div></div>';
    }

    var clases = ['avz', 'f-' + fTitulo];
    if (c.oscuro) clases.push('oscuro');
    if (m.titulo || m.texto) clases.push('con-m');
    if ((m.estilo || 'hoja') === 'hoja') clases.push('hoja');
    if ((a.alineacion || (plantilla === 'clasico' || plantilla === 'destacado' ? 'centro' : 'izquierda')) === 'centro') clases.push('centro');

    var host = document.createElement('div');
    host.setAttribute('data-avisos', a.id);
    host.style.cssText = 'position:relative;z-index:2147483000';
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' + CSS + '</style><div class="' + clases.join(' ') + '">' + html + '</div>';

    var env = root.querySelector('.avz');
    var anchos = { pequeno: '380px', mediano: '460px', grande: '600px' };
    var tamanos = { pequeno: ['19px', '14px'], normal: ['21px', '15px'], grande: ['24px', '17px'] };
    var tamTexto = own(tamanos, m.tamano) ? tamanos[m.tamano] : tamanos.normal;
    var vars = {
      '--fondo': c.fondo, '--texto': c.texto, '--acento': c.acento, '--acentoTexto': c.acentoTexto, '--suave': c.suave,
      '--boton': c.boton, '--botonTexto': c.botonTexto, '--botonClaro': c.botonClaro, '--botonClaroTexto': c.botonClaroTexto,
      '--etiqFondo': c.etiqFondo, '--etiqTexto': c.etiqTexto, '--logoFondo': c.logoFondo,
      '--fuente': pilaCuerpo, '--fuenteTitulo': pilaTitulo, '--ancho': own(anchos, a.tamano) ? anchos[a.tamano] : anchos.mediano,
      '--ancho-img': a.tamano === 'pequeno' ? '620px' : a.tamano === 'grande' ? '860px' : '740px',
      '--tm-titulo': tamTexto[0], '--tm-texto': tamTexto[1]
    };
    for (var k in vars) env.style.setProperty(k, vars[k]);

    var foto = root.querySelector('.foto');
    if (foto) foto.style.backgroundImage = cssUrl(imagenSegura(a.imagen));
    if (logoUrl) {
      var img = root.querySelector('.logo img');
      img.src = logoUrl;
      img.alt = a.textoLogo || 'Logo';
    }

    // fondo
    var lienzo = root.querySelector('.lienzo');
    var f = a.fondo || {};
    var tipo = own(FONDOS, f.tipo) ? f.tipo : 'color';
    var sobreOscuro = null; // null = como está
    if (lienzo && tipo === 'imagen') {
      var im = imagenSegura(f.imagen), imM = imagenSegura(f.imagenMovil);
      if (im || imM) {
        var capa = f.capa === 'clara' ? 'rgba(255,255,255,.84)' : f.capa === 'marca' ? 'color-mix(in srgb,' + c.acento + ' 80%,transparent)' : f.capa === 'ninguna' ? 'transparent' : 'rgba(0,0,0,.55)';
        lienzo.style.setProperty('--capa', 'linear-gradient(' + capa + ',' + capa + ')');
        lienzo.style.setProperty('--img', cssUrl(im || imM));
        lienzo.style.setProperty('--img-m', cssUrl(imM || im));
        lienzo.classList.add('f-img');
        if (imM) lienzo.classList.add('f-img-m');
        sobreOscuro = f.capa !== 'clara';
      }
    } else if (lienzo && tipo !== 'color') {
      var d = fondoDecorativo(tipo, c);
      if (d) {
        lienzo.style.background = d.bg;
        sobreOscuro = d.oscuro;
        if (d.ondas) lienzo.style.paddingBottom = (plantilla === 'banner' ? 26 : 62) + 'px';
      }
    }
    if (lienzo && sobreOscuro !== null) {
      lienzo.classList.add(sobreOscuro ? 'sobre-oscuro' : 'sobre-claro');
      if (!sobreOscuro && plantilla === 'destacado') root.querySelector('.tarjeta').classList.add('claro-arriba');
    }

    var previo = document.activeElement;
    function alTeclado(e) { if (e.key === 'Escape') cerrar(); }
    function cerrar() {
      document.removeEventListener('keydown', alTeclado);
      env.classList.add('saliendo');
      setTimeout(function () { if (host.parentNode) host.parentNode.removeChild(host); }, 200);
      if (plantilla !== 'banner' && plantilla !== 'esquina' && previo && previo.focus) { try { previo.focus(); } catch (e) { /* nada */ } }
    }
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest && t.closest('[data-cerrar]')) { cerrar(); return; }
      if (t.hasAttribute && t.hasAttribute('data-capa') && a.cerrarAlTocarFuera !== false) cerrar();
    });
    document.addEventListener('keydown', alTeclado);

    (document.body || document.documentElement).appendChild(host);
    return { cerrar: cerrar };
  }

  /* ---------- arranque ---------- */
  var cfgActual = null, abierto = null, pendiente = null, rutaActual = '';
  function hayAbierto() { return abierto && document.querySelector('[data-avisos]'); }
  function iniciar(cfg) {
    if (!cfg || !Array.isArray(cfg.avisos) || !cfg.avisos.length) return;
    cfgActual = cfg;
    var ahora = new Date();
    for (var i = 0; i < cfg.avisos.length; i++) {
      var a = cfg.avisos[i];
      if (aplica(a, cfg, ahora)) {
        (function (a) {
          var espera = Math.max(0, Math.min(60, Number(a.retraso == null ? 1 : a.retraso) || 0)) * 1000;
          pendiente = setTimeout(function () {
            pendiente = null;
            if (!paginaPermitida(a)) return; // cambió de página mientras esperaba
            marcarVisto(a);
            abierto = { a: a, ctrl: mostrar(a, cfg) };
          }, espera);
        })(a);
        break; // uno a la vez: el primero de la lista que aplique
      }
    }
  }
  // Sitios que cambian de página sin recargar (Wix, Wocode): revisar las reglas en cada cambio.
  function vigilarRuta() {
    rutaActual = location.pathname + location.search;
    setInterval(function () {
      var r = location.pathname + location.search;
      if (r === rutaActual) return;
      rutaActual = r;
      if (pendiente) { clearTimeout(pendiente); pendiente = null; }
      if (hayAbierto()) {
        if (!paginaPermitida(abierto.a)) { abierto.ctrl.cerrar(); abierto = null; } else return;
      }
      abierto = null;
      if (cfgActual) iniciar(cfgActual);
    }, 700);
  }

  // La configuración se lee como DATOS (JSON). Nunca se ejecuta como código.
  function cargarConfig(cb) {
    if (window.AVISOS_CONFIG) return cb(window.AVISOS_CONFIG);
    if (!scriptActual || !scriptActual.src || !window.fetch) return;
    var url = scriptActual.src.replace(/[^\/?#]*([?#].*)?$/, '') + 'popups-config.json';
    fetch(url + '?v=' + Math.floor(Date.now() / 300000), { credentials: 'omit', cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(cb)
      .catch(function (e) { console.warn('[Avisos] No se pudo leer ' + url + ': ' + e.message); });
  }

  window.Avisos = {
    __cargado: true,
    version: '2.2',
    paginaPermitida: paginaPermitida,
    temas: TEMAS,
    mostrar: mostrar,
    cerrar: cerrarTodo,
    estado: estado,
    fecha: fecha
  };

  if (window.AVISOS_PREVIEW) return;
  function arrancar() { cargarConfig(iniciar); vigilarRuta(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
