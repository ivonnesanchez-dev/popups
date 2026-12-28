/*! Popups v3.0 — scheduled pop-up notices with a start date and an end date.
 *  You don't need to edit this file. Notices are configured in popups-config.json
 *  (use the Popups panel to create it). That file only holds data: it is never run as code.
 */
(function () {
  'use strict';
  if (window.Popups && window.Popups.__loaded) return;

  var currentScript = document.currentScript;
  var SITE = currentScript ? (currentScript.getAttribute('data-site') || '').toLowerCase() : '';
  var MOBILE_MAX = 640;

  /* ---------- fonts (Google Fonts only, and only these) ---------- */
  var GOOGLE = {
    montserrat: 'Montserrat:wght@400;500;600;700;800',
    mulish: 'Mulish:wght@400;600;700',
    playfair: 'Playfair+Display:wght@600;700;800',
    roboto: 'Roboto:wght@400;500;700'
  };
  var STACK = {
    system: 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
    elegant: 'Georgia,"Times New Roman",serif',
    rounded: '"Trebuchet MS","Avenir Next",Avenir,"Segoe UI",sans-serif',
    montserrat: '"Montserrat",system-ui,sans-serif',
    mulish: '"Mulish","Muli",system-ui,sans-serif',
    playfair: '"Playfair Display",Georgia,serif',
    roboto: '"Roboto",system-ui,sans-serif'
  };

  /* ---------- themes: general colors + brands ---------- */
  function theme(accent, soft, extra) {
    var t = { bg: '#ffffff', text: '#1f2937', accent: accent, accentText: '#ffffff', soft: soft };
    for (var k in extra || {}) t[k] = extra[k];
    return t;
  }
  var THEMES = {
    blue: theme('#2563eb', '#eff6ff'),
    green: theme('#15803d', '#ecfdf3'),
    red: theme('#dc2626', '#fef2f2'),
    orange: theme('#ea580c', '#fff7ed'),
    purple: theme('#7c3aed', '#f5f3ff'),
    pink: theme('#db2777', '#fdf2f8'),
    gold: theme('#b45309', '#fef3c7', { bg: '#fffbeb', text: '#3b2a0b' }),
    christmas: theme('#b91c1c', '#ecfdf5'),
    dark: theme('#facc15', '#1f2937', { bg: '#111827', text: '#f9fafb', accentText: '#111827', isDark: true }),

    'spring-living': {
      brand: 'Spring Living', bg: '#ffffff', text: '#003F53', accent: '#003F53', accentText: '#ffffff',
      button: '#B9C731', buttonText: '#002E46', buttonLight: '#B9C731', buttonLightText: '#002E46',
      labelBg: '#EEF2C8', labelText: '#315428', soft: '#EAF2F4', logoBg: '#ffffff',
      gradient: 'linear-gradient(90deg,#8DA83E,#003F53)',
      radial: 'radial-gradient(circle at 30% 25%,#B9C731,#003F53 72%)',
      decor: ['#B9C731', '#8CA83D', '#315428', '#003F53'],
      headingFont: 'montserrat', bodyFont: 'montserrat'
    },
    horizon: {
      brand: 'Horizon', bg: '#ffffff', text: '#34401C', accent: '#34401C', accentText: '#ffffff',
      button: '#592333', buttonText: '#ffffff', buttonLight: '#ffffff', buttonLightText: '#34401C',
      labelBg: '#C2BDA0', labelText: '#34401C', soft: '#F4F2EA', logoBg: '#ffffff',
      gradient: 'linear-gradient(135deg,#666F36,#34401C)',
      radial: 'radial-gradient(circle at 30% 25%,#666F36,#34401C 72%)',
      decor: ['#C2BDA0', '#666F36', '#592333', '#34401C'],
      headingFont: 'montserrat', bodyFont: 'mulish'
    },
    metta: {
      brand: 'METTA', bg: '#ffffff', text: '#0C1F40', accent: '#0C1F40', accentText: '#ffffff',
      button: '#7BAC75', buttonText: '#0C1F40', buttonLight: '#CDE6CD', buttonLightText: '#0C1F40',
      labelBg: '#CDE6CD', labelText: '#0C1F40', soft: '#EEF6EE', logoBg: '#ffffff',
      gradient: 'linear-gradient(135deg,#6A85A2,#0C1F40)',
      radial: 'radial-gradient(circle at 30% 25%,#587892,#0C1F40 72%)',
      decor: ['#7BAC75', '#CDE6CD', '#6A85A2', '#88AC86'],
      headingFont: 'playfair', bodyFont: 'roboto'
    }
  };

  var TEMPLATES = { classic: 1, featured: 1, image: 1, banner: 1, corner: 1 };
  var BACKGROUNDS = { color: 1, gradient: 1, radial: 1, snow: 1, confetti: 1, dots: 1, waves: 1, stripes: 1, image: 1 };

  var CLOSE_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  var CSS = [
    ':host{all:initial}',
    '*,*::before,*::after{box-sizing:border-box}',
    '.pop{font-family:var(--font);color:var(--text);font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased;transition:opacity .2s}',
    '.pop.leaving{opacity:0}',
    '.overlay{position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:20px;z-index:2147483000;animation:pop-fade .25s ease both}',
    '.card{position:relative;background:var(--bg);color:var(--text);width:100%;max-width:var(--width);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.28);overflow:hidden auto;max-height:calc(100vh - 40px);animation:pop-rise .32s cubic-bezier(.2,.8,.2,1) both}',
    '.body{padding:30px 30px 26px}',
    '.center .body,.center .header{text-align:center}.center .actions{justify-content:center}',
    '.label{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.04em;color:var(--labelText);background:var(--labelBg);padding:4px 11px;border-radius:999px;margin:0 0 12px}',
    '.title{display:block;font-family:var(--headingFont);font-size:var(--t-title,24px);font-weight:800;line-height:1.2;margin:0 0 10px;color:inherit}',
    '.f-playfair .title{font-weight:700}',
    '.text{font-size:var(--t-text,16px);margin:0;opacity:.85}',
    '.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}',
    '.btn{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:700;font-size:15px;padding:12px 22px;min-height:44px;border-radius:10px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;background:var(--button);color:var(--buttonText);transition:filter .15s,transform .15s}',
    '.btn:hover{filter:brightness(1.08)}.btn:active{transform:scale(.98)}',
    '.btn:focus-visible,.x:focus-visible{outline:3px solid var(--accent);outline-offset:2px}',
    '.btn.alt{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor;opacity:.75}',
    '.x{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.07);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2;padding:0}',
    '.x:hover{background:rgba(0,0,0,.14)}.is-dark .x{background:rgba(255,255,255,.12)}',
    '.m{display:none!important}',
    '.logo{display:flex;width:fit-content;align-items:center;justify-content:center;background:var(--logoBg);border-radius:10px;padding:8px 12px;margin:0 0 16px;max-width:100%}',
    '.center .logo{margin-left:auto;margin-right:auto}',
    '.logo img{display:block;height:var(--logoHeight,40px);width:auto;max-width:220px;object-fit:contain}',
    /* backgrounds */
    '.on-dark{color:#ffffff!important}',
    '.on-dark .text{opacity:.92}',
    '.on-dark .label{background:rgba(255,255,255,.18);color:#ffffff}',
    '.on-dark .btn{background:var(--buttonLight);color:var(--buttonLightText)}',
    '.on-dark .btn.alt{background:transparent;color:#ffffff}',
    '.on-dark .x,.on-dark~.x{background:rgba(255,255,255,.2);color:#ffffff}',
    '.bg-img{background-image:var(--shade),var(--img)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}',
    /* featured */
    '.header{background:var(--accent);color:var(--accentText);padding:34px 30px 26px}',
    '.header .label{background:rgba(255,255,255,.2);color:inherit}',
    '.header .title{font-size:calc(var(--t-title,24px) + 6px);margin:0}',
    '.t-featured>.x{background:rgba(255,255,255,.2);color:var(--accentText)}',
    '.header.on-light{color:var(--text)}',
    '.header.on-light .label{background:var(--labelBg);color:var(--labelText)}',
    '.t-featured.light-top>.x{background:rgba(0,0,0,.07);color:var(--text)}',
    /* image */
    '.t-image{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);max-width:var(--width-img)}',
    '.t-image.no-photo{display:block;max-width:var(--width)}',
    '.photo{background:var(--soft) center/cover no-repeat;min-height:280px}',
    '.t-image .body{align-self:stretch;display:flex;flex-direction:column;justify-content:center}',
    '.t-image .body>*{align-self:flex-start}.center .t-image .body>*{align-self:center}',
    /* banner */
    '.banner{position:fixed;left:0;right:0;z-index:2147483000;background:var(--accent);color:var(--accentText);padding:12px 60px 12px 20px;display:flex;align-items:center;justify-content:center;gap:12px 18px;flex-wrap:wrap;box-shadow:0 4px 20px rgba(0,0,0,.15);animation:pop-fade .3s ease both}',
    '.banner.top{top:0}.banner.bottom{bottom:0}',
    '.banner .logo{display:inline-flex;margin:0;padding:5px 9px}.banner .logo img{height:26px}',
    '.banner .title{display:inline;font-size:16px;margin:0 6px 0 0}',
    '.banner .text{display:inline;font-size:15px;opacity:.95}',
    '.banner .actions{margin:0}',
    '.banner .btn{background:var(--buttonLight);color:var(--buttonLightText);padding:8px 16px;min-height:38px;font-size:14px}',
    '.banner .btn.alt{background:transparent;color:inherit}',
    '.banner .x{top:50%;transform:translateY(-50%);background:rgba(255,255,255,.18);color:inherit}',
    '.banner.on-light{color:var(--text)}',
    '.banner.on-light .btn{background:var(--button);color:var(--buttonText)}',
    '.banner.on-light .btn.alt{background:transparent;color:inherit}',
    '.banner.on-light .x{background:rgba(0,0,0,.07)}',
    /* corner */
    '.corner{position:fixed;right:20px;bottom:20px;max-width:360px;width:calc(100% - 40px);z-index:2147483000}',
    '.corner .body{padding:22px 22px 20px}',
    '.corner .title{font-size:calc(var(--t-title,24px) - 5px);padding-right:30px}',
    '.corner .actions{margin-top:16px}',
    '.corner .logo{margin-bottom:12px}.corner .logo img{height:32px}',
    /* mobile */
    '@media (max-width:' + MOBILE_MAX + 'px){',
    '  .pop{--t-title:var(--tm-title,21px);--t-text:var(--tm-text,15px)}',
    '  .has-m .d{display:none!important}.has-m .m{display:block!important}.has-m .banner .m{display:inline!important}',
    '  .bg-img.bg-img-m{background-image:var(--shade),var(--img-m)!important}',
    '  .overlay{padding:14px}',
    '  .body{padding:26px 22px 22px}',
    '  .header{padding:30px 22px 20px}',
    '  .t-image{display:block}',
    '  .photo{min-height:170px}',
    '  .actions .btn{flex:1 1 100%}',
    '  .sheet .overlay{align-items:flex-end;padding:0}',
    '  .sheet .card{border-radius:20px 20px 0 0;max-width:none;max-height:88vh;animation-name:pop-sheet}',
    '  .banner{padding:12px 54px 12px 16px;justify-content:flex-start}',
    '  .banner .actions .btn{flex:0 0 auto}',
    '  .corner{right:12px;left:12px;bottom:12px;width:auto;max-width:none}',
    '  .logo img{height:calc(var(--logoHeight,40px) - 6px)}',
    '}',
    '@keyframes pop-fade{from{opacity:0}to{opacity:1}}',
    '@keyframes pop-rise{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}',
    '@keyframes pop-sheet{from{transform:translateY(100%)}to{transform:none}}',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'
  ].join('\n');

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // **bold** and line breaks
  function format(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }
  // Normal web links only; never javascript:
  function safeLink(u) {
    u = String(u || '').trim();
    if (/^(https?:|mailto:|tel:|\/|#|\?)/i.test(u)) return u;
    if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(u)) return 'https://' + u;
    return '#';
  }
  // https images only (or data:image for the panel preview)
  function safeImage(u) {
    u = String(u || '').trim();
    if (/^https:\/\//i.test(u) || /^data:image\/(png|jpe?g|gif|webp|svg\+xml)[;,]/i.test(u)) return u;
    if (/^\/[^\/]/.test(u)) return u;
    return '';
  }
  function cssUrl(u) { return 'url("' + u.replace(/["\\\n\r]/g, encodeURIComponent) + '")'; }
  function validColor(c) { return typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c); }
  function contrast(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 165 ? '#111827' : '#ffffff';
  }
  function slug(s) {
    return String(s || 'popup').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'popup';
  }
  function own(o, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }
  function svgUrl(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }

  var loadedFonts = {};
  function loadFonts(keys) {
    var missing = keys.filter(function (k) { return own(GOOGLE, k) && !loadedFonts[k]; });
    if (!missing.length) return;
    missing.forEach(function (k) { loadedFonts[k] = 1; });
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + missing.map(function (k) { return 'family=' + GOOGLE[k]; }).join('&') + '&display=swap';
    (document.head || document.documentElement).appendChild(l);
  }

  // "2026-12-24 18:00" + timezone "-05:00" → Date.  null = no date, undefined = badly written date
  function parseDate(txt, tz, isEnd) {
    if (!txt) return null;
    var t = String(txt).trim().replace(' ', 'T');
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) t += isEnd ? 'T23:59:59' : 'T00:00:00';
    else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t)) t += ':00';
    if (!/(Z|[+-]\d{2}:\d{2})$/.test(t)) t += (/^[+-]\d{2}:\d{2}$/.test(tz || '') ? tz : '-05:00');
    var d = new Date(t);
    return isNaN(d.getTime()) ? undefined : d;
  }

  function read(k, session) { try { return (session ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
  function write(k, v, session) { try { (session ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* no storage */ } }

  function alreadySeen(p) {
    var f = p.frequency || 'daily', k = 'pop-' + p.id;
    if (f === 'always') return false;
    if (f === 'per-visit') return !!read(k, true);
    var v = read(k);
    if (!v) return false;
    if (f === 'once') return true;
    return (Date.now() - Number(v)) < 86400000;
  }
  function markSeen(p) {
    var f = p.frequency || 'daily', k = 'pop-' + p.id;
    if (f === 'always') return;
    if (f === 'per-visit') write(k, '1', true); else write(k, String(Date.now()));
  }

  function isMobile() {
    return window.matchMedia ? window.matchMedia('(max-width:' + MOBILE_MAX + 'px)').matches : window.innerWidth <= MOBILE_MAX;
  }

  /* ---------- pages ---------- */
  // Accepts "/shop", "shop", "https://mysite.com/shop/". End with * to include subpages.
  function cleanPath(p) {
    p = String(p == null ? '' : p).trim();
    if (!p) return '';
    var m = p.match(/^[a-z][a-z0-9+.-]*:\/\/[^\/?#]*(.*)$/i);
    if (m) p = m[1] || '/';
    else if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(p) && !/^\//.test(p)) p = p.replace(/^[^\/]+/, '') || '/';
    p = p.split('#')[0];
    var q = '';
    var i = p.indexOf('?');
    if (i >= 0) { q = p.slice(i); p = p.slice(0, i); }
    try { p = decodeURIComponent(p); } catch (e) { /* as is */ }
    if (p.charAt(0) !== '/') p = '/' + p;
    p = p.toLowerCase();
    var star = /\*$/.test(p);
    p = p.replace(/\*$/, '');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return { p: p || '/', q: q.toLowerCase(), all: star };
  }
  function matches(rule, path) {
    var r = cleanPath(rule);
    if (!r) return false;
    if (r.q && r.q !== path.q) return false;
    if (r.all) return r.p === '/' || path.p === r.p || path.p.indexOf(r.p + '/') === 0;
    return path.p === r.p;
  }
  function pageAllowed(p, url) {
    var path = cleanPath(url == null ? location.pathname + location.search : url) || { p: '/', q: '' };
    var excl = Array.isArray(p.exclude) ? p.exclude : [];
    for (var i = 0; i < excl.length; i++) if (matches(excl[i], path)) return false;
    var incl = Array.isArray(p.pages) ? p.pages.filter(function (x) { return String(x || '').trim(); }) : [];
    if (!incl.length) return true;
    for (var j = 0; j < incl.length; j++) if (matches(incl[j], path)) return true;
    return false;
  }

  /* ---------- should it show? ---------- */
  function status(p, cfg, now) {
    var tz = (cfg && cfg.timezone) || '-05:00';
    var start = parseDate(p.start, tz, false), end = parseDate(p.end, tz, true);
    if (start === undefined || end === undefined) return 'error';
    if (p.active === false) return 'paused';
    if (start && now < start) return 'scheduled';
    if (end && now > end) return 'expired';
    return 'live';
  }

  function applies(p, cfg, now) {
    if (!p || typeof p !== 'object') return false;
    if (!p.id) p.id = slug(p.title);
    var s = status(p, cfg, now);
    if (s === 'error') { console.warn('[Popups] Badly written date in "' + p.id + '". Use the format 2026-12-24 18:00'); return false; }
    if (s !== 'live') return false;
    if (SITE && Array.isArray(p.sites) && p.sites.length && p.sites.indexOf(SITE) === -1 && p.sites.indexOf('all') === -1) return false;
    var mobile = isMobile();
    if (mobile && p.mobile && p.mobile.hide) return false;
    if (!mobile && p.hideOnDesktop) return false;
    if (!pageAllowed(p)) return false;
    return !alreadySeen(p);
  }

  /* ---------- decorative backgrounds ---------- */
  function decorativeBackground(type, c) {
    var dc = c.decor;
    if (type === 'gradient') return { bg: c.gradient, dark: true };
    if (type === 'radial') return { bg: c.radial, dark: true };
    if (type === 'snow') {
      var flakes = [[14, 18, 3], [62, 8, 2], [98, 30, 4], [36, 52, 2.5], [80, 70, 3], [10, 88, 2], [52, 100, 3.5], [110, 104, 2]];
      var s = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">' + flakes.map(function (k, i) {
        return '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="' + k[2] + '" fill="#ffffff" opacity="' + (i % 2 ? .45 : .8) + '"/>';
      }).join('') + '</svg>';
      return { bg: svgUrl(s) + ',' + c.radial, dark: true };
    }
    if (type === 'confetti') {
      var bits = [[10, 14, 20], [58, 6, -30], [104, 22, 45], [30, 58, 70], [84, 52, -15], [128, 70, 30], [12, 104, -50], [60, 96, 15], [110, 118, 60], [140, 12, -70]];
      var s2 = '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="140">' + bits.map(function (k, i) {
        return '<rect x="' + k[0] + '" y="' + k[1] + '" width="9" height="4" rx="1.5" fill="' + dc[i % dc.length] + '" opacity=".75" transform="rotate(' + k[2] + ' ' + (k[0] + 4) + ' ' + (k[1] + 2) + ')"/>';
      }).join('') + '</svg>';
      return { bg: 'radial-gradient(ellipse at center,' + c.bg + ' 38%,transparent 72%),' + svgUrl(s2) + ',' + c.bg, dark: !!c.isDark };
    }
    if (type === 'dots') {
      var s3 = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><circle cx="11" cy="11" r="2" fill="' + c.accent + '" opacity=".14"/></svg>';
      return { bg: svgUrl(s3) + ',' + c.bg, dark: !!c.isDark };
    }
    if (type === 'stripes') {
      return { bg: 'repeating-linear-gradient(135deg,' + c.soft + ' 0 14px,' + c.bg + ' 14px 28px)', dark: !!c.isDark };
    }
    if (type === 'waves') {
      var s4 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 80" preserveAspectRatio="none">' +
        '<path d="M0 40 C80 10 160 70 240 40 S360 20 400 35 V80 H0Z" fill="' + dc[0] + '" opacity=".35"/>' +
        '<path d="M0 55 C90 30 170 80 260 55 S370 40 400 52 V80 H0Z" fill="' + c.accent + '" opacity=".9"/></svg>';
      return { bg: svgUrl(s4) + ' bottom/100% 64px no-repeat,' + c.bg, dark: !!c.isDark, waves: true };
    }
    return null;
  }

  /* ---------- drawing ---------- */
  function closeAll() {
    var hs = document.querySelectorAll('[data-popup]');
    for (var i = 0; i < hs.length; i++) hs[i].parentNode.removeChild(hs[i]);
  }

  function block(cls, val, mobileVal, tag) {
    if (!val && !mobileVal) return '';
    if (mobileVal) {
      return '<' + tag + ' class="' + cls + ' d">' + format(val) + '</' + tag + '>' +
             '<' + tag + ' class="' + cls + ' m">' + format(mobileVal) + '</' + tag + '>';
    }
    return '<' + tag + ' class="' + cls + '">' + format(val) + '</' + tag + '>';
  }

  function colors(p) {
    var t = own(THEMES, p.theme) ? THEMES[p.theme] : THEMES.blue;
    var c = {};
    for (var k in t) c[k] = t[k];
    if (validColor(p.color)) {
      c.accent = p.color; c.accentText = contrast(p.color);
      c.button = p.color; c.buttonText = c.accentText;
      c.soft = 'color-mix(in srgb,' + p.color + ' 12%,' + c.bg + ')';
      c.labelBg = c.soft; c.labelText = p.color;
      delete c.gradient; delete c.radial; delete c.decor; delete c.buttonLight; delete c.buttonLightText;
    }
    c.button = c.button || c.accent; c.buttonText = c.buttonText || c.accentText;
    c.buttonLight = c.buttonLight || c.bg; c.buttonLightText = c.buttonLightText || c.accent;
    c.labelBg = c.labelBg || c.soft; c.labelText = c.labelText || c.accent;
    c.logoBg = c.logoBg || '#ffffff';
    c.gradient = c.gradient || 'linear-gradient(135deg,color-mix(in srgb,' + c.accent + ' 70%,#ffffff),' + c.accent + ' 55%,color-mix(in srgb,' + c.accent + ' 70%,#000000))';
    c.radial = c.radial || 'radial-gradient(circle at 30% 25%,color-mix(in srgb,' + c.accent + ' 60%,#ffffff),' + c.accent + ' 70%)';
    c.decor = c.decor || [c.accent, '#f59e0b', '#10b981', '#ec4899'];
    if (!validColor(c.accent)) c.decor = ['#f59e0b', '#10b981', '#ec4899', '#3b82f6'];
    return c;
  }

  function show(p, cfg) {
    cfg = cfg || {};
    if (!p || typeof p !== 'object') return null;
    if (!p.id) p.id = slug(p.title);
    closeAll();

    var template = own(TEMPLATES, p.template) ? p.template : 'classic';
    var m = p.mobile || {};
    var c = colors(p);
    var brand = own(THEMES, p.theme) && THEMES[p.theme].brand;

    // fonts
    var fHeading, fBody;
    if ((!p.font || p.font === 'brand') && brand) { fHeading = THEMES[p.theme].headingFont; fBody = THEMES[p.theme].bodyFont; }
    else if (own(STACK, p.font)) { fHeading = fBody = p.font; }
    else { fHeading = fBody = 'system'; }
    loadFonts([fHeading, fBody]);
    var bodyStack = p.font === 'site' && document.body ? getComputedStyle(document.body).fontFamily : STACK[fBody];
    var headingStack = p.font === 'site' && document.body ? bodyStack : STACK[fHeading];

    var logoUrl = safeImage(p.logo);
    var logo = logoUrl ? '<div class="logo"><img alt=""></div>' : '';
    var label = p.label ? '<span class="label">' + esc(p.label) + '</span>' : '';
    var title = block('title', p.title, m.title, template === 'banner' ? 'strong' : 'h2');
    var text = block('text', p.text, m.text, template === 'banner' ? 'span' : 'p');
    var b = p.button || {};
    var actions = '';
    if (b.text) {
      actions += b.link
        ? '<a class="btn" data-button href="' + esc(safeLink(b.link)) + '"' + (b.newTab ? ' target="_blank" rel="noopener"' : '') + '>' + esc(b.text) + '</a>'
        : '<button type="button" class="btn" data-close>' + esc(b.text) + '</button>';
    }
    if (p.dismissText) actions += '<button type="button" class="btn alt" data-close>' + esc(p.dismissText) + '</button>';
    if (actions) actions = '<div class="actions">' + actions + '</div>';
    var x = '<button type="button" class="x" data-close aria-label="' + esc(p.closeLabel || 'Close') + '">' + CLOSE_ICON + '</button>';
    var name = esc(p.title || m.title || 'Notice');
    var html;

    if (template === 'banner') {
      html = '<div class="banner canvas ' + (p.position === 'top' ? 'top' : 'bottom') + '" role="region" aria-label="' + name + '">' +
             logo + '<div class="banner-text">' + title + text + '</div>' + actions + x + '</div>';
    } else if (template === 'corner') {
      html = '<div class="corner card canvas" role="dialog" aria-label="' + name + '"><div class="body">' +
             logo + label + title + text + actions + '</div>' + x + '</div>';
    } else {
      var inner, extra = '';
      if (template === 'featured') {
        inner = '<div class="header canvas">' + logo + label + title + '</div><div class="body">' + text + actions + '</div>';
      } else if (template === 'image') {
        if (!safeImage(p.image)) extra = ' no-photo';
        inner = (extra ? '' : '<div class="photo" role="img" aria-label="' + esc(p.imageAlt || '') + '"></div>') +
                '<div class="body canvas">' + logo + label + title + text + actions + '</div>';
      } else {
        inner = '<div class="body">' + logo + label + title + text + actions + '</div>';
        extra = ' canvas';
      }
      html = '<div class="overlay" data-overlay><div class="card t-' + template + extra + '" role="dialog" aria-modal="true" aria-label="' + name + '">' +
             inner + x + '</div></div>';
    }

    var classes = ['pop', 'f-' + fHeading];
    if (c.isDark) classes.push('is-dark');
    if (m.title || m.text) classes.push('has-m');
    if ((m.style || 'sheet') === 'sheet') classes.push('sheet');
    if ((p.align || (template === 'classic' || template === 'featured' ? 'center' : 'left')) === 'center') classes.push('center');

    var host = document.createElement('div');
    host.setAttribute('data-popup', p.id);
    host.style.cssText = 'position:relative;z-index:2147483000';
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' + CSS + '</style><div class="' + classes.join(' ') + '">' + html + '</div>';

    var wrap = root.querySelector('.pop');
    var widths = { small: '380px', medium: '460px', large: '600px' };
    var sizes = { small: ['19px', '14px'], normal: ['21px', '15px'], large: ['24px', '17px'] };
    var mSize = own(sizes, m.size) ? sizes[m.size] : sizes.normal;
    var vars = {
      '--bg': c.bg, '--text': c.text, '--accent': c.accent, '--accentText': c.accentText, '--soft': c.soft,
      '--button': c.button, '--buttonText': c.buttonText, '--buttonLight': c.buttonLight, '--buttonLightText': c.buttonLightText,
      '--labelBg': c.labelBg, '--labelText': c.labelText, '--logoBg': c.logoBg,
      '--font': bodyStack, '--headingFont': headingStack, '--width': own(widths, p.size) ? widths[p.size] : widths.medium,
      '--width-img': p.size === 'small' ? '620px' : p.size === 'large' ? '860px' : '740px',
      '--tm-title': mSize[0], '--tm-text': mSize[1]
    };
    for (var k in vars) wrap.style.setProperty(k, vars[k]);

    var photo = root.querySelector('.photo');
    if (photo) photo.style.backgroundImage = cssUrl(safeImage(p.image));
    if (logoUrl) {
      var img = root.querySelector('.logo img');
      img.src = logoUrl;
      img.alt = p.logoAlt || 'Logo';
    }

    // background
    var canvas = root.querySelector('.canvas');
    var f = p.background || {};
    var type = own(BACKGROUNDS, f.type) ? f.type : 'color';
    var onDark = null; // null = leave as is
    if (canvas && type === 'image') {
      var im = safeImage(f.image), imM = safeImage(f.mobileImage);
      if (im || imM) {
        var shade = f.overlay === 'light' ? 'rgba(255,255,255,.84)' : f.overlay === 'brand' ? 'color-mix(in srgb,' + c.accent + ' 80%,transparent)' : f.overlay === 'none' ? 'transparent' : 'rgba(0,0,0,.55)';
        canvas.style.setProperty('--shade', 'linear-gradient(' + shade + ',' + shade + ')');
        canvas.style.setProperty('--img', cssUrl(im || imM));
        canvas.style.setProperty('--img-m', cssUrl(imM || im));
        canvas.classList.add('bg-img');
        if (imM) canvas.classList.add('bg-img-m');
        onDark = f.overlay !== 'light';
      }
    } else if (canvas && type !== 'color') {
      var d = decorativeBackground(type, c);
      if (d) {
        canvas.style.background = d.bg;
        onDark = d.dark;
        if (d.waves) canvas.style.paddingBottom = (template === 'banner' ? 26 : 62) + 'px';
      }
    }
    if (canvas && onDark !== null) {
      canvas.classList.add(onDark ? 'on-dark' : 'on-light');
      if (!onDark && template === 'featured') root.querySelector('.card').classList.add('light-top');
    }

    var previous = document.activeElement;
    function onKey(e) { if (e.key === 'Escape') close(); }
    function close() {
      document.removeEventListener('keydown', onKey);
      wrap.classList.add('leaving');
      setTimeout(function () { if (host.parentNode) host.parentNode.removeChild(host); }, 200);
      if (template !== 'banner' && template !== 'corner' && previous && previous.focus) { try { previous.focus(); } catch (e) { /* nothing */ } }
    }
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest && t.closest('[data-close]')) { close(); return; }
      if (t.hasAttribute && t.hasAttribute('data-overlay') && p.closeOnOutsideClick !== false) close();
    });
    document.addEventListener('keydown', onKey);

    (document.body || document.documentElement).appendChild(host);
    return { close: close };
  }

  /* ---------- start-up ---------- */
  var currentCfg = null, open = null, pending = null, currentRoute = '';
  function isOpen() { return open && document.querySelector('[data-popup]'); }
  function start(cfg) {
    if (!cfg || !Array.isArray(cfg.popups) || !cfg.popups.length) return;
    currentCfg = cfg;
    var now = new Date();
    for (var i = 0; i < cfg.popups.length; i++) {
      var p = cfg.popups[i];
      if (applies(p, cfg, now)) {
        (function (p) {
          var wait = Math.max(0, Math.min(60, Number(p.delay == null ? 1 : p.delay) || 0)) * 1000;
          pending = setTimeout(function () {
            pending = null;
            if (!pageAllowed(p)) return; // page changed while waiting
            markSeen(p);
            open = { p: p, ctrl: show(p, cfg) };
          }, wait);
        })(p);
        break; // one at a time: the first one in the list that applies
      }
    }
  }
  // Sites that change page without reloading (Wix, Wocode): re-check the rules on every change.
  function watchRoute() {
    currentRoute = location.pathname + location.search;
    setInterval(function () {
      var r = location.pathname + location.search;
      if (r === currentRoute) return;
      currentRoute = r;
      if (pending) { clearTimeout(pending); pending = null; }
      if (isOpen()) {
        if (!pageAllowed(open.p)) { open.ctrl.close(); open = null; } else return;
      }
      open = null;
      if (currentCfg) start(currentCfg);
    }, 700);
  }

  // The configuration is read as DATA (JSON). It is never run as code.
  function loadConfig(cb) {
    if (window.POPUPS_CONFIG) return cb(window.POPUPS_CONFIG);
    if (!currentScript || !currentScript.src || !window.fetch) return;
    var url = currentScript.src.replace(/[^\/?#]*([?#].*)?$/, '') + 'popups-config.json';
    fetch(url + '?v=' + Math.floor(Date.now() / 300000), { credentials: 'omit', cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(cb)
      .catch(function (e) { console.warn('[Popups] Could not read ' + url + ': ' + e.message); });
  }

  window.Popups = {
    __loaded: true,
    version: '3.0',
    pageAllowed: pageAllowed,
    themes: THEMES,
    show: show,
    close: closeAll,
    status: status,
    parseDate: parseDate
  };

  if (window.POPUPS_PREVIEW) return;
  function boot() { loadConfig(start); watchRoute(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
