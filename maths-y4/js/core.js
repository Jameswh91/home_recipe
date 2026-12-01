/* Core helpers: random utilities, formatting and answer checking.
   Classic script (no modules) so the site works by double-clicking index.html. */
(function (root) {
  'use strict';
  const M = (root.Maths = root.Maths || {});
  const U = (M.util = {});

  U.rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  U.pick = (arr) => arr[U.rnd(0, arr.length - 1)];
  U.chance = (p) => Math.random() < p;
  U.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = U.rnd(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  U.sample = (arr, k) => U.shuffle(arr).slice(0, k);
  U.gcd = (a, b) => (b === 0 ? a : U.gcd(b, a % b));
  U.sum = (arr) => arr.reduce((s, x) => s + x, 0);

  U.names = ['Maya', 'Leo', 'Aisha', 'Tom', 'Priya', 'Sam', 'Zara', 'Ben', 'Ella', 'Omar', 'Chloe', 'Jack', 'Nia', 'Alfie'];

  /* Number to display text: commas from 10,000 (UK schools leave 4-digit numbers alone). */
  U.n = (x) => {
    let s = String(x);
    if (Number.isInteger(x) && Math.abs(x) >= 10000) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s.replace('-', '−');
  };
  /* Pence (integer) to £ text. Whole pounds drop the .00 */
  U.gbp = (p) => '£' + (p % 100 === 0 ? String(p / 100) : (p / 100).toFixed(2));
  U.pence2 = (p) => (p / 100).toFixed(2);
  U.frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
  U.box = '<span class="box"></span>';
  U.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Question constructor. kind: number | money | fraction | time | coords | text */
  M.Q = (prompt, answer, o) => Object.assign({ prompt, answer: String(answer), kind: 'number' }, o || {});

  /* ---------- Answer checking ---------- */
  const NUM_UNITS = /(?:cm²|m²|cm2|m2|km|cm|mm|ml|kg|litres?|hours?|minutes?|mins?|seconds?|secs?|days?|weeks?|months?|years?|°c|°|%|g|m|l|p)$/;

  function parseNumber(s) {
    s = String(s).toLowerCase().replace(/[−–—]/g, '-').replace(/[£,\s]/g, '');
    s = s.replace(NUM_UNITS, '');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return Number(s);
  }
  function parseFraction(s) {
    s = String(s).toLowerCase().replace(/\s/g, '').replace(/[−–—]/g, '-');
    let m = s.match(/^(-?\d+)\/(\d+)$/);
    if (m) return Number(m[2]) === 0 ? null : [Number(m[1]), Number(m[2])];
    m = s.match(/^-?\d+$/);
    if (m) return [Number(s), 1];
    return null;
  }
  /* Returns {min, ap} where min = minutes from midnight (24h) and ap = true if am/pm was given */
  function parseTime(s) {
    s = String(s).toLowerCase().replace(/\s/g, '').replace(/a\.?m\.?/, 'am').replace(/p\.?m\.?/, 'pm');
    const m = s.match(/^(\d{1,2})(?:[:.h](\d{2}))?(am|pm)?$/);
    if (!m) return null;
    let h = Number(m[1]);
    const mi = m[2] === undefined ? 0 : Number(m[2]);
    if (mi > 59 || h > 24) return null;
    if (m[3]) {
      if (h < 1 || h > 12) return null;
      if (m[3] === 'am' && h === 12) h = 0;
      if (m[3] === 'pm' && h < 12) h += 12;
    }
    return { min: h * 60 + mi, ap: !!m[3] };
  }
  function parseCoords(s) {
    const parts = String(s).replace(/[()\s]/g, '').split(',');
    if (parts.length !== 2) return null;
    const a = Number(parts[0]), b = Number(parts[1]);
    if (parts[0] === '' || parts[1] === '' || isNaN(a) || isNaN(b)) return null;
    return [a, b];
  }
  const normText = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '');

  M.check = function (q, raw) {
    const input = String(raw == null ? '' : raw).trim();
    if (!input) return false;
    switch (q.kind) {
      case 'number':
      case 'money': {
        const a = parseNumber(input), b = Number(q.answer);
        return !isNaN(a) && Math.abs(a - b) < 1e-9;
      }
      case 'fraction': {
        const a = parseFraction(input), b = parseFraction(q.answer);
        return !!a && !!b && a[0] * b[1] === b[0] * a[1];
      }
      case 'time': {
        const a = parseTime(input), b = parseTime(q.answer);
        if (!a || !b) return false;
        if (b.ap && !a.ap) return false; // a 12-hour answer needs am/pm
        return a.min === b.min;
      }
      case 'coords': {
        const a = parseCoords(input), b = parseCoords(q.answer);
        return !!a && !!b && a[0] === b[0] && a[1] === b[1];
      }
      default: {
        const cands = [q.answer].concat(q.accept || []).map(normText);
        return cands.indexOf(normText(input)) !== -1;
      }
    }
  };

  /* Pretty (HTML) version of the correct answer for feedback */
  M.answerHTML = function (q) {
    if (q.display) return q.display;
    const a = q.answer;
    const sfx = q.suffix ? (/^(p|°.*|%)$/.test(q.suffix) ? q.suffix : ' ' + q.suffix) : '';
    switch (q.kind) {
      case 'number': return (q.prefix || '') + U.n(Number(a)) + sfx;
      case 'money': return '£' + a;
      case 'fraction': {
        const f = parseFraction(a);
        return f && f[1] !== 1 ? U.frac(f[0], f[1]) : a;
      }
      case 'coords': { const c = parseCoords(a); return `(${c[0]}, ${c[1]})`; }
      default: return a;
    }
  };

  M.topics = M.topics || [];
})(typeof window !== 'undefined' ? window : globalThis);
