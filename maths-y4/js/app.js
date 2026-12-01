/* App: screens, practice sessions, adaptive levels and progress tracking (saved in this browser only). */
(function () {
  'use strict';
  const M = window.Maths, U = M.util;
  const $app = document.getElementById('app');
  const KEY = 'y4maths.v1';
  const SESSION_LEN = 10;

  /* ---------- skill lookup ---------- */
  const SK = {};
  M.topics.forEach((t) => t.skills.forEach((s) => { SK[s.id] = { skill: s, topic: t }; }));
  const ALL = Object.keys(SK);

  /* ---------- storage ---------- */
  let store = load();
  function blank() { return { name: null, skills: {}, sessions: [] }; }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') return Object.assign(blank(), s);
    } catch (e) { /* private mode or corrupt: start fresh */ }
    return blank();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  const rec = (id) => store.skills[id] || (store.skills[id] = { lvl: 1, n: 0, c: 0, streak: 0, recent: [] });
  const recentAcc = (r) => (r.recent.length ? r.recent.reduce((a, b) => a + b, 0) / r.recent.length : null);

  /* Stars per skill (0-3) shown on topic cards */
  function stars(id) {
    const r = store.skills[id];
    if (!r || !r.n) return 0;
    if (r.lvl >= 3 && r.recent.length >= 6 && recentAcc(r) >= 0.8) return 3;
    return Math.min(2, r.lvl);
  }

  /* ---------- state ---------- */
  let screen = { name: 'home' };
  let S = null; // current practice session
  const hasWeakData = () => weakPool().length > 0;

  /* Skills needing practice: tried at least twice and recent accuracy under 75% */
  function weakPool() {
    return ALL.filter((id) => {
      const r = store.skills[id];
      return r && r.n >= 2 && recentAcc(r) < 0.75;
    }).sort((a, b) => recentAcc(store.skills[a]) - recentAcc(store.skills[b]));
  }

  /* ---------- rendering helpers ---------- */
  const esc = U.esc;
  function set(html) { $app.innerHTML = html; window.scrollTo(0, 0); }
  function on(sel, ev, fn) { const el = $app.querySelector(sel); if (el) el.addEventListener(ev, fn); }
  function onAll(sel, ev, fn) { $app.querySelectorAll(sel).forEach((el) => el.addEventListener(ev, () => fn(el))); }
  const pips = (lvl, color) => `<span class="pips" style="--c:${color}" aria-label="Level ${lvl} of 3">${[1, 2, 3].map((i) => `<i class="pip${i <= lvl ? ' on' : ''}"></i>`).join('')}</span>`;
  const pillFor = (acc, n) => (n ? `<span class="pill ${acc >= 0.8 ? 'g' : acc >= 0.6 ? 'a' : 'r'}">${Math.round(acc * 100)}%</span>` : '<span class="pill n">–</span>');

  /* ---------- HOME ---------- */
  function home() {
    screen = { name: 'home' };
    const nm = store.name;
    const askName = nm === null;
    const cards = M.topics.map((t) => {
      const total = t.skills.length * 3;
      const got = t.skills.reduce((a, s) => a + stars(s.id), 0);
      const tried = t.skills.filter((s) => (store.skills[s.id] || {}).n).length;
      return `<button class="card" data-topic="${t.id}" style="--c:${t.color}">
        <span class="ic">${t.icon}</span><h3>${t.title}</h3><p>${t.blurb}</p>
        <div class="meter" role="img" aria-label="${got} of ${total} stars"><i style="width:${Math.round((got / total) * 100)}%"></i></div>
        <small>${tried} of ${t.skills.length} skills started · ⭐ ${got}/${total}</small></button>`;
    }).join('');
    set(`
      ${askName ? `<form class="name-form" id="nameForm"><label for="nm"><b>Who's practising today?</b></label>
        <input id="nm" maxlength="30" placeholder="Type a first name (optional)" autocomplete="off"><button class="btn" type="submit">Let's go!</button>
        <button class="link" type="button" id="skipName">Skip</button></form>` : ''}
      <div class="hero"><h1>Year 4 Maths ${nm ? '— hi ' + esc(nm) + '!' : ''}</h1>
        <p>Pick a topic below, or try a mixed round. Ten questions at a time – type your answers and press Enter.</p></div>
      <div class="quick">
        <button class="btn big" id="mixed">🎲 Mixed practice</button>
        <button class="btn big alt" id="weak">🎯 Weak spots</button>
        <button class="btn big ghost" id="parent">👪 Parent view</button>
      </div>
      <p class="note">${hasWeakData() ? 'Weak spots picks the topics that need the most practice, based on recent answers.' : 'Do a few topics first – then <b>Weak spots</b> will find the areas that need extra practice.'}</p>
      <div class="grid">${cards}</div>`);
    on('#nameForm', 'submit', (e) => { e.preventDefault(); store.name = $app.querySelector('#nm').value.trim(); save(); home(); });
    on('#skipName', 'click', () => { store.name = ''; save(); home(); });
    on('#mixed', 'click', () => start('Mixed practice', ALL));
    on('#weak', 'click', () => {
      const pool = weakPool();
      if (!pool.length) { alert('No weak spots yet! Do some practice in a few topics first and this will find the tricky ones.'); return; }
      start('Weak spots', pool);
    });
    on('#parent', 'click', parentView);
    onAll('.card', 'click', (el) => topicView(el.dataset.topic));
  }

  /* ---------- TOPIC ---------- */
  function topicView(id) {
    const t = M.topics.find((x) => x.id === id);
    screen = { name: 'topic', id };
    set(`
      <div class="top"><button class="btn ghost" id="back">← All topics</button></div>
      <div class="hero" style="background:${t.color}"><h1>${t.icon} ${t.title}</h1><p>${t.blurb}</p></div>
      <div class="quick"><button class="btn big" id="go">▶ Start 10 questions</button></div>
      <div class="panel"><h3>Or practise one skill</h3>
        ${t.skills.map((s) => {
          const r = store.skills[s.id], lvl = r ? r.lvl : 1, acc = r ? recentAcc(r) : null;
          return `<div class="skill"><span class="nm">${esc(s.name)}</span>${pips(lvl, t.color)}
            <span>${pillFor(acc, r && r.n)}</span><button class="btn ghost" data-skill="${s.id}">Practise</button></div>`;
        }).join('')}</div>`);
    on('#back', 'click', home);
    on('#go', 'click', () => start(t.title, t.skills.map((s) => s.id)));
    onAll('[data-skill]', 'click', (el) => start(SK[el.dataset.skill].skill.name, [el.dataset.skill]));
  }

  /* ---------- PRACTICE ---------- */
  function start(label, pool) {
    S = { label, pool, i: 0, total: SESSION_LEN, results: [], streak: 0, best: 0, used: {}, seen: new Set(), changes: [], q: null, answered: false };
    nextQuestion();
  }

  function pickSkill() {
    const last = S.results.length ? S.results[S.results.length - 1].skill : null;
    let cands = S.pool;
    if (cands.length > 1) cands = cands.filter((id) => id !== last);
    const weights = cands.map((id) => {
      const r = store.skills[id], acc = r && r.recent.length ? recentAcc(r) : 0.6;
      return (1 + 2 * (1 - acc)) / (1 + 0.8 * (S.used[id] || 0));
    });
    let x = Math.random() * U.sum(weights);
    for (let i = 0; i < cands.length; i++) { x -= weights[i]; if (x <= 0) return cands[i]; }
    return cands[cands.length - 1];
  }

  function nextQuestion() {
    if (S.i >= S.total) return results();
    let q, id, tries = 0;
    do {
      id = pickSkill();
      q = SK[id].skill.gen(rec(id).lvl);
      tries++;
    } while (S.seen.has(q.prompt + (q.visual || '')) && tries < 15);
    S.seen.add(q.prompt + (q.visual || ''));
    q.skill = id;
    S.used[id] = (S.used[id] || 0) + 1;
    S.q = q; S.answered = false;
    drawQuestion();
  }

  function inputMode(q) {
    if (q.kind === 'number' && !q.neg) return 'decimal';
    if (q.kind === 'money') return 'decimal';
    return 'text';
  }

  function drawQuestion() {
    const q = S.q, t = SK[q.skill].topic;
    const pct = Math.round((S.i / S.total) * 100);
    const hint = q.hint || (q.kind === 'fraction' ? 'Type a fraction like 3/8' : q.kind === 'time' ? 'Type the time like 4:35' : q.kind === 'coords' ? 'Type like 3,4' : '');
    const wide = ['text', 'fraction', 'time', 'coords'].includes(q.kind);
    set(`
      <div class="playbar">
        <button class="btn ghost" id="quit" aria-label="Stop practising">✕</button>
        <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${S.total}" aria-valuenow="${S.i}"><i style="width:${pct}%"></i></div>
        <div class="streak">${S.streak >= 2 ? '🔥 ' + S.streak : '&nbsp;'}</div>
      </div>
      <div class="qcard">
        <div class="qmeta">Question ${S.i + 1} of ${S.total} · ${esc(t.title)}</div>
        <div class="prompt">${q.prompt}</div>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
        <form id="ans" autocomplete="off">
          <div class="inrow">
            ${q.prefix ? `<span class="affix">${q.prefix}</span>` : ''}
            <input id="a" class="${wide ? 'wide' : ''}" type="text" inputmode="${inputMode(q)}" enterkeyhint="done"
              autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer">
            ${q.suffix ? `<span class="affix">${q.suffix}</span>` : ''}
          </div>
          ${hint ? `<div class="hint">${esc(hint)}</div>` : ''}
          <div class="actions"><button class="btn big" id="check" type="submit">Check</button></div>
        </form>
        <div id="fb" role="status"></div>
      </div>`);
    on('#quit', 'click', () => { if (confirm('Stop this practice? Your answers so far are saved.')) { S = null; home(); } });
    on('#ans', 'submit', (e) => { e.preventDefault(); S.answered ? advance() : submitAnswer(); });
    const input = $app.querySelector('#a');
    if (input) input.focus();
  }

  const PRAISE = ['Brilliant!', 'Spot on!', 'Great work!', 'Nice one!', 'Correct!', 'Yes!', 'Superb!'];
  const TRY = ['Not quite.', 'Nearly!', 'Good try.', 'Have another look.'];

  function submitAnswer() {
    const input = $app.querySelector('#a');
    const val = input.value.trim();
    if (!val) { input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 350); input.focus(); return; }
    const q = S.q, ok = M.check(q, val);
    S.answered = true;
    S.results.push({ skill: q.skill, ok, given: val, prompt: q.prompt, answer: M.answerHTML(q) });
    S.streak = ok ? S.streak + 1 : 0;
    S.best = Math.max(S.best, S.streak);
    record(q.skill, ok);
    S.i++;
    input.disabled = true;
    const last = S.i >= S.total;
    const fb = $app.querySelector('#fb');
    fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}">
      <strong class="t">${ok ? U.pick(PRAISE) + (S.streak >= 3 ? ' 🔥 ' + S.streak + ' in a row!' : ' ✅') : U.pick(TRY)}</strong>
      ${ok ? '' : `<div>The answer is <b>${M.answerHTML(q)}</b>.</div>`}
      <div class="why">${q.explain || ''}</div></div>
      <div class="actions"><button class="btn big" id="next" type="button">${last ? 'See my results' : 'Next →'}</button></div>`;
    const chk = $app.querySelector('#check'); if (chk) chk.classList.add('hide');
    const next = $app.querySelector('#next');
    next.addEventListener('click', advance);
    setTimeout(() => next.focus(), 30);
    // update progress bar + streak display
    const bar = $app.querySelector('.progress > i'); if (bar) bar.style.width = Math.round((S.i / S.total) * 100) + '%';
    const st = $app.querySelector('.streak'); if (st) st.innerHTML = S.streak >= 2 ? '🔥 ' + S.streak : '&nbsp;';
  }

  function advance() { if (S && S.answered) nextQuestion(); }

  /* Update stored progress and adapt the level for this skill */
  function record(id, ok) {
    const r = rec(id);
    r.n++; if (ok) r.c++;
    r.recent.push(ok ? 1 : 0); if (r.recent.length > 10) r.recent.shift();
    r.streak = ok ? r.streak + 1 : 0;
    if (ok && r.streak >= 4 && r.lvl < 3) {
      r.lvl++; r.streak = 0;
      S.changes.push({ id, dir: 'up', lvl: r.lvl });
    } else if (!ok && r.lvl > 1 && r.recent.slice(-3).filter((x) => !x).length >= 2) {
      r.lvl--; r.streak = 0;
      S.changes.push({ id, dir: 'down', lvl: r.lvl });
    }
    save();
  }

  /* ---------- RESULTS ---------- */
  function results() {
    const score = S.results.filter((r) => r.ok).length;
    store.sessions.push({ ts: Date.now(), label: S.label, score, total: S.total });
    if (store.sessions.length > 60) store.sessions.shift();
    save();
    const msg = score === S.total ? 'Perfect score! 🏆' : score >= 8 ? 'Fantastic work! 🌟' : score >= 6 ? 'Really good effort! 👏' : score >= 4 ? 'Good try – practice makes progress! 💪' : 'Every go makes you better. Try again! 🌱';
    const wrong = S.results.filter((r) => !r.ok);
    const ups = S.changes.filter((c) => c.dir === 'up');
    const bySkill = {};
    S.results.forEach((r) => { (bySkill[r.skill] = bySkill[r.skill] || { ok: 0, n: 0 }); bySkill[r.skill].n++; if (r.ok) bySkill[r.skill].ok++; });
    const pool = S.pool, label = S.label;
    screen = { name: 'results' };
    set(`
      <div class="panel" style="text-align:center">
        <div class="qmeta">${esc(label)}</div>
        <div class="score">${score} / ${S.total}</div>
        <h2>${msg}</h2>
        <p>Best streak: <b>${S.best}</b> in a row</p>
        ${ups.map((c) => `<span class="chip">⬆ Level ${c.lvl}: ${esc(SK[c.id].skill.name)}</span>`).join('')}
        <div class="quick" style="justify-content:center;margin-top:12px">
          <button class="btn big" id="again">Practise again</button>
          <button class="btn big ghost" id="home">All topics</button></div>
      </div>
      ${wrong.length ? `<div class="panel"><h3>Have another look at these</h3><ul class="review">${wrong.map((r) =>
        `<li><span class="mark n">✗</span><div>${r.prompt}<br><small>You typed: ${esc(r.given)} · Answer: <b>${r.answer}</b></small></div></li>`).join('')}</ul></div>` : ''}
      <div class="panel"><h3>How each skill went</h3><ul class="review">${Object.keys(bySkill).map((id) =>
        `<li><span class="mark ${bySkill[id].ok === bySkill[id].n ? 'y' : bySkill[id].ok ? 'a' : 'n'}">${bySkill[id].ok === bySkill[id].n ? '✓' : bySkill[id].ok ? '~' : '✗'}</span><div>${esc(SK[id].skill.name)} <small>· ${bySkill[id].ok}/${bySkill[id].n}</small></div></li>`).join('')}</ul></div>`);
    S = null;
    on('#again', 'click', () => start(label, pool));
    on('#home', 'click', home);
  }

  /* ---------- PARENT VIEW ---------- */
  function parentView() {
    screen = { name: 'parent' };
    const rows = M.topics.map((t) => {
      const head = `<tr class="tp"><td colspan="4">${t.icon} ${t.title}</td></tr>`;
      const body = t.skills.map((s) => {
        const r = store.skills[s.id];
        return `<tr><td>${esc(s.name)}</td><td><select class="lvlsel" data-lvl="${s.id}" aria-label="Level for ${esc(s.name)}">${[1, 2, 3].map((l) => `<option value="${l}"${(r ? r.lvl : 1) === l ? ' selected' : ''}>Level ${l}</option>`).join('')}</select></td><td>${r && r.n ? pillFor(recentAcc(r), r.n) : pillFor(0, 0)}</td><td>${r && r.n ? Math.round((r.c / r.n) * 100) + '% of ' + r.n : '–'}</td></tr>`;
      }).join('');
      return head + body;
    }).join('');
    const weak = weakPool();
    const sessions = store.sessions.slice(-10).reverse();
    set(`
      <div class="top"><button class="btn ghost" id="back">← Back</button></div>
      <div class="hero"><h1>👪 Parent view</h1><p>Progress is saved in this browser on this device only.</p></div>
      <div class="panel"><h3>Needs most practice</h3>
        ${weak.length ? `<p>${weak.slice(0, 6).map((id) => `<span class="chip">${esc(SK[id].skill.name)} · ${Math.round(recentAcc(store.skills[id]) * 100)}%</span>`).join('')}</p>
          <button class="btn alt" id="weak">🎯 Practise weak spots</button>`
          : '<p>Nothing flagged yet. A skill shows here once it has been tried 2+ times with recent accuracy under 75%.</p>'}
      </div>
      <div class="panel"><h3>Recent sessions</h3>
        ${sessions.length ? `<div class="tablewrap"><table class="stats"><thead><tr><th>When</th><th>What</th><th>Score</th></tr></thead><tbody>${sessions.map((x) =>
          `<tr><td>${new Date(x.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(x.label)}</td><td>${x.score}/${x.total}</td></tr>`).join('')}</tbody></table></div>` : '<p>No sessions yet.</p>'}
      </div>
      <div class="panel"><h3>All skills</h3>
        <p><small>Levels adjust automatically (up after 4 right in a row, down after 2 wrong in the last 3), or set a starting level yourself. "Recent" is the last 10 answers.</small></p>
        <div class="tablewrap"><table class="stats"><thead><tr><th>Skill</th><th>Level</th><th>Recent</th><th>Overall</th></tr></thead><tbody>${rows}</tbody></table></div>
      </div>
      <div class="panel"><h3>Settings</h3>
        <div class="name-form" style="box-shadow:none;padding:0;margin:0 0 12px"><label for="nm"><b>Name:</b></label>
          <input id="nm" maxlength="30" value="${esc(store.name || '')}"><button class="btn ghost" id="saveName">Save name</button></div>
        <button class="btn ghost" id="reset">Reset all progress…</button></div>`);
    on('#back', 'click', home);
    onAll('.lvlsel', 'change', (el) => { const r = rec(el.dataset.lvl); r.lvl = Number(el.value); r.streak = 0; save(); });
    on('#weak', 'click', () => start('Weak spots', weakPool()));
    on('#saveName', 'click', () => { store.name = $app.querySelector('#nm').value.trim(); save(); parentView(); });
    on('#reset', 'click', () => { if (confirm('Delete ALL saved progress on this device? This cannot be undone.')) { store = blank(); save(); home(); } });
  }

  /* Enter always moves on once an answer has been checked (unless the Next button itself has focus, which handles Enter natively) */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && S && S.answered && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); advance(); }
  });

  window.MathsApp = { get session() { return S; }, get store() { return store; }, start, home };
  home();
})();
