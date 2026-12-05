/* Mo Chat v33 — chat screen can never come up blank.
   1) if the message list has nothing to show, fetch that conversation on the spot
   2) any render failure shows a readable card with a retry button instead of an empty page
   3) every uncaught error shows a small bar the user can read and report
   4) keyboard / viewport changes keep the last message in view
   5) browsers without dvh support still get a full-height app */
(function () {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const el = (t, p, ...c) => { const e = document.createElement(t); if (p) for (const k in p) { if (k === 'class') e.className = p[k]; else if (k === 'style') e.style.cssText = p[k]; else if (k.slice(0, 2) === 'on') e[k] = p[k]; else e.setAttribute(k, p[k]); } c.flat().forEach(x => { if (x != null && x !== '') e.append(x.nodeType ? x : document.createTextNode(x)); }); return e; };

  /* ---- 5. height fallback for older browsers ---- */
  try {
    document.head.append(el('style', null,
      '@supports not (height:100dvh){#app{height:100vh}}' +
      '#msgs{min-height:80px}' +
      '.mc-v33bar{position:fixed;inset-inline:10px;top:8px;z-index:99999;display:flex;gap:8px;align-items:center;' +
      'background:#3a2340;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:10px 12px;' +
      'font-size:12.5px;line-height:1.6;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
      '.mc-v33bar b{font-weight:800}.mc-v33bar span{flex:1;word-break:break-word;direction:ltr;text-align:left;font-family:monospace;font-size:11.5px}' +
      '.mc-v33bar button{background:rgba(255,255,255,.18);border:0;color:#fff;border-radius:10px;padding:6px 10px;font-size:12px;font-weight:700}'));
  } catch (e) {}

  /* ---- 3. visible error bar ---- */
  window.MC_LASTERR = window.MC_LASTERR || [];
  let lastBar = 0;
  function showBar(msg, extra) {
    try {
      window.MC_LASTERR.push({ at: new Date().toISOString(), msg: String(msg).slice(0, 300) });
      if (window.MC_LASTERR.length > 20) window.MC_LASTERR.shift();
      if (Date.now() - lastBar < 4000) return;
      lastBar = Date.now();
      document.querySelectorAll('.mc-v33bar').forEach(x => x.remove());
      const bar = el('div', { class: 'mc-v33bar' },
        el('b', null, '⚠️ مشكلة'),
        el('span', null, String(msg).slice(0, 160)),
        extra ? el('button', { onclick: extra }, 'إعادة المحاولة') : null,
        el('button', { onclick: () => bar.remove() }, '✕'));
      document.body.append(bar);
      setTimeout(() => { try { bar.remove(); } catch (e) {} }, 15000);
    } catch (e) {}
  }
  window.addEventListener('error', e => { if (e && e.message) showBar(e.message); });
  window.addEventListener('unhandledrejection', e => { const r = e && e.reason; showBar((r && (r.message || r)) || 'خطأ غير معروف'); });

  /* ---- 1 + 2. never-blank message list ---- */
  const busy = {};
  async function pull(cid) {
    if (busy[cid] || Date.now() - (busy[cid + ':t'] || 0) < 8000) return;
    busy[cid] = 1; busy[cid + ':t'] = Date.now();
    const box = document.getElementById('msgs');
    try {
      const { data, error } = await sb.from('messages').select('*').eq('conversation_id', cid)
        .order('created_at', { ascending: false }).limit(120);
      if (error) throw error;
      S.msgs[cid] = (data || []).reverse();
      try {
        const ids = (data || []).map(m => m.id);
        if (ids.length) {
          const { data: r } = await sb.from('reactions').select('*').in('message_id', ids);
          S.reacts = S.reacts || {};
          (r || []).forEach(x => { (S.reacts[x.message_id] ??= []).push(x); });
        }
      } catch (e) {}
      if (window.renderMsgs) window.renderMsgs();
    } catch (e) {
      if (box) box.replaceChildren(errCard(e, cid));
      showBar(e.message || 'تحميل الرسائل فشل', () => { busy[cid] = 0; pull(cid); });
    } finally { busy[cid] = 0; }
  }
  function errCard(e, cid) {
    return el('div', { class: 'card glass', style: 'margin:16px;text-align:center' },
      el('div', { style: 'font-size:26px' }, '⚠️'),
      el('div', { style: 'font-weight:800;margin:6px 0' }, 'المحادثة مش ظاهرة'),
      el('div', { class: 'note', style: 'direction:ltr;text-align:left;font-family:monospace;font-size:11px' }, String((e && e.message) || e || 'خطأ غير معروف').slice(0, 200)),
      el('button', { class: 'btn', style: 'margin-top:10px', onclick: () => { busy[cid] = 0; pull(cid); } }, 'إعادة المحاولة'));
  }

  const _rm = window.renderMsgs;
  if (_rm) window.renderMsgs = function () {
    const cid = S.cur && S.cur.cid;
    try {
      const r = _rm.apply(this, arguments);
      const box = document.getElementById('msgs');
      if (box && cid) {
        const n = (S.msgs[cid] || []).length;
        if (!n) {
          if (!box.querySelector('.mc-v33wait')) {
            box.append(el('div', { class: 'mc-v33wait note', style: 'text-align:center;margin:20px' }, 'بنجيب الرسائل…'));
          }
          pull(cid);
        }
      }
      return r;
    } catch (e) {
      const box = document.getElementById('msgs');
      if (box) box.replaceChildren(errCard(e, cid));
      showBar(e.message || 'رسم المحادثة فشل', () => { if (cid) { busy[cid] = 0; pull(cid); } });
    }
  };

  /* the composer failing must not stop the messages from drawing */
  const _bc = window.buildComposer;
  if (_bc) window.buildComposer = function () {
    try { return _bc.apply(this, arguments); }
    catch (e) { showBar('صندوق الكتابة: ' + (e.message || e)); }
  };

  /* ---- 4. keyboard opens/closes: keep the last message in view ---- */
  function stick() {
    try {
      if (!S.cur || !S.cur.cid) return;
      const box = document.getElementById('msgs');
      if (box) box.scrollTop = box.scrollHeight;
    } catch (e) {}
  }
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => setTimeout(stick, 120));
  window.addEventListener('orientationchange', () => setTimeout(stick, 300));

  window.MC_V33 = { pull, showBar };
})();
