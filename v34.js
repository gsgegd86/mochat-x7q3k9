/* Mo Chat v34 — presence and typing that actually show up.
   The header line was reading a profile loaded once at startup, so "متصل" almost never
   appeared and typing never repainted. This keeps the peer's last_seen fresh while the
   chat is open, paints the state on every render, and refreshes on focus. */
(function () {
  function peerOf(cid) {
    const m = (S.members[cid] || []).find(x => x.user_id !== S.me.id);
    return m ? S.profiles[m.user_id] : null;
  }
  function paint() {
    try {
      const cid = S.cur && S.cur.cid; if (!cid) return;
      const sub = document.getElementById('sub'); if (!sub) return;
      const c = conv(cid); if (!c) return;
      const typing = Date.now() - (S.typing[cid] || 0) < 3000;
      if (typing) {
        sub.textContent = ((S.typingK || {})[cid] === 'rec') ? '🎤 بيسجل رسالة صوتية...' : 'بيكتب...';
        sub.style.color = 'var(--acc)';
        return;
      }
      sub.style.color = '';
      if (c.is_group) { sub.textContent = (S.members[cid] || []).length + ' أعضاء'; return; }
      const p = peerOf(cid);
      if (!p) { sub.textContent = ''; return; }
      if (p.hide_last_seen) { sub.textContent = ''; return; }
      if (iAmOnline(p)) { sub.textContent = '🟢 متصل الآن'; return; }
      sub.textContent = p.last_seen ? ('آخر ظهور ' + dayLbl(p.last_seen)) : 'مش متصل';
    } catch (e) {}
  }
  async function refresh() {
    try {
      const cid = S.cur && S.cur.cid; if (!cid || document.hidden) return;
      const ids = (S.members[cid] || []).map(x => x.user_id).filter(id => id !== S.me.id);
      if (!ids.length) return;
      const { data } = await sb.from('profiles').select('id,last_seen,hide_last_seen').in('id', ids);
      (data || []).forEach(p => { S.profiles[p.id] = Object.assign(S.profiles[p.id] || {}, p); });
      paint();
    } catch (e) {}
  }
  const _rm = window.renderMsgs;
  if (_rm) window.renderMsgs = function () {
    const r = _rm.apply(this, arguments);
    setTimeout(paint, 0);
    return r;
  };
  setInterval(refresh, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { refresh(); paint(); } });
  window.addEventListener('focus', () => { refresh(); paint(); });
  window.MC_V34 = { paint, refresh };
})();
