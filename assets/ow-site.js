/* One World website runtime — language, One ID state, contact form.
   Built by PUB30 for the 2026 site redesign. One file, no framework, no CDN.

   LANGUAGES: English ships inside the HTML. Every other language is one JSON file in
   /assets/i18n/<code>.json keyed by the data-i18n ids the build stamps on each block of text.
   To add a language: add its JSON file, then add it to LANGS below. Nothing else changes.
   The preference is shared with the rest of the site through localStorage 'owl-lang', and
   ?owl_lang=<code> in the address wins, exactly as on the previous homepage. */
(function () {
  'use strict';
  var ROOT = document.documentElement;
  var P = ROOT.getAttribute('data-ow-prefix') || '';
  var V = ROOT.getAttribute('data-ow-v') || '1';
  var STATIC = ROOT.getAttribute('data-ow-static');

  var LANGS = [
    { k: 'en', label: 'USA', short: 'EN', html: 'en', flag: 'us' },
    { k: 'co', label: 'Colombia', short: 'CO', html: 'es-CO', flag: 'co' },
    { k: 'es', label: 'España', short: 'ES', html: 'es-ES', flag: 'es' },
    { k: 'de', label: 'Deutschland', short: 'DE', html: 'de-DE', flag: 'de' },
    { k: 'ru', label: 'Россия', short: 'RU', html: 'ru-RU', flag: 'ru' },
    { k: 'zh', label: '中国', short: 'ZH', html: 'zh-CN', flag: 'cn' },
    { k: 'pt', label: 'Brasil', short: 'PT', html: 'pt-BR', flag: 'br' }
  ];
  /* A saved language this build does not carry yet falls back to its nearest neighbour. */
  var FALLBACK = {};

  var FLAGS = {
    us: '<svg class="ow-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="14" fill="#B22234"/><path d="M0 1.6h20M0 4.3h20M0 7h20M0 9.7h20M0 12.4h20" stroke="#fff" stroke-width="1.08"/><rect width="8.6" height="7.5" fill="#3C3B6E"/></svg>',
    co: '<svg class="ow-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="7" fill="#FCD116"/><rect y="7" width="20" height="3.5" fill="#003893"/><rect y="10.5" width="20" height="3.5" fill="#CE1126"/></svg>',
    es: '<svg class="ow-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="14" fill="#AA151B"/><rect y="3.5" width="20" height="7" fill="#F1BF00"/></svg>',
    de: '<svg class="ow-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="4.67" fill="#000"/><rect y="4.67" width="20" height="4.67" fill="#DD0000"/><rect y="9.33" width="20" height="4.67" fill="#FFCE00"/></svg>',
    ru: '<svg class="ow-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="4.67" fill="#fff"/><rect y="4.67" width="20" height="4.67" fill="#0039A6"/><rect y="9.33" width="20" height="4.67" fill="#D52B1E"/></svg>',
    cn: '<svg class="ow-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="14" fill="#DE2910"/><path d="M4 2.2l.7 2.1H7L5.2 5.6l.7 2.1L4 6.4 2.1 7.7l.7-2.1L1 4.3h2.3z" fill="#FFDE00"/></svg>',
    br: '<svg class="ow-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="14" fill="#009C3B"/><path d="M10 1.5 18 7l-8 5.5L2 7z" fill="#FFDF00"/><circle cx="10" cy="7" r="3" fill="#002776"/></svg>'
  };

  var UI_EN = {
    'ui.signin': 'Sign in', 'ui.signin_long': 'Sign in with One ID', 'ui.open': 'Open my apps',
    'ui.signout': 'Sign out', 'ui.hi': 'Hi, {name}', 'ui.signed_in': 'Signed in', 'ui.lang': 'Language and country',
    'ui.account': 'Your One ID', 'ui.signout_local': 'Signed out on this device. We could not confirm the sign-out on your other devices.', 'ui.required': 'Please fill in this field.', 'ui.email_bad': 'Enter a valid email address.'
  };

  function find(k) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].k === k) return LANGS[i]; return null; }
  function store(k) { try { localStorage.setItem('owl-lang', k); } catch (e) {} }
  function initialLang() {
    var q = null;
    try { q = new URLSearchParams(location.search).get('owl_lang'); } catch (e) {}
    var s = null;
    try { s = localStorage.getItem('owl-lang'); } catch (e) {}
    function norm(v) { if (!v) return null; if (!find(v) && FALLBACK[v]) v = FALLBACK[v]; return find(v) ? v : null; }
    /* WB-22 (12 Nov 2026): a page written in one language (the /es/ pages, the city pages) says
       so with data-ow-static. It always shows in that language, whatever was saved: Google reads
       the words in the HTML, and the <html lang> must never be rewritten to another language. */
    /* Pass 9 (Lee): the choice persists everywhere. A visitor who picked a language and lands
       on a page in another one is taken to that page's own version in their language. Search
       engines keep nothing in storage, so they still read each page as written. */
    var want = norm(q) || norm(s);
    var groupOf = function (k) { return k === 'co' || k === 'es' ? 'es' : k === 'en' ? 'en' : 'x'; };
    if (want) {
      var here = STATIC ? groupOf(STATIC) : 'en';
      var g = groupOf(want);
      if (g !== here) {
        var alt = document.querySelector('link[rel="alternate"][hreflang="' + (g === 'es' ? 'es' : 'en') + '"]') || (g !== 'es' && document.querySelector('link[rel="alternate"][hreflang="x-default"]'));
        if (alt) {
          try {
            var to = new URL(alt.getAttribute('href'), location.href);
            if (to.pathname !== location.pathname) {
              store(want);
              if (g === 'x') to.searchParams.set('owl_lang', want);
              location.replace(to.pathname + to.search + location.hash);
            }
          } catch (e) {}
        }
      }
    }
    /* An English-only page (no twin in the chosen language) is translated here in the browser. */
    if (STATIC && find(STATIC)) return STATIC === 'en' && want ? want : STATIC;
    var fromQuery = norm(q);
    if (fromQuery) { store(fromQuery); return fromQuery; }   /* a valid ?owl_lang is a choice: keep it on the next page */
    return norm(s) || 'en';                                  /* an invalid one is ignored, never a reset */
  }

  /* ---------------- translation engine ---------------- */
  var dicts = {};
  var origText = new WeakMap();
  var origAttr = new WeakMap();
  var current = 'en';

  function load(k) {
    if (k === 'en') return Promise.resolve({});
    if (dicts[k]) return Promise.resolve(dicts[k]);
    return fetch(P + '/assets/i18n/' + k + '.json?v=' + V, { credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('i18n ' + r.status); return r.json(); })
      .then(function (d) { dicts[k] = d; return d; });
  }
  function dec(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); }

  /* Templates carry the block's own tags as numbered placeholders (<0>…</0>, <1/>), numbered in
     document order. Rebuilding from the ORIGINAL element keeps every href, class and icon. */
  function rebuild(el, tpl) {
    var orig = origText.get(el);
    if (!orig) { orig = el.cloneNode(true); origText.set(el, orig); }
    var els = orig.querySelectorAll('*');
    var frag = document.createDocumentFragment();
    var stack = [frag];
    var re = /<(\d+)\/>|<(\d+)>|<\/(\d+)>|([^<]+)/g, m;
    while ((m = re.exec(tpl))) {
      var top = stack[stack.length - 1];
      if (m[1] != null) { if (!els[+m[1]]) throw new Error('slot'); top.appendChild(els[+m[1]].cloneNode(true)); }
      else if (m[2] != null) { if (!els[+m[2]]) throw new Error('slot'); var c = els[+m[2]].cloneNode(false); top.appendChild(c); stack.push(c); }
      else if (m[3] != null) { if (stack.length > 1) stack.pop(); }
      else top.appendChild(document.createTextNode(dec(m[4])));
    }
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(frag);
  }
  function restore(el) {
    var orig = origText.get(el);
    if (!orig) return;
    var c = orig.cloneNode(true);
    while (el.firstChild) el.removeChild(el.firstChild);
    while (c.firstChild) el.appendChild(c.firstChild);
  }

  function applyDict(k, d) {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var t = k === 'en' ? null : d[el.getAttribute('data-i18n')];
      try { if (t) rebuild(el, t); else restore(el); } catch (e) { restore(el); }
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var saved = origAttr.get(el);
      if (!saved) { saved = {}; origAttr.set(el, saved); }
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':'); if (i < 1) return;
        var a = pair.slice(0, i), id = pair.slice(i + 1);
        if (!(a in saved)) saved[a] = el.getAttribute(a);
        var t = k === 'en' ? null : d[id];
        el.setAttribute(a, t ? dec(t) : saved[a]);
      });
    });
    var L = find(k);
    if (!STATIC || STATIC === 'en') ROOT.setAttribute('lang', L ? L.html : 'en');   /* a one-language page keeps its own lang */
    current = k;
    window.OWL_LANG = k;
    renderLangButton();
    renderAccount();
    if (window.owRelabel) window.owRelabel();
    fitHeadings();
    document.querySelectorAll('[data-contact-form] input,[data-contact-form] textarea').forEach(function (f) { f.setCustomValidity(''); });
    try { document.dispatchEvent(new CustomEvent('ow:lang', { detail: k })); } catch (e) {}
  }
  /* A long word (Russian "Повседневная", German compounds) must not be split mid-word in a big
     heading: shrink that heading just enough for its longest word to fit (never below 72%). */
  function fitHeadings() {
    document.querySelectorAll('main h1, main h2, main h3').forEach(function (h) {
      h.style.fontSize = '';
      if (current === 'en') return;
      var base = parseFloat(getComputedStyle(h).fontSize), size = base;
      /* the space the heading really has: its column, which a long word may already have widened */
      var left = h.getBoundingClientRect().left, avail = Math.min(h.clientWidth, document.documentElement.clientWidth - 2 * Math.max(left, 0));
      if (!(avail > 0)) return;
      h.style.overflowWrap = 'normal'; h.style.hyphens = 'manual'; h.style.width = avail + 'px';
      var floor = base * 0.72;
      while (h.scrollWidth > avail + 1 && size > floor) { size = Math.max(floor, size - base * 0.04); h.style.fontSize = size + 'px'; }
      h.style.overflowWrap = ''; h.style.hyphens = ''; h.style.width = '';
    });
  }
  var fitTimer;
  window.addEventListener('resize', function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitHeadings, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitHeadings(); });

  function ui(key) {
    var d = dicts[current];
    return (current !== 'en' && d && d[key]) || UI_EN[key] || key;
  }
  var langSeq = 0;
  function setLang(k, save) {
    if (!find(k)) k = 'en';
    if (save) store(k);
    var mine = ++langSeq;   /* a slower earlier request must never overwrite the newest choice */
    return Promise.all([load(k), loadStr(k)]).then(function (r) { if (mine === langSeq) { applyDict(k, r[0]); applyStr(k, r[1]); } },
      function () { if (mine === langSeq) { applyDict('en', {}); applyStr('en', null); } })
      .then(function () { if (mine === langSeq) ROOT.classList.remove('ow-i18n-pending'); });
  }

  /* ---------------- every other string (pass 9, Lee 13 Nov 2026) ----------------
     "If it's in Russian, everything is in Russian." The data-i18n blocks above only cover the
     older pages. /assets/i18n/str-<code>.json maps the exact English text (spaces collapsed) to
     the translation, and is applied to every text node, alt, aria-label, title and placeholder,
     plus the tab title and description, including anything a script adds later (menus, dialogs,
     the music button). Built by _proofs/wb26/i18n_strings.py. English is restored exactly. */
  var SV='film1';
  var strDicts = {}, strDict = null, strSaved = new WeakMap(), docSaved = null, strObs = null;
  var STR_ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
  var STR_SKIP = 'script,style,noscript,template,code,pre,[translate="no"],[contenteditable]';
  function loadStr(k) {
    if (k === 'en') return Promise.resolve(null);   /* Spanish pages load it too: it catches the chat widget and any leftover English */
    if (strDicts[k]) return Promise.resolve(strDicts[k]);
    return fetch(P + '/assets/i18n/str-' + k + '.json?v=' + SV, { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { strDicts[k] = d; return d; }, function () { return null; });
  }
  function nrm(v) { return String(v).replace(/\s+/g, ' ').trim(); }
  /* One record per node: the English it had and what we wrote. If a script has since put new
     text there, that new text becomes the English. */
  function strOne(rec, cur) {
    if (!rec || (cur !== rec.o && cur !== rec.t)) rec = { o: cur, t: null };
    var key = nrm(rec.o), tr = strDict && key && strDict[key];
    if (tr) { var m = rec.o.match(/^(\s*)[\s\S]*?(\s*)$/); rec.t = m[1] + tr + m[2]; }
    else rec.t = rec.o;
    return rec;
  }
  function strText(n) {
    if (n.parentElement && n.parentElement.tagName === 'TEXTAREA') return;   /* what a visitor types is never touched */
    var rec = strOne(strSaved.get(n), n.nodeValue);
    strSaved.set(n, rec);
    if (n.nodeValue !== rec.t) n.nodeValue = rec.t;
  }
  function strAttrs(el) {
    var all = strSaved.get(el);
    for (var i = 0; i < STR_ATTRS.length; i++) {
      var a = STR_ATTRS[i];
      if (!el.hasAttribute(a)) continue;
      all = all || {};
      var rec = strOne(all[a], el.getAttribute(a));
      all[a] = rec;
      if (el.getAttribute(a) !== rec.t) el.setAttribute(a, rec.t);
    }
    if (all) strSaved.set(el, all);
    /* A box the chat widget pre-fills ("I want to know more"), never what a visitor typed. */
    if ((el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') && !el.__owTyped && el.value) {
      if (!el.__owWatch) { el.__owWatch = 1; el.addEventListener('input', function (e) { if (e.isTrusted) el.__owTyped = 1; }); }
      var vr = strOne(el.__owVal, el.value); el.__owVal = vr;
      if (el.value !== vr.t) { el.value = vr.t; try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} }
    }
  }
  function strWalk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!(root.parentElement && root.parentElement.closest(STR_SKIP))) strText(root); return; }
    if (root.nodeType !== 1 || root.closest(STR_SKIP)) return;
    var w = document.createTreeWalker(root, 5, { acceptNode: function (n) {
      if (n.nodeType === 1) return n.matches(STR_SKIP) ? 2 : 1;
      return /[A-Za-z]/.test(n.nodeValue) || strSaved.has(n) ? 1 : 3;
    } });
    strAttrs(root);
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) strText(n); else strAttrs(n); }
  }
  /* The chat widget draws itself inside an open shadow root: watch and translate that too. */
  var strShadowSeen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function strShadow(host) {
    var sr = host && host.shadowRoot;
    if (!sr || !strShadowSeen) return;
    if (!strShadowSeen.has(sr)) { strShadowSeen.add(sr); if (strObs) strObs.observe(sr, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: STR_ATTRS }); }
    Array.prototype.forEach.call(sr.children, function (c) { strWalk(c); });
    Array.prototype.forEach.call(sr.querySelectorAll('*'), function (e) { if (e.shadowRoot) strShadow(e); });
  }
  function strShadows() { if (strDict) document.querySelectorAll('chat-widget').forEach(strShadow); }
  setInterval(strShadows, 1500);
  function strDoc() {
    var md = document.querySelector('meta[name="description"]');
    if (!docSaved) docSaved = { title: document.title, desc: md ? md.getAttribute('content') : null };
    var t = strDict && strDict[nrm(docSaved.title)];
    document.title = t || docSaved.title;
    if (md && docSaved.desc != null) { var d = strDict && strDict[nrm(docSaved.desc)]; md.setAttribute('content', d || docSaved.desc); }
  }
  function applyStr(k, d) {
    strDict = k === 'en' ? null : d;
    strWalk(document.body);
    strDoc();
    if (strDict && !strObs && window.MutationObserver) {
      strObs = new MutationObserver(function (list) {
        if (!strDict) return;
        list.forEach(function (m) {
          if (m.type === 'childList') m.addedNodes.forEach(strWalk);
          else if (m.type === 'attributes') { if (!m.target.closest(STR_SKIP)) strAttrs(m.target); }
          else if (m.type === 'characterData') strWalk(m.target);
        });
      });
      strObs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: STR_ATTRS });
    }
    strShadows();
  }

  /* The app (app.oneworldlabs.ai) reads ?lang= from the link and keeps it (lib/i18n.tsx in the
     shell), so every link into the app carries the language chosen here. */
  function appLang(a) {
    try {
      if (!a || !a.href) return;
      var u = new URL(a.href, location.href);
      if (u.hostname !== 'app.oneworldlabs.ai') return;
      var saved = null; try { saved = localStorage.getItem('owl-lang'); } catch (e) {}
      if (current === 'en' && !saved) { if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); a.href = u.toString(); } return; }
      if (u.searchParams.get('lang') !== current) { u.searchParams.set('lang', current); a.href = u.toString(); }
    } catch (e) {}
  }
  ['click', 'auxclick', 'contextmenu', 'focusin', 'mouseover', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a) appLang(a); }, { capture: true, passive: true });
  });

  /* ---------------- menus ---------------- */
  var openMenu = null;
  function closeMenus() {
    if (!openMenu) return;
    openMenu.menu.hidden = true;
    openMenu.btn.setAttribute('aria-expanded', 'false');
    openMenu = null;
  }
  function wireMenu(btn, menu) {
    if (!btn || !menu) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var was = openMenu && openMenu.menu === menu;
      closeMenus();
      if (was) return;
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      openMenu = { btn: btn, menu: menu };
      var first = menu.querySelector('button,a');
      if (first && e.detail === 0) first.focus();
    });
    menu.addEventListener('click', function (e) { e.stopPropagation(); });
    menu.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(menu.querySelectorAll('button,a'));
      var i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1]).focus(); }
      /* Menu pattern: items are not in the Tab order. Tab / Shift+Tab closes the menu and
         focus continues from the trigger to the next / previous control on the page. */
      if (e.key === 'Tab') { closeMenus(); btn.focus(); }
    });
    var tagItems = function () { menu.querySelectorAll('button,a').forEach(function (el) { el.setAttribute('tabindex', '-1'); }); };
    tagItems();
    btn.addEventListener('click', tagItems);
  }
  document.addEventListener('click', closeMenus);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openMenu) { var b = openMenu.btn; closeMenus(); b.focus(); }
  });

  /* ---------------- language switcher ---------------- */
  var langBtn = document.getElementById('ow-lang-btn');
  var langMenu = document.getElementById('ow-lang-menu');
  function renderLangButton() {
    if (!langBtn) return;
    var L = find(current) || LANGS[0];
    langBtn.innerHTML = FLAGS[L.flag] + '<span class="ow-code">' + L.short + '</span>';
    langBtn.setAttribute('aria-label', ui('ui.lang') + ': ' + L.label);
    if (langMenu) langMenu.setAttribute('aria-label', ui('ui.lang'));
    if (langMenu) langMenu.querySelectorAll('[data-lang]').forEach(function (b) {
      var on = b.getAttribute('data-lang') === current;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  if (langMenu) {
    langMenu.innerHTML = LANGS.map(function (L) {
      return '<button type="button" role="menuitemradio" data-lang="' + L.k + '">' + FLAGS[L.flag] + '<span>' + L.label + '</span></button>';
    }).join('');
    langMenu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]');
      if (!b) return;
      closeMenus();
      var k = b.getAttribute('data-lang');
      /* WB-22: when this page has a real address in the chosen language (its hreflang
         alternate), go there instead of translating in place. Colombia and España both use the
         Spanish pages. A language with no page of its own, picked on a one-language page, opens
         the English page translated in the browser, as before. */
      var group = k === 'co' || k === 'es' ? 'es' : k === 'en' ? 'en' : null;
      var alt = group && document.querySelector('link[rel="alternate"][hreflang="' + group + '"]');
      if (!alt && STATIC) alt = document.querySelector('link[rel="alternate"][hreflang="x-default"]');
      if (alt) {
        var to = new URL(alt.getAttribute('href'), location.href);
        if (to.pathname !== location.pathname) {
          store(k);
          if (!group) to.searchParams.set('owl_lang', k);
          location.href = to.pathname + to.search + to.hash;
          return;
        }
      }
      setLang(k, true);
      langBtn.focus();
    });
  }
  wireMenu(langBtn, langMenu);

  /* ---------------- One ID state ----------------
     The session is written by the One World app (app.oneworldlabs.ai) and shared across
     *.oneworldlabs.ai through the parent-domain cookie; /assets/oneid-bridge.js copies it into
     this page's storage before this file runs. This file only READS it — it never mints or
     refreshes a token. */
  var SB_URL = 'https://wseblryyqxawvbjmylbo.supabase.co';
  var SB_ANON = 'sb_publishable_hO1MOsFr6lk0XDC6gizF8g_WfBZ68Tc';
  var KEY = 'sb-wseblryyqxawvbjmylbo-auth-token';
  /* Shown as signed in ONLY for a well-formed, unexpired session. Both copies are read (this
     page's storage and the shared parent-domain cookie the app writes) and the fresher one wins;
     nothing is written back here. An expired or unknown session shows "Sign in" — opening the
     app refreshes it. Display only: this is never used to authorise anything. */
  function shape(raw) {
    try {
      var s = JSON.parse(raw || 'null');
      if (s && s.currentSession) s = s.currentSession;
      if (!s || typeof s.access_token !== 'string' || !s.access_token || typeof s.refresh_token !== 'string' || !s.refresh_token) return null;
      if (!s.user || typeof s.user.id !== 'string' || !s.user.id) return null;
      if (typeof s.expires_at !== 'number' || !isFinite(s.expires_at)) return null;
      return s;
    } catch (e) { return null; }
  }
  function cookieRaw() {
    try {
      var jar = {}; document.cookie.split('; ').forEach(function (p) { var i = p.indexOf('='); if (i > 0) jar[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1)); });
      if (jar[KEY] != null) return jar[KEY];
      var out = ''; for (var n = 0; n < 24 && jar[KEY + '.' + n] != null; n++) out += jar[KEY + '.' + n];
      return out || null;
    } catch (e) { return null; }
  }
  function session() {
    var a = null, b = shape(cookieRaw());
    try { a = shape(localStorage.getItem(KEY)); } catch (e) {}
    var s = a && b ? (b.expires_at > a.expires_at ? b : a) : (a || b);
    /* Stay signed in like Instagram: the access token lasts about an hour, but the refresh token
       renews it, so "signed in" means the member was last active within 90 days. expires_at is
       roughly last-refresh plus an hour, so 90 days past it is the inactivity limit. */
    return s && s.expires_at * 1000 + 90 * 864e5 > Date.now() ? s : null;
  }
  function displayName(u) {
    var m = (u && u.user_metadata) || {};
    var n = m.full_name || m.name || (u && u.email) || '';
    return String(n).split(' ')[0].split('@')[0];
  }
  /* VAIA gets only what it needs to call its endpoint: who, and the short-lived access token.
     Never the refresh token, never the whole stored session. */
  window.OW_SESSION = function () {
    var s = session();
    return s && s.expires_at * 1000 > Date.now() ? { userId: s.user.id, accessToken: s.access_token } : null;
  };
  var acctIn = document.getElementById('ow-acct-in');
  var acctOut = document.getElementById('ow-acct-out');
  var acctBtn = document.getElementById('ow-acct-btn');
  var acctMenu = document.getElementById('ow-acct-menu');
  /* Tester badge: a browser that switched a feature flag with ?ow_flags= sees which ones, with a one-tap reset. The public never sees it. */
  (function () {
    var o = window.OW_FLAG_OVERRIDES || {}, keys = Object.keys(o);
    if (!keys.length) return;
    var b = document.createElement('a');
    b.id = 'ow-flag-badge';
    try { var u = new URL(location.href); u.searchParams.set('ow_flags', 'reset'); b.href = u.pathname + u.search + u.hash; }
    catch (e) { b.href = location.pathname + '?ow_flags=reset'; }
    b.textContent = 'TEST · ' + keys.map(function (k) { return (o[k] ? '' : 'no ') + k; }).join(', ') + ' · \u2715';
    b.setAttribute('aria-label', 'Test mode for features: ' + keys.join(', ') + '. Tap to return to the public view.');
    document.body.appendChild(b);
  })();
  /* Tell the page (VAIA) that the sign-in state may have changed: this-tab sign-out, other tabs, shared cookie. */
  function announceSession() { try { document.dispatchEvent(new CustomEvent('ow:session')); } catch (e) {} }
  function renderAccount() {
    announceSession();
    if (!acctIn || !acctOut) return;
    var s = session();
    var outLong = acctOut.querySelector('.ow-long'), outShort = acctOut.querySelector('.ow-short');
    if (outLong) outLong.textContent = ui('ui.signin_long');
    if (outShort) outShort.textContent = ui('ui.signin');
    if (!s) { acctIn.hidden = true; acctOut.hidden = false; closeMenus(); return; }
    var u = s.user || {};
    var name = displayName(u);
    var pic = u.user_metadata && (u.user_metadata.avatar_url || u.user_metadata.picture);
    acctBtn.textContent = '';
    if (pic && /^https:\/\//.test(pic)) {
      var img = document.createElement('img');
      img.src = pic; img.alt = ''; img.referrerPolicy = 'no-referrer';
      img.onerror = function () { acctBtn.textContent = (name || '?').charAt(0).toUpperCase(); };
      acctBtn.appendChild(img);
    } else acctBtn.textContent = (name || '?').charAt(0).toUpperCase();
    acctBtn.setAttribute('aria-label', ui('ui.account') + (name ? ': ' + name : ''));
    var who = acctMenu.querySelector('.ow-who strong'), mail = acctMenu.querySelector('.ow-who span');
    who.textContent = name ? ui('ui.hi').replace('{name}', name) : ui('ui.signed_in');
    mail.textContent = u.email || 'One ID';
    acctMenu.querySelector('.ow-open span').textContent = ui('ui.open');
    acctMenu.querySelector('.ow-signout span').textContent = ui('ui.signout');
    acctOut.hidden = true; acctIn.hidden = false;
  }
  function clearSharedCookie() {
    var base = '=; Domain=.oneworldlabs.ai; Path=/; Max-Age=0; SameSite=Lax';
    document.cookie = encodeURIComponent(KEY) + base;
    for (var i = 0; i < 24; i++) document.cookie = encodeURIComponent(KEY + '.' + i) + base;
  }
  var signingOut = false;
  function notice(text) {
    var n = document.getElementById('ow-notice');
    if (!n) { n = document.createElement('div'); n.id = 'ow-notice'; n.setAttribute('role', 'status'); document.body.appendChild(n); }
    n.textContent = text; n.hidden = false;
    clearTimeout(notice.t); notice.t = setTimeout(function () { n.hidden = true; }, 7000);
  }
  function signOut() {
    if (signingOut) return;
    signingOut = true;
    var s = session();
    /* This device is always signed out. "Everywhere" is only claimed when the server confirms it. */
    var finish = function (everywhere) {
      try { localStorage.removeItem(KEY); } catch (e) {}
      try { sessionStorage.removeItem('ow_bridge_had_session'); } catch (e) {}
      clearSharedCookie();
      signingOut = false;
      renderAccount();
      if (!everywhere) notice(ui('ui.signout_local'));
    };
    if (!s) return finish(true);   /* nothing to revoke here; no claim is made */
    /* Exactly one outcome: the first of server answer / network error / 6 s deadline wins; a late
       answer is ignored. Only a 2xx counts as confirmed everywhere — anything else, including
       401, is reported as this-device-only. */
    var settled = false;
    var once = function (everywhere) { if (settled) return; settled = true; clearTimeout(timer); finish(everywhere); };
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) { try { ctl.abort(); } catch (e) {} } once(false); }, 6000);
    try {
      fetch(SB_URL + '/auth/v1/logout?scope=global', {
        method: 'POST', signal: ctl ? ctl.signal : undefined,
        headers: { apikey: SB_ANON, Authorization: 'Bearer ' + s.access_token }
      }).then(function (r) { once(!!(r && r.ok)); }, function () { once(false); });
    } catch (e) { once(false); }
  }
  /* Get the app (12 Nov 2026): the app is one tap from every page. Desktop shows it in the
     header beside Sign in; the phone header stays flag + menu (Lee, S8, 19 Oct) and the item is
     the first row of the menu instead. One place, every page that loads this file. */
  var GETAPP = { en: 'Get the app', co: 'Abrir la app', es: 'Abrir la app', de: 'App öffnen', ru: 'Открыть приложение', zh: '打开应用', pt: 'Abrir o app' };
  var APP_URL = 'https://app.oneworldlabs.ai/';
  var getApp = null;
  if (acctOut && acctOut.parentNode) {
    getApp = document.createElement('a');
    getApp.className = 'button small ow-getapp'; getApp.href = APP_URL;
    acctOut.parentNode.insertBefore(getApp, acctOut);
  }
  function labelGetApp() { if (getApp) getApp.textContent = GETAPP[current] || GETAPP.en; }
  labelGetApp();
  document.addEventListener('ow:lang', labelGetApp);
  wireMenu(acctBtn, acctMenu);
  if (acctMenu) acctMenu.querySelector('.ow-signout').addEventListener('click', function () { closeMenus(); signOut(); });
  window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) renderAccount(); });
  window.addEventListener('focus', renderAccount);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) renderAccount(); });

  /* ---------------- contact form (mailto, same as the previous homepage) ---------------- */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var g = function (k) { return (d.get(k) || '').toString().trim(); };
      var topic = g('topic');
      var subject = encodeURIComponent('One World Labs inquiry' + (topic ? ' — ' + topic : ''));
      var body = encodeURIComponent(['Name: ' + g('name'), 'Email: ' + g('email'), 'Phone: ' + (g('phone') || 'Not provided'),
        'Topic: ' + topic, 'Language: ' + current, '', g('message')].join('\n'));
      location.href = 'mailto:support@oneworldlabs.ai?subject=' + subject + '&body=' + body;
    });
    form.querySelectorAll('input,textarea').forEach(function (el) {
      el.addEventListener('input', function () { el.setCustomValidity(''); });
      el.addEventListener('invalid', function () {
        el.setCustomValidity('');
        if (current === 'en') return;
        if (el.validity.valueMissing) el.setCustomValidity(ui('ui.required'));
        else if (el.validity.typeMismatch && el.type === 'email') el.setCustomValidity(ui('ui.email_bad'));
      });
    });
  }

  /* ---------------- phone header: flag + menu, nothing else (S8, Lee 19 Oct 2026) ----------------
     Lee, from his phone: the header showed a flag in a circle and a Sign in button, with no menu
     and no light/dark switch. On a phone the header is now TWO plain icons — the language flag and
     the menu — and the page links, Sign in (or the One ID items) and light/dark mode live inside
     the menu. Desktop is unchanged. The menu is built each time it opens, from the header's own
     links and the footer's own theme switch, so it is always in the current language and can never
     drift from them. Without JavaScript nothing changes (the phone rules key off html.ow-phone-menu). */
  var NAV_COPY = { en: 'Menu', co: 'Menú', es: 'Menú', de: 'Menü', ru: 'Меню', zh: '菜单', pt: 'Menu' };
  var tools = document.querySelector('header .ow-tools');
  var headNav = document.querySelector('header nav');
  if (tools) {
    var navPop = document.createElement('div');
    navPop.className = 'ow-pop ow-navpop';
    var navBtn = document.createElement('button');
    navBtn.type = 'button'; navBtn.id = 'ow-nav-btn'; navBtn.className = 'ow-plain';
    navBtn.setAttribute('aria-haspopup', 'menu'); navBtn.setAttribute('aria-expanded', 'false'); navBtn.setAttribute('aria-controls', 'ow-nav-menu');
    navBtn.innerHTML = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    var navMenu = document.createElement('div');
    navMenu.id = 'ow-nav-menu'; navMenu.className = 'ow-menu'; navMenu.setAttribute('role', 'menu'); navMenu.hidden = true;
    navPop.appendChild(navBtn); navPop.appendChild(navMenu); tools.appendChild(navPop);
    ROOT.classList.add('ow-phone-menu');
    var labelNav = function () { var t = NAV_COPY[current] || NAV_COPY.en; navBtn.setAttribute('aria-label', t); navMenu.setAttribute('aria-label', t); };
    labelNav();
    document.addEventListener('ow:lang', labelNav);
    var item = function (tag, text, attrs) {
      var el = document.createElement(tag);
      el.setAttribute('role', 'menuitem');
      if (tag === 'button') el.type = 'button';
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      el.textContent = text;
      return el;
    };
    var buildNavMenu = function () {
      while (navMenu.firstChild) navMenu.removeChild(navMenu.firstChild);
      if (headNav) headNav.querySelectorAll('a').forEach(function (a) {
        navMenu.appendChild(item('a', (a.textContent || '').trim(), { href: a.getAttribute('href') }));
      });
      var sep = document.createElement('div'); sep.className = 'ow-sep'; sep.setAttribute('role', 'separator');
      navMenu.appendChild(sep);
      navMenu.appendChild(item('a', GETAPP[current] || GETAPP.en, { href: APP_URL, 'data-act': 'getapp' }));
      var s = session();
      if (s) {
        var name = displayName(s.user || {});
        var who = document.createElement('div'); who.className = 'ow-who';
        var st = document.createElement('strong'); st.textContent = name ? ui('ui.hi').replace('{name}', name) : ui('ui.signed_in');
        var sp = document.createElement('span'); sp.textContent = (s.user && s.user.email) || 'One ID';
        who.appendChild(st); who.appendChild(sp); navMenu.insertBefore(who, sep.nextSibling);
        var open = acctMenu && acctMenu.querySelector('.ow-open');
        navMenu.appendChild(item('a', ui('ui.open'), { href: open ? open.getAttribute('href') : 'https://app.oneworldlabs.ai/', 'data-act': 'open' }));
        navMenu.appendChild(item('button', ui('ui.signout'), { 'data-act': 'signout', 'class': 'ow-signout' }));
      } else if (acctOut) {
        navMenu.appendChild(item('a', ui('ui.signin'), { href: acctOut.getAttribute('href'), 'data-act': 'signin' }));
      }
      var theme = document.querySelector('footer .site-theme-toggle');
      if (theme) navMenu.appendChild(item('button', (theme.textContent || '').trim(), { 'data-act': 'theme' }));
    };
    navBtn.addEventListener('click', buildNavMenu);   /* registered BEFORE wireMenu, so the items exist when it opens and tags them */
    wireMenu(navBtn, navMenu);
    navMenu.addEventListener('click', function (e) {
      var el = e.target.closest('a,button');
      if (!el) return;
      var act = el.getAttribute('data-act');
      closeMenus();
      if (act === 'signout') signOut();
      if (act === 'theme') { var t = document.querySelector('footer .site-theme-toggle'); if (t) t.click(); navBtn.focus(); }
    });
    if (window.matchMedia) { var mq = matchMedia('(max-width:680px)'); var off = function () { if (!mq.matches && openMenu && openMenu.menu === navMenu) closeMenus(); }; try { mq.addEventListener('change', off); } catch (e) { mq.addListener && mq.addListener(off); } }
  }

  /* ---------------- start ---------------- */
  current = 'en';
  renderAccount();
  setLang(initialLang(), false);

  /* ---------------- background music (Lee, 13 Nov 2026) ----------------
     The round speaker button bottom right; its own file so a page can work without it. */
  try {
    var mu = document.createElement('script');
    mu.src = P + '/assets/ow-music.js?v=3'; mu.async = true;
    document.head.appendChild(mu);
  } catch (e) {}
  /* ---------------- inside the installed app (Lee, 23 Dec 2026) ----------------
     The app's "One World Labs" link opens this site INSIDE the app. A store badge there is a loop: the store
     says "Open", and Open brings back the app, still on this site. So in the app the badges go away, one
     "Back to the app" button stays on screen, and coming back after a minute away goes
     straight to the app. In a normal browser nothing changes. */
  try {
    (function () {
      var APP = 'https://app.oneworldlabs.ai/', K = 'ow-in-app', C = window.Capacitor, yes = false;
      try { yes = sessionStorage.getItem(K) === '1'; } catch (e) {}
      if (!yes) {
        var ua = navigator.userAgent || '';
        yes = !!window.androidBridge || !!(C && C.isNativePlatform && C.isNativePlatform()) ||
          (/; wv\)/.test(ua) && !/FBAN|FBAV|Instagram|WhatsApp|TikTok|musical_ly|Line\//i.test(ua) && document.referrer.indexOf(APP) === 0);
      }
      if (!yes) return;
      try { sessionStorage.setItem(K, '1'); } catch (e) {}
      var es = /^es/i.test(document.documentElement.lang || ''), label = es ? 'Volver a la app' : 'Back to the app';
      var arrow = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
      function link(cls) {
        var a = document.createElement('a');
        a.href = APP; a.className = 'ow-back ' + cls; a.innerHTML = arrow + '<span>' + label + '</span>';
        return a;
      }
      function put() {
        var st = document.createElement('style');
        st.textContent = '.ow-back{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 18px 0 12px;border-radius:99px;font:700 14px/1 Inter,system-ui,sans-serif;white-space:nowrap;text-decoration:none!important;color:#fff!important;background:linear-gradient(135deg,#14B8A6,#0B6B62);border:1px solid rgba(255,255,255,.75);box-shadow:0 10px 24px -8px rgba(11,15,26,.45)}' +
          '.ow-back-float{position:fixed;left:max(20px,env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147481000}@media print{.ow-back{display:none}}';
        document.head.appendChild(st);
        document.body.appendChild(link('ow-back-float'));
        [].slice.call(document.querySelectorAll('.cm-dl')).forEach(function (d) { d.style.display = 'none'; });
      }
      if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
      var left = 0;
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) left = Date.now();
        else if (left && Date.now() - left > 60000) location.replace(APP);
      });
    })();
  } catch (e) {}
})();
