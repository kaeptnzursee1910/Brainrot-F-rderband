// Minimaler Supabase-Nachbau im Browser; "Server"-Daten liegen im globalen window.__db (per Kontext geteilt via localStorage "mockdb")
(function () {
  const load = () => JSON.parse(localStorage.getItem('mockdb') || '{"users":{},"saves":{},"leaderboard":{}}');
  const store = db => localStorage.setItem('mockdb', JSON.stringify(db));
  const delay = v => new Promise(r => setTimeout(() => r(v), 20));
  function createClient() {
    let session = JSON.parse(localStorage.getItem('mocksession') || 'null');
    const listeners = [];
    const setSession = s => { session = s; localStorage.setItem('mocksession', JSON.stringify(s)); listeners.forEach(f => f('X', s)); };
    const auth = {
      getSession: () => delay({ data: { session } }),
      onAuthStateChange: f => { listeners.push(f); return { data: { subscription: { unsubscribe() {} } } }; },
      signUp: ({ email, password, options }) => { window.__lastCaptcha = options && options.captchaToken; const db = load(); if (db.users[email]) return delay({ data: {}, error: { message: 'User already registered' } });
        const u = { id: 'u-' + Math.random().toString(36).slice(2), email, user_metadata: options.data }; db.users[email] = { u, password }; store(db); const s = { user: u }; setSession(s); return delay({ data: { session: s, user: u }, error: null }); },
      signInWithPassword: ({ email, password }) => { const db = load(); const r = db.users[email]; if (!r || r.password !== password) return delay({ data: {}, error: { message: 'Invalid login credentials' } });
        const s = { user: r.u }; setSession(s); return delay({ data: { session: s, user: r.u }, error: null }); },
      signOut: () => { setSession(null); return delay({ error: null }); }
    };
    function from(table) {
      const q = { filters: [], order: null, lim: null, head: false, count: null, single: false };
      const api = {
        upsert(row) { const db = load(); if (window.__oldServer && table === 'leaderboard' && 'fav' in row) return delay({ error: { code: 'PGRST204', message: "Could not find the 'fav' column" } }); if (!session || row.user_id !== session.user.id) return delay({ error: { message: 'RLS violation' } }); db[table][row.user_id] = table === 'leaderboard' ? Object.assign({ week_start: window.__week || '', week_earned: 1234 }, row) : row; store(db); return delay({ error: null }); },
        select(_c, opt) { q.cols = _c; if (opt) { q.head = !!opt.head; q.count = opt.count; } return api; },
        eq(k, v) { q.filters.push(r => r[k] === v); return api; },
        gt(k, v) { q.filters.push(r => r[k] > v); return api; },
        order(k, o) { q.order = [k, o.ascending]; return api; },
        limit(n) { q.lim = n; return api; },
        maybeSingle() { q.single = true; return api; },
        then(res, rej) {
          if (window.__oldServer && /week_start/.test(q.cols || '')) return delay({ data: null, error: { code: '42703', message: 'column does not exist' } }).then(res, rej);
          const db = load(); let rows = Object.values(db[table]).filter(r => q.filters.every(f => f(r)));
          if (table === 'saves' && rows.some(r => !session || r.user_id !== session.user.id)) rows = rows.filter(r => session && r.user_id === session.user.id);
          if (q.order) rows.sort((a, b) => (a[q.order[0]] - b[q.order[0]]) * (q.order[1] ? 1 : -1));
          if (q.lim) rows = rows.slice(0, q.lim);
          const out = q.head ? { data: null, count: rows.length, error: null } : q.single ? { data: rows[0] || null, error: null } : { data: rows, error: null };
          return delay(out).then(res, rej);
        }
      };
      return api;
    }
    return { auth, from };
  }
  window.supabase = { createClient };
})();
