/* Mo Chat v37 — self-repair for a half-updated bundle.
   A device can end up with index.html from one release and scripts from another
   (old service worker cache, old APK WebView). The page still paints but every
   handler is missing, which looks like "no button works". This checks that every
   patch layer actually loaded, and if one is missing it offers one tap that
   wipes the caches and reloads clean. */
(function () {
  const EXPECT = [
    { k: 'v33', ok: () => !!(window.MC_LASTERR !== undefined), n: 'حماية الشاشة' },
    { k: 'v34', ok: () => !!window.MC_V34, n: 'متصل/بيكتب' },
    { k: 'v36', ok: () => !!window.MC_FONTS3, n: 'الخطوط' },
    { k: 'v37', ok: () => !!window.MC_REPAIR, n: 'الإصلاح' }
  ];
  const el = (t, p, ...c) => { const e = document.createElement(t); if (p) for (const k in p) { if (k === 'class') e.className = p[k]; else if (k === 'style') e.style.cssText = p[k]; else if (k.slice(0, 2) === 'on') e[k] = p[k]; else e.setAttribute(k, p[k]); } c.flat().forEach(x => { if (x != null && x !== '') e.append(x.nodeType ? x : document.createTextNode(x)); }); return e; };

  async function hardReset() {
    try { document.querySelectorAll('.mc-repair').forEach(x => x.remove()); } catch (e) {}
    try {
      if ('serviceWorker' in navigator) {
        const rs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(rs.map(r => r.unregister().catch(() => {})));
      }
    } catch (e) {}
    try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (e) {}
    try { sessionStorage.removeItem('mc_sw_reloaded'); } catch (e) {}
    try { location.replace(location.pathname + '?fix=' + Date.now()); }
    catch (e) { location.reload(); }
  }
  window.MC_REPAIR = { hardReset };

  let shown = false;
  function check() {
    if (shown) return;
    const missing = EXPECT.filter(x => { try { return !x.ok(); } catch (e) { return true; } });
    if (!missing.length) return;
    shown = true;
    try {
      document.querySelectorAll('.mc-repair').forEach(x => x.remove());
      const bar = el('div', { class: 'mc-repair', style: 'position:fixed;inset-inline:10px;top:8px;z-index:999999;display:flex;gap:10px;align-items:center;background:#3a2340;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:10px 12px;font-size:12.5px;line-height:1.6;box-shadow:0 10px 30px rgba(0,0,0,.35)' },
        el('b', null, '⚠️'),
        el('span', { style: 'flex:1' }, 'التطبيق مش محمّل كامل (' + missing.map(m => m.n).join('، ') + '). دوس إصلاح وهيرجع زي الأول.'),
        el('button', { style: 'background:#fff;color:#3a2340;border:0;border-radius:10px;padding:8px 12px;font-size:12.5px;font-weight:800', onclick: hardReset }, 'إصلاح وتحديث'));
      document.body.append(bar);
    } catch (e) {}
  }
  window.addEventListener('load', () => setTimeout(check, 2500));
  setTimeout(check, 6000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 1200); });
})();
