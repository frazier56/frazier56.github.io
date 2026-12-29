/* ow-contact.js (29 Dec 2026): one contact form for the whole website. Requests are saved in our own database and Lee gets an alert.
   It replaces the old booking calendar and demo phone number, which no longer answer. No outside service. */
(function () {
  'use strict';
  if (window.owContact) return;
  var URL_ = 'https://auth.oneworldlabs.ai/rest/v1/rpc/site_request_v1', KEY = 'sb_publishable_hO1MOsFr6lk0XDC6gizF8g_WfBZ68Tc';
  var DEAD = 'a[href*="leadconnectorhq.com/widget/booking"],a[href*="2172909970"],a[href*="217-290-9970"]';
  function es() {
    var l = document.documentElement.lang || ''; try { l = localStorage.getItem('owl-lang') || localStorage.getItem('ov_ctry') || l; } catch (e) {}
    return /^(es|co)/i.test(l) || /^\/es(\/|$)/.test(location.pathname);
  }
  function t(en, sp) { return es() ? sp : en; }
  var VOICE = /^\/onevoice(\/|$)/.test(location.pathname);
  function page() { return (location.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, '').replace(/[^a-zA-Z0-9]+/g, '-') || 'home').slice(0, 40); }

  function send(b) {
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    return fetch(URL_, { method: 'POST', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ p: {
      name: b.name || '', email: b.email || '', phone: b.phone || '', company: b.company || '', features: b.features || [], notes: b.notes || '', source: b.source || page(), website_url_2: b.website_url_2 || '' } }) })
      .then(function (r) { return r.json().then(function (j) { return r.ok ? j : { ok: false, reason: 'server' }; }); })
      .then(function (j) { clearTimeout(tm); if (j && j.ok) return j; throw new Error(say(j && j.reason)); }, function () { clearTimeout(tm); throw new Error(say('net')); });
  }
  function say(r) {
    if (r === 'name') return t('Please add your name.', 'Escribe tu nombre.');
    if (r === 'email') return t('That email does not look right. Check it, please.', 'Ese correo no parece correcto. Revísalo, por favor.');
    if (r === 'busy') return t('Too many requests right now. Try again in an hour.', 'Hay muchas solicitudes ahora. Intenta de nuevo en una hora.');
    return t('It did not go through. Check your connection and try again.', 'No se pudo enviar. Revisa tu conexión e intenta de nuevo.');
  }
  // same shape as the old server's answer, so the pages that already have their own form keep working
  window.owSiteFetch = function (src, o) {
    var b = {}; try { b = JSON.parse(o && o.body || '{}'); } catch (e) {}
    b.source = src;
    return send(b).then(function () { return { ok: true, json: function () { return Promise.resolve({ ok: true }); } }; }, function (e) { return { ok: false, json: function () { return Promise.resolve({ error: e.message }); } }; });
  };

  var box, last;
  var CSS = '.owc-s{position:fixed;inset:0;z-index:2147483000;background:rgba(9,13,24,.55);display:none;align-items:flex-end;justify-content:center;font-family:Inter,-apple-system,"Segoe UI",Arial,sans-serif}.owc-s.on{display:flex}'
    + '.owc{box-sizing:border-box;width:100%;max-width:460px;max-height:92vh;overflow:auto;background:#fff;color:#111827;border-radius:22px 22px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -10px 50px rgba(0,0,0,.3);text-align:left}@media(min-width:560px){.owc-s{align-items:center}.owc{border-radius:22px}}'
    + '.owc *{box-sizing:border-box;font-family:inherit}.owc-h{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}.owc h2{font-size:22px;line-height:1.2;font-weight:800;margin:4px 0 0;color:#111827;letter-spacing:-.02em}.owc p{font-size:15px;line-height:1.5;color:#4b5563;margin:8px 0 0}'
    + '.owc-x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:#f3f4f6;color:#111827;font-size:22px;line-height:1;cursor:pointer}.owc label{display:block;font-size:14px;font-weight:700;color:#111827;margin:14px 0 6px}.owc label i{font-weight:500;font-style:normal;color:#6b7280}'
    + '.owc input,.owc textarea{width:100%;font-size:16px;line-height:1.35;padding:12px 14px;border:1.5px solid #9ca3af;border-radius:12px;background:#fff;color:#111827;outline:0;margin:0}.owc input:focus,.owc textarea:focus{border-color:#0f766e;box-shadow:0 0 0 3px rgba(15,118,110,.18)}'
    + '.owc-e{font-size:14px;font-weight:600;color:#b91c1c;margin-top:10px;min-height:0}.owc-b{width:100%;min-height:50px;margin-top:16px;border:0;border-radius:14px;background:linear-gradient(180deg,#0f8a80,#0f766e);color:#fff;font-size:17px;font-weight:800;cursor:pointer}.owc-b[disabled]{opacity:.6}.owc-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}'
    + '.ow-voice-note{background:#fff7ed;color:#7c2d12;border-bottom:1px solid #fdba74;font:600 15px/1.45 Inter,-apple-system,"Segoe UI",Arial,sans-serif;padding:10px 16px;text-align:center}.ow-voice-note button{font:inherit;font-weight:800;color:#7c2d12;background:none;border:0;text-decoration:underline;cursor:pointer;padding:6px}';
  function make() {
    if (box) return; var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    box = document.createElement('div'); box.className = 'owc-s'; document.body.appendChild(box);
    box.addEventListener('mousedown', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
  }
  function close() { box.classList.remove('on'); if (last && last.focus) try { last.focus(); } catch (e) {} }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function head(a) { return '<div class="owc-h"><h2 id="owc-t">' + a + '</h2><button type="button" class="owc-x" aria-label="' + t('Close', 'Cerrar') + '">×</button></div>'; }
  function show(h) { make(); last = document.activeElement; box.innerHTML = '<div class="owc" role="dialog" aria-modal="true" aria-labelledby="owc-t">' + h + '</div>'; box.classList.add('on'); box.querySelector('.owc-x').onclick = close; }
  function done() {
    show(head(t('We got it.', 'Ya la recibimos.')) + '<p>' + t('Your request is saved. We will write to you by email.', 'Tu solicitud quedó guardada. Te escribiremos por correo.') + '</p><button type="button" class="owc-b">' + t('Done', 'Listo') + '</button>');
    box.querySelector('.owc-b').onclick = close; box.querySelector('.owc-b').focus();
  }
  function open(o) {
    o = o || {};
    show(head(esc(o.title || (VOICE ? t('Tell me when OneVoice opens', 'Avísenme cuando abra OneVoice') : t('Write to us', 'Escríbenos'))))
      + '<p>' + esc(o.text || (VOICE ? t('OneVoice is not taking new sign-ups right now. Leave your details and we will write to you when it opens.', 'Por ahora OneVoice no recibe registros nuevos. Déjanos tus datos y te escribimos cuando abra.') : t('Tell us what you need and we will write back by email.', 'Cuéntanos qué necesitas y te respondemos por correo.'))) + '</p>'
      + '<form novalidate><label for="owc-n">' + t('Name', 'Nombre') + '</label><input id="owc-n" autocomplete="name" maxlength="120" value="' + esc(o.name) + '">'
      + '<label for="owc-m">' + t('Email', 'Correo') + '</label><input id="owc-m" type="email" inputmode="email" autocomplete="email" maxlength="160" value="' + esc(o.email) + '">'
      + '<label for="owc-p">' + t('Phone', 'Teléfono') + ' <i>' + t('(optional)', '(opcional)') + '</i></label><input id="owc-p" type="tel" autocomplete="tel" maxlength="40" value="' + esc(o.phone) + '">'
      + '<label for="owc-w">' + t('What do you need?', '¿Qué necesitas?') + ' <i>' + t('(optional)', '(opcional)') + '</i></label><textarea id="owc-w" rows="3" maxlength="2000"></textarea>'
      + '<input class="owc-hp" id="owc-u" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="owc-e" role="alert"></div><button type="submit" class="owc-b">' + t('Send', 'Enviar') + '</button></form>');
    var q = function (i) { return box.querySelector(i); }, busy = false;
    q('form').onsubmit = function (e) {
      e.preventDefault(); if (busy) return; var n = q('#owc-n').value.trim(), m = q('#owc-m').value.trim();
      q('.owc-e').textContent = !n ? say('name') : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m) ? say('email') : ''; if (q('.owc-e').textContent) { (n ? q('#owc-m') : q('#owc-n')).focus(); return; }
      busy = true; q('.owc-b').disabled = true; q('.owc-b').textContent = t('Sending…', 'Enviando…');
      send({ name: n, email: m, phone: q('#owc-p').value.trim(), notes: q('#owc-w').value.trim(), features: o.features || [VOICE ? 'OneVoice' : 'Contact'], website_url_2: q('#owc-u').value })
        .then(done, function (er) { busy = false; q('.owc-b').disabled = false; q('.owc-b').textContent = t('Send', 'Enviar'); q('.owc-e').textContent = er.message; });
    };
    setTimeout(function () { var f = q('#owc-n'); if (f && !f.value) f.focus(); }, 60);
  }
  window.owContact = { open: open, done: done, send: send };

  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest(DEAD); if (!a) return; e.preventDefault(); e.stopPropagation(); open(); }, true);
  // the dead demo number must not stay readable on the page, whatever language the page switches to
  var NUM = /\(?217\)?[\s.\u2011-]*290[\s.\u2011-]*9970/g;
  function clean(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, L = []; while ((n = w.nextNode())) if (n.nodeValue.indexOf('9970') >= 0 && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) L.push(n);
    L.forEach(function (n) { var v = n.nodeValue.replace(NUM, t('Write to us', 'Escríbenos')); if (v !== n.nodeValue) n.nodeValue = v; });
  }
  function start() {
    if (VOICE) {
      make(); var d = document.createElement('div'); d.className = 'ow-voice-note'; d.setAttribute('role', 'note'); document.body.insertBefore(d, document.body.firstChild);
      var put = function () { d.innerHTML = t('OneVoice is not taking new sign-ups right now.', 'Por ahora OneVoice no recibe registros nuevos.') + ' <button type="button">' + t('Tell me when it opens', 'Avísenme cuando abra') + '</button>'; d.querySelector('button').onclick = function () { open(); }; }; put();
      var k = es(); new MutationObserver(function () { if (es() !== k) { k = es(); put(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
    clean(document.body); var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { clean(document.body); }, 80); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
