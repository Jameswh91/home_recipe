/* Question generators, part 1: place value, add/subtract, multiply/divide, fractions, decimals.
   Each skill: { id, name, gen(level) } where level is 1 (easier) to 3 (harder). */
(function (root) {
  'use strict';
  const M = root.Maths, U = M.util, V = M.visuals, Q = M.Q;
  const n = U.n, rnd = U.rnd, pick = U.pick, frac = U.frac, box = U.box;
  const topic = (id, title, icon, color, blurb, skills) => M.topics.push({ id, title, icon, color, blurb, skills });

  const placeNames = ['ones', 'tens', 'hundreds', 'thousands'];
  const countBy = (len, fn) => { const s = new Set(); let g = 0; while (s.size < len && g++ < 200) s.add(fn()); return [...s]; };
  const rt = (x, p) => (x % p >= p / 2 ? x - (x % p) + p : x - (x % p)); // round half up
  const mm2 = (m) => String(m).padStart(2, '0');

  /* =====================  PLACE VALUE  ===================== */
  function pvDigit(L) {
    const len = L === 1 ? 3 : 4;
    const pool = U.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const ds = pool.slice(0, len);
    if (ds[0] === 0) ds[0] = pool.slice(len).filter((d) => d !== 0)[0];
    const num = Number(ds.join(''));
    const i = pick(ds.map((d, k) => k).filter((k) => ds[k] !== 0));
    const place = len - 1 - i, val = ds[i] * Math.pow(10, place);
    if (L === 3 && U.chance(0.5))
      return Q(`Which digit is in the <b>${placeNames[place]}</b> place of <b>${n(num)}</b>?`, ds[i], {
        explain: `In ${n(num)}, the digit in the ${placeNames[place]} column is <b>${ds[i]}</b>.`,
      });
    return Q(`What is the value of the digit <b>${ds[i]}</b> in <b>${n(num)}</b>?`, val, {
      explain: `The ${ds[i]} is in the ${placeNames[place]} column, so it is worth <b>${n(val)}</b>.`,
    });
  }

  function pvPartition(L) {
    const places = L === 1 ? [100, 10, 1] : [1000, 100, 10, 1];
    const ds = places.map(() => rnd(1, 9));
    if (L >= 2) ds[rnd(1, 3)] = 0;
    let parts = places.map((p, i) => ds[i] * p).filter((v) => v > 0);
    const total = U.sum(parts);
    if (L === 3) {
      const k = rnd(0, parts.length - 1);
      const shown = parts.map((p, i) => (i === k ? box : n(p)));
      return Q(`${shown.join(' + ')} = <b>${n(total)}</b><br>What is the missing number?`, parts[k], {
        explain: `Each part is one place-value column. The missing part is <b>${n(parts[k])}</b> because ${n(U.sum(parts.filter((p, i) => i !== k)))} + ${n(parts[k])} = ${n(total)}.`,
      });
    }
    if (L === 2) parts = U.shuffle(parts);
    return Q(`${parts.map(n).join(' + ')} = ?`, total, {
      explain: `Put the parts together column by column: ${parts.map(n).join(' + ')} = <b>${n(total)}</b>.`,
    });
  }

  function pvMoreLess(L) {
    const step = [10, 100, 1000][L - 1];
    const base = L === 1 ? rnd(101, 989) : L === 2 ? rnd(1001, 9890) : rnd(1001, 9999);
    let more = U.chance(0.5);
    if (more && base + step > 10000) more = false;
    const ans = more ? base + step : base - step;
    return Q(`What is <b>${n(step)}</b> ${more ? 'more' : 'less'} than <b>${n(base)}</b>?`, ans, {
      explain: `${more ? 'Add' : 'Take away'} ${n(step)}: ${n(base)} ${more ? '+' : '−'} ${n(step)} = <b>${n(ans)}</b>. Watch the digit in the ${placeNames[Math.log10(step)]} column change.`,
    });
  }

  function pvRound(L) {
    const place = [10, 100, 1000][L - 1];
    let num = L === 1 ? rnd(11, 999) : L === 2 ? rnd(101, 9999) : rnd(1001, 9999);
    if (num % place === 0) num += rnd(1, place - 1);
    const ans = rt(num, place);
    const d = Math.floor((num % place) / (place / 10));
    return Q(`Round <b>${n(num)}</b> to the nearest <b>${place}</b>.`, ans, {
      explain: `Look at the digit to the right: <b>${d}</b>. ${d >= 5 ? '5 or more, so round <b>up</b>' : '4 or less, so round <b>down</b>'}. ${n(num)} → <b>${n(ans)}</b>.`,
    });
  }

  function pvOrder(L) {
    const largest = U.chance(0.5);
    let nums;
    if (L === 1) nums = countBy(4, () => rnd(100, 999));
    else if (L === 2) { const th = rnd(1, 8); nums = countBy(4, () => th * 1000 + rnd(0, 999)); }
    else { const ds = U.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4); nums = countBy(4, () => Number(U.shuffle(ds).join(''))); }
    const sorted = nums.slice().sort((a, b) => a - b);
    const ans = largest ? sorted[sorted.length - 1] : sorted[0];
    return Q(`Which is the <b>${largest ? 'largest' : 'smallest'}</b> number?<br><span class="bignums">${nums.map(n).join(' &nbsp; ')}</span>`, ans, {
      explain: `Compare the digits from the left (biggest place first). In order: ${sorted.map(n).join(' &lt; ')}. So the ${largest ? 'largest' : 'smallest'} is <b>${n(ans)}</b>.`,
    });
  }

  const RN = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const toRoman = (x) => { let s = ''; RN.forEach(([v, r]) => { while (x >= v) { s += r; x -= v; } }); return s; };
  function pvRoman(L) {
    const num = rnd(1, [20, 50, 100][L - 1]);
    const parts = [num - (num % 10), num % 10].filter((x) => x > 0);
    const how = parts.length === 1 ? `${num} is <b>${toRoman(num)}</b>` : `${num} = ${parts.join(' + ')} → ${parts.map(toRoman).join(' + ')} = <b>${toRoman(num)}</b>`;
    const key = '<br><small>I = 1, V = 5, X = 10, L = 50, C = 100</small>';
    if (U.chance(0.5)) return Q(`Write <b>${num}</b> in Roman numerals.`, toRoman(num), { kind: 'text', hint: 'Use capital letters, like XIV', explain: how + key });
    return Q(`What number is <b>${toRoman(num)}</b>?`, num, { explain: how + key });
  }

  function pvNegative(L) {
    const variants = L === 1 ? ['fall', 'rise'] : L === 2 ? ['fall', 'rise', 'less'] : ['fall', 'rise', 'less', 'diff'];
    const v = pick(variants);
    let s, t, ans, prompt, explain, suffix = '';
    if (v === 'fall') {
      s = rnd(1, L === 1 ? 4 : 8); t = rnd(s + 1, s + (L === 1 ? 4 : 8)); ans = s - t; suffix = '°C';
      prompt = `The temperature is <b>${s}°C</b>. It falls by <b>${t}°C</b>. What is the temperature now?`;
      explain = `Count back ${t} from ${s}. Going past zero: ${s} − ${s} = 0, then ${t - s} more below zero gives <b>${n(ans)}°C</b>.`;
    } else if (v === 'rise') {
      s = -rnd(1, L === 1 ? 5 : 9); t = rnd(1, L === 1 ? 5 : 12); ans = s + t; suffix = '°C';
      prompt = `The temperature is <b>${n(s)}°C</b>. It rises by <b>${t}°C</b>. What is the temperature now?`;
      explain = `Count up ${t} from ${n(s)} on a number line: <b>${n(ans)}°C</b>.`;
    } else if (v === 'less') {
      s = rnd(0, 6); t = rnd(s + 1, s + 8); ans = s - t;
      prompt = `What is <b>${t}</b> less than <b>${s}</b>?`;
      explain = `${s} − ${t}: count back from ${s} past zero to <b>${n(ans)}</b>.`;
    } else {
      const lo = -rnd(1, 9), hi = rnd(1, 9); ans = hi - lo; suffix = '°';
      prompt = `At night the temperature was <b>${n(lo)}°C</b>. At midday it was <b>${hi}°C</b>. How many degrees warmer was it at midday?`;
      explain = `From ${n(lo)} up to 0 is ${-lo}, then 0 up to ${hi} is ${hi}. ${-lo} + ${hi} = <b>${ans}</b> degrees.`;
    }
    return Q(prompt, ans, { suffix, neg: ans < 0, explain, hint: ans < 0 ? 'Use a minus sign for numbers below zero' : undefined });
  }

  function pvCount(L) {
    const step = pick(L === 1 ? [6, 7, 9] : L === 2 ? [6, 7, 9, 25] : [6, 7, 9, 25, 1000]);
    const dir = L === 1 ? 1 : U.chance(0.4) ? -1 : 1;
    let start;
    if (step === 1000) start = dir > 0 ? rnd(1, 4) * 1000 + (L === 3 ? rnd(0, 9) * 100 : 0) : rnd(6, 9) * 1000 + (L === 3 ? rnd(0, 9) * 100 : 0);
    else if (step === 25) start = dir > 0 ? 25 * rnd(1, 20) : 25 * rnd(10, 40);
    else start = dir > 0 ? step * rnd(1, 6) : step * rnd(8, 12);
    const seq = [0, 1, 2, 3, 4].map((k) => start + dir * step * k);
    const hide = L === 1 ? 3 : rnd(1, 4);
    const shown = seq.slice(0, L === 1 ? 4 : 5).map((v, i) => (i === hide ? '<b>?</b>' : n(v)));
    return Q(`Find the missing number:<br><span class="bignums">${shown.join(', ')}</span>`, seq[hide], {
      explain: `The sequence goes ${dir > 0 ? 'up' : 'down'} in <b>${n(step)}s</b>. The missing number is <b>${n(seq[hide])}</b>.`,
    });
  }

  topic('place', 'Place value', '🔢', '#6c5ce7', 'Digits, rounding, Roman numerals and negative numbers', [
    { id: 'pv-digit', name: 'Value of a digit', gen: pvDigit },
    { id: 'pv-partition', name: 'Partitioning numbers', gen: pvPartition },
    { id: 'pv-moreless', name: '10, 100 or 1000 more or less', gen: pvMoreLess },
    { id: 'pv-round', name: 'Rounding', gen: pvRound },
    { id: 'pv-order', name: 'Comparing and ordering', gen: pvOrder },
    { id: 'pv-roman', name: 'Roman numerals', gen: pvRoman },
    { id: 'pv-negative', name: 'Negative numbers', gen: pvNegative },
    { id: 'pv-count', name: 'Counting in steps (6, 7, 9, 25, 1000)', gen: pvCount },
  ]);

  /* =====================  ADDITION & SUBTRACTION  ===================== */
  function carries(a, b) {
    let c = 0, k = 0;
    while (a > 0 || b > 0) { const s = (a % 10) + (b % 10) + c; c = s >= 10 ? 1 : 0; k += c; a = Math.floor(a / 10); b = Math.floor(b / 10); }
    return k;
  }
  function borrows(a, b) {
    let br = 0, k = 0;
    while (a > 0 || b > 0) { const x = (a % 10) - br, y = b % 10; if (x < y) { br = 1; k++; } else br = 0; a = Math.floor(a / 10); b = Math.floor(b / 10); }
    return k;
  }
  const colNames = ['ones', 'tens', 'hundreds', 'thousands'];
  function addSteps(a, b) {
    const as = String(a).split('').reverse().map(Number), bs = String(b).split('').reverse().map(Number);
    let c = 0; const out = [];
    for (let i = 0; i < Math.max(as.length, bs.length); i++) {
      const x = as[i] || 0, y = bs[i] || 0, s = x + y + c;
      out.push(`${colNames[i]}: ${x} + ${y}${c ? ' + 1 (carried)' : ''} = ${s}${s >= 10 ? ` → write ${s % 10}, carry 1` : ''}`);
      c = s >= 10 ? 1 : 0;
    }
    return out.join('<br>');
  }

  function asAdd(L) {
    let a, b, g = 0;
    do {
      if (L === 1) { a = rnd(100, 899); b = rnd(100, 999 - a); }
      else if (L === 2) { a = rnd(1000, 8999); b = rnd(100, 9999 - a); }
      else { a = rnd(2000, 7999); b = rnd(1000, 9999 - a); }
    } while (carries(a, b) < (L === 3 ? 2 : 1) && g++ < 60);
    return Q(`${n(a)} + ${n(b)} = ?`, a + b, { explain: `Add in columns:<br>${addSteps(a, b)}<br>Answer: <b>${n(a + b)}</b>` });
  }

  function asSub(L) {
    let a, b, g = 0;
    do {
      if (L === 1) { a = rnd(200, 999); b = rnd(100, a - 1); }
      else if (L === 2) { a = rnd(1100, 9999); b = rnd(100, a - 100); }
      else { a = rnd(2, 9) * 1000 + (U.chance(0.5) ? 0 : rnd(0, 99)); b = rnd(1001, a - 1); }
    } while (borrows(a, b) < (L === 3 ? 2 : 1) && g++ < 80);
    return Q(`${n(a)} − ${n(b)} = ?`, a - b, {
      explain: `Subtract in columns, exchanging (borrowing) when the top digit is smaller.<br>Check by adding: ${n(a - b)} + ${n(b)} = ${n(a)}. Answer: <b>${n(a - b)}</b>`,
    });
  }

  function asMissing(L) {
    const [lo, hi] = [[20, 480], [150, 3900], [1000, 4900]][L - 1];
    const a = rnd(lo, hi), b = rnd(lo, hi), c = a + b;
    const form = pick(L === 1 ? [0, 1, 2] : [0, 1, 2, 3]);
    let prompt, ans;
    if (form === 0) { prompt = `${box} + ${n(b)} = ${n(c)}`; ans = a; }
    else if (form === 1) { prompt = `${n(a)} + ${box} = ${n(c)}`; ans = b; }
    else if (form === 2) { prompt = `${n(c)} − ${box} = ${n(a)}`; ans = b; }
    else { prompt = `${box} − ${n(b)} = ${n(a)}`; ans = c; }
    const explain = form === 3
      ? `Use the inverse: ${n(a)} + ${n(b)} = <b>${n(c)}</b>.`
      : form === 2
        ? `Use the inverse: ${n(c)} − ${n(a)} = <b>${n(b)}</b>.`
        : `Use the inverse: ${n(c)} − ${n(form === 0 ? b : a)} = <b>${n(ans)}</b>.`;
    return Q(`What is the missing number?<br><span class="bignums">${prompt}</span>`, ans, { explain });
  }

  function asEstimate(L) {
    const place = L === 2 ? 1000 : 100;
    let a, b, ra, rb, op, ans, g = 0;
    do {
      if (L === 1) { a = rnd(110, 890); b = rnd(110, 890); op = '+'; }
      else if (L === 2) { a = rnd(1100, 8900); b = rnd(1100, 8900); op = pick(['+', '−']); }
      else { a = rnd(1100, 8900); b = rnd(1100, 8900); op = pick(['+', '−']); }
      if (op === '−' && a < b) [a, b] = [b, a];
      ra = rt(a, place); rb = rt(b, place);
      ans = op === '+' ? ra + rb : ra - rb;
    } while (ans <= 0 && g++ < 50);
    return Q(`Estimate <b>${n(a)} ${op} ${n(b)}</b> by rounding each number to the nearest <b>${place}</b>.`, ans, {
      explain: `${n(a)} rounds to ${n(ra)} and ${n(b)} rounds to ${n(rb)}.<br>${n(ra)} ${op} ${n(rb)} = <b>${n(ans)}</b>.`,
    });
  }

  function asWord(L) {
    const [p, q] = U.sample(U.names, 2);
    const thing = pick(['stickers', 'marbles', 'football cards', 'shells', 'coins', 'beads']);
    const R = L === 1 ? [100, 500] : [1000, 5000];
    const a = rnd(R[0], R[1]), b = rnd(R[0], R[1]);
    const tpls = [
      () => Q(`${p} has <b>${n(a)}</b> ${thing}. ${q} has <b>${n(b)}</b> ${thing}. How many do they have altogether?`, a + b, { explain: `Altogether means add: ${n(a)} + ${n(b)} = <b>${n(a + b)}</b>.` }),
      () => { const [x, y] = a > b ? [a, b] : [b, a]; return Q(`${p} has <b>${n(x)}</b> ${thing}. ${p} gives <b>${n(y)}</b> to ${q}. How many ${thing} does ${p} have left?`, x - y, { explain: `Left means take away: ${n(x)} − ${n(y)} = <b>${n(x - y)}</b>.` }); },
      () => { const [x, y] = a > b ? [a, b] : [b, a]; return Q(`A tall tower is <b>${n(x)}</b> cm high. A shorter tower is <b>${n(y)}</b> cm high. How much taller is the tall tower?`, x - y, { suffix: 'cm', explain: `Find the difference: ${n(x)} − ${n(y)} = <b>${n(x - y)} cm</b>.` }); },
    ];
    if (L >= 2) {
      const c = rnd(R[0], Math.floor(R[1] / 2)), t = a + b + c;
      tpls.push(() => Q(`A shop sold <b>${n(a)}</b> books on Monday, <b>${n(b)}</b> on Tuesday and <b>${n(c)}</b> on Wednesday. How many books did it sell in the three days?`, t, { explain: `Add all three: ${n(a)} + ${n(b)} + ${n(c)} = <b>${n(t)}</b>.` }));
    }
    if (L === 3) {
      const tot = rnd(3000, 9000), x = rnd(300, 1500), y = rnd(300, 1500);
      tpls.push(() => Q(`There are <b>${n(tot)}</b> children in a town's schools. <b>${n(x)}</b> are on a trip and <b>${n(y)}</b> are ill at home. How many children are in school?`, tot - x - y, { explain: `Take away both groups: ${n(tot)} − ${n(x)} − ${n(y)}.<br>${n(x)} + ${n(y)} = ${n(x + y)}, then ${n(tot)} − ${n(x + y)} = <b>${n(tot - x - y)}</b>.` }));
    }
    return pick(tpls)();
  }

  topic('addsub', 'Addition & subtraction', '➕', '#00a3a3', 'Column methods, missing numbers, estimating and word problems', [
    { id: 'as-add', name: 'Adding (column method)', gen: asAdd },
    { id: 'as-sub', name: 'Subtracting (column method)', gen: asSub },
    { id: 'as-missing', name: 'Missing number problems', gen: asMissing },
    { id: 'as-estimate', name: 'Estimating answers', gen: asEstimate },
    { id: 'as-word', name: 'Word problems', gen: asWord },
  ]);

  /* =====================  MULTIPLICATION & DIVISION  ===================== */
  const TABLES = (L) => (L === 1 ? [2, 3, 4, 5, 10] : L === 2 ? [3, 4, 5, 6, 7, 8, 9, 10] : [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  function mdTables(L) {
    let a = pick(TABLES(L)), b = rnd(L === 1 ? 2 : 3, L === 3 ? 12 : 10);
    if (U.chance(0.5)) [a, b] = [b, a];
    const missing = L >= 2 && U.chance(0.35);
    const explain = `${a} × ${b} = <b>${a * b}</b>. Tip: ${b} × ${a} gives the same answer.`;
    if (!missing) return Q(`${a} × ${b} = ?`, a * b, { explain });
    return U.chance(0.5)
      ? Q(`${a} × ${box} = ${a * b}`, b, { explain: `${a} × ${b} = ${a * b}, so the missing number is <b>${b}</b>.` })
      : Q(`${box} × ${b} = ${a * b}`, a, { explain: `${a} × ${b} = ${a * b}, so the missing number is <b>${a}</b>.` });
  }

  function mdDivFacts(L) {
    const a = pick(TABLES(L)), qn = rnd(L === 1 ? 2 : 3, L === 3 ? 12 : 10), t = a * qn;
    const v = L === 3 ? pick(['plain', 'plain', 'dividend', 'divisor']) : 'plain';
    if (v === 'dividend') return Q(`${box} ÷ ${a} = ${qn}`, t, { explain: `Think: what times ${a} makes... ${a} × ${qn} = ${t}, so the missing number is <b>${t}</b>.` });
    if (v === 'divisor') return Q(`${t} ÷ ${box} = ${qn}`, a, { explain: `${a} × ${qn} = ${t}, so ${t} ÷ ${a} = ${qn}. The missing number is <b>${a}</b>.` });
    return Q(`${t} ÷ ${a} = ?`, qn, { explain: `Use the times table: ${a} × ${qn} = ${t}, so ${t} ÷ ${a} = <b>${qn}</b>.` });
  }

  function mdBy10(L) {
    const ops = L === 1 ? ['x10', 'x10', 'd10'] : L === 2 ? ['x10', 'x100', 'd10', 'd10'] : ['x100', 'd10', 'd100', 'x10', 'mx'];
    const op = pick(ops);
    let prompt, ans, explain;
    if (op === 'x10') { const a = rnd(11, L === 1 ? 99 : 999); prompt = `${n(a)} × 10 = ?`; ans = a * 10; explain = `Multiplying by 10 moves each digit one place to the left (add a zero): <b>${n(ans)}</b>.`; }
    else if (op === 'x100') { const a = rnd(11, L === 2 ? 99 : 999); prompt = `${n(a)} × 100 = ?`; ans = a * 100; explain = `Multiplying by 100 moves each digit two places to the left (add two zeros): <b>${n(ans)}</b>.`; }
    else if (op === 'd10') { const a = rnd(11, L === 1 ? 99 : 999); prompt = `${n(a * 10)} ÷ 10 = ?`; ans = a; explain = `Dividing by 10 moves each digit one place to the right: <b>${n(ans)}</b>.`; }
    else if (op === 'd100') { const a = rnd(11, 999); prompt = `${n(a * 100)} ÷ 100 = ?`; ans = a; explain = `Dividing by 100 moves each digit two places to the right: <b>${n(ans)}</b>.`; }
    else { const a = rnd(11, 99), m = pick([10, 100]); prompt = `${box} × ${m} = ${n(a * m)}`; ans = a; explain = `Use the inverse: ${n(a * m)} ÷ ${m} = <b>${n(a)}</b>.`; }
    return Q(prompt, ans, { explain });
  }

  function split(a) { // 342 -> [300, 40, 2]
    const s = String(a), out = [];
    for (let i = 0; i < s.length; i++) { const v = Number(s[i]) * Math.pow(10, s.length - 1 - i); if (v) out.push(v); }
    return out;
  }
  function mdWritten(L) {
    const a = L === 1 ? rnd(12, 49) : L === 2 ? rnd(110, 399) : rnd(210, 999);
    const d = L === 1 ? rnd(2, 6) : L === 2 ? rnd(2, 5) : rnd(3, 9);
    const parts = split(a);
    return Q(`${n(a)} × ${d} = ?`, a * d, {
      explain: `Split ${n(a)} into ${parts.join(' + ')}:<br>${parts.map((p) => `${p} × ${d} = ${n(p * d)}`).join('<br>')}<br>Add them: ${parts.map((p) => n(p * d)).join(' + ')} = <b>${n(a * d)}</b>`,
    });
  }

  function mdDivShort(L) {
    const dv = L === 1 ? pick([2, 3, 4, 5]) : pick([2, 3, 4, 5, 6, 7, 8, 9]);
    const qMax = L === 1 ? Math.min(19, Math.floor(99 / dv)) : L === 2 ? Math.floor(99 / dv) : Math.floor(999 / dv);
    const qn = rnd(L === 3 ? 12 : 11, qMax);
    if (L >= 2 && U.chance(L === 3 ? 0.4 : 0.25)) {
      const r = rnd(1, dv - 1), t = dv * qn + r, thing = pick(['sweets', 'stickers', 'grapes', 'pencils']);
      return Q(`${n(t)} ${thing} are shared equally between <b>${dv}</b> children. How many are left over?`, r, {
        explain: `${dv} × ${qn} = ${n(dv * qn)}. ${n(t)} − ${n(dv * qn)} = <b>${r}</b> left over (the remainder).`,
      });
    }
    return Q(`${n(dv * qn)} ÷ ${dv} = ?`, qn, {
      explain: `Think of chunks of ${dv}: ${dv} × ${qn} = ${n(dv * qn)}, so ${n(dv * qn)} ÷ ${dv} = <b>${qn}</b>. Check by multiplying back.`,
    });
  }

  function mdThree(L) {
    let nums, g = 0;
    if (L === 1) nums = U.shuffle([2, 5, rnd(2, 9)]);
    else if (L === 2) nums = [rnd(2, 6), rnd(2, 6), rnd(2, 6)];
    else do { nums = [rnd(2, 9), rnd(2, 9), rnd(2, 9)]; } while (nums[0] * nums[1] * nums[2] > 600 && g++ < 30);
    const [x, y, z] = nums;
    return Q(`${x} × ${y} × ${z} = ?`, x * y * z, {
      explain: `Multiply two at a time: ${x} × ${y} = ${x * y}, then ${x * y} × ${z} = <b>${x * y * z}</b>. (Tip: look for easy pairs like 2 × 5 = 10 first.)`,
    });
  }

  const factorsOf = (m) => { const f = []; for (let i = 1; i <= m; i++) if (m % i === 0) f.push(i); return f; };
  function mdFactors(L) {
    const lists = [[12, 15, 16, 18, 20], [14, 21, 24, 25, 27, 28], [30, 32, 36, 40, 42, 48]];
    const m = pick(lists[L - 1]), f = factorsOf(m);
    if (U.chance(0.4)) {
      const nonF = U.sample([2, 3, 4, 5, 6, 7, 8, 9].filter((x) => m % x !== 0), 2);
      const goodF = pick(f.filter((x) => x > 1 && x < m && x <= 9));
      if (goodF && nonF.length === 2) {
        const opts = U.shuffle([goodF, ...nonF]);
        return Q(`Which of these numbers is a factor of <b>${m}</b>?<br><span class="bignums">${opts.join(', ')}</span>`, goodF, {
          explain: `A factor divides exactly into ${m}. ${goodF} × ${m / goodF} = ${m}, so <b>${goodF}</b> is a factor.`,
        });
      }
    }
    return Q(`How many factors does <b>${m}</b> have?`, f.length, { explain: `Factors of ${m}: ${f.join(', ')}. That is <b>${f.length}</b> factors.` });
  }

  function mdWord(L) {
    const [p] = U.sample(U.names, 1);
    const hi = L === 1 ? 6 : L === 2 ? 9 : 12;
    const a = rnd(3, hi), b = rnd(3, hi), k = rnd(2, L === 1 ? 5 : 9);
    const thing = pick(['apples', 'biscuits', 'marbles', 'pencils', 'stickers']);
    const tpls = [
      () => Q(`There are <b>${a}</b> bags with <b>${b}</b> ${thing} in each bag. How many ${thing} are there altogether?`, a * b, { explain: `${a} groups of ${b}: ${a} × ${b} = <b>${a * b}</b>.` }),
      () => Q(`<b>${a * b}</b> ${thing} are shared equally between <b>${a}</b> children. How many does each child get?`, b, { explain: `Sharing equally means dividing: ${a * b} ÷ ${a} = <b>${b}</b>.` }),
      () => Q(`A ribbon is <b>${b * 2}</b> cm long. A longer ribbon is <b>${k}</b> times as long. How long is the longer ribbon?`, b * 2 * k, { suffix: 'cm', explain: `${k} times as long: ${b * 2} × ${k} = <b>${b * 2 * k} cm</b>.` }),
      () => Q(`A café has <b>${a}</b> kinds of sandwich and <b>${b}</b> kinds of drink. How many different meals can you make with one sandwich and one drink?`, a * b, { explain: `Each of the ${a} sandwiches can go with each of the ${b} drinks: ${a} × ${b} = <b>${a * b}</b>.` }),
      () => Q(`One book costs <b>£${b}</b>. How much do <b>${k}</b> books cost?`, b * k, { prefix: '£', explain: `${k} × £${b} = <b>£${b * k}</b>.` }),
    ];
    if (L === 3) {
      const g = rnd(2, a * b - 1);
      tpls.push(() => Q(`${p} buys <b>${a}</b> packets of cards with <b>${b}</b> cards in each packet. ${p} gives <b>${g}</b> cards away. How many cards does ${p} have left?`, a * b - g, { explain: `Step 1: ${a} × ${b} = ${a * b}.<br>Step 2: ${a * b} − ${g} = <b>${a * b - g}</b>.` }));
    }
    return pick(tpls)();
  }

  topic('muldiv', 'Multiplication & division', '✖️', '#e17055', 'Times tables to 12 × 12, written methods, factors and problems', [
    { id: 'md-tables', name: 'Times table facts', gen: mdTables },
    { id: 'md-div-facts', name: 'Division facts', gen: mdDivFacts },
    { id: 'md-by10', name: 'Multiplying & dividing by 10 and 100', gen: mdBy10 },
    { id: 'md-written', name: 'Multiplying 2- and 3-digit numbers', gen: mdWritten },
    { id: 'md-div-short', name: 'Dividing 2- and 3-digit numbers', gen: mdDivShort },
    { id: 'md-three', name: 'Multiplying three numbers', gen: mdThree },
    { id: 'md-factors', name: 'Factors', gen: mdFactors },
    { id: 'md-word', name: 'Multiplication & division word problems', gen: mdWord },
  ]);

  /* =====================  FRACTIONS  ===================== */
  function frEquiv(L) {
    const dens = L === 1 ? [2, 3, 4, 5] : L === 2 ? [2, 3, 4, 5, 6, 10] : [2, 3, 4, 5, 6, 8, 10];
    const d = pick(dens);
    let a, g = 0;
    do { a = rnd(1, d - 1); } while (U.gcd(a, d) !== 1 && g++ < 30);
    const k = L === 1 ? pick([2, 3]) : rnd(2, L === 2 ? 5 : 6);
    if (L === 3 && U.chance(0.5))
      return Q(`${frac(a * k, d * k)} = ${frac(a, box)}`, d, { explain: `Divide the top and bottom by ${k}: ${a * k} ÷ ${k} = ${a}, so ${d * k} ÷ ${k} = <b>${d}</b>.` });
    return Q(`${frac(a, d)} = ${frac(box, d * k)}`, a * k, { explain: `The bottom number was multiplied by ${k} (${d} × ${k} = ${d * k}), so multiply the top by ${k} too: ${a} × ${k} = <b>${a * k}</b>.` });
  }

  function frAddSub(L) {
    const d = pick(L === 1 ? [3, 4, 5, 6, 8] : [3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const hint = 'Type your answer as a fraction, like 3/8';
    const kinds = L === 1 ? ['add'] : L === 2 ? ['add', 'sub'] : ['add', 'sub', 'whole', 'whole-add'];
    const k = pick(kinds);
    if (k === 'add' || k === 'whole-add') {
      const a = rnd(1, d - 2), b = k === 'add' ? rnd(1, d - 1 - a) : d - a;
      return Q(`${frac(a, d)} + ${frac(b, d)} = ?`, `${a + b}/${d}`, { kind: 'fraction', hint, explain: `The denominators match, so add the numerators: ${a} + ${b} = ${a + b}. The denominator stays ${d}. Answer: <b>${a + b === d ? '1 (a whole)' : frac(a + b, d)}</b>` });
    }
    if (k === 'sub') {
      const a = rnd(2, d - 1), b = rnd(1, a - 1);
      return Q(`${frac(a, d)} − ${frac(b, d)} = ?`, `${a - b}/${d}`, { kind: 'fraction', hint, explain: `Subtract the numerators: ${a} − ${b} = ${a - b}. The denominator stays ${d}. Answer: <b>${frac(a - b, d)}</b>` });
    }
    const a = rnd(1, d - 1);
    return Q(`1 − ${frac(a, d)} = ?`, `${d - a}/${d}`, { kind: 'fraction', hint, explain: `1 whole is ${frac(d, d)}. ${d} − ${a} = ${d - a}. Answer: <b>${frac(d - a, d)}</b>` });
  }

  function frOfAmount(L) {
    const dens = L === 1 ? [2, 3, 4, 5, 10] : L === 2 ? [3, 4, 5, 10] : [3, 4, 5, 6, 8, 10];
    const d = pick(dens), k = rnd(2, L === 3 ? 12 : 10), amt = d * k;
    const num = L === 1 ? 1 : rnd(2, d - 1);
    const ans = k * num;
    const money = L === 3 && U.chance(0.6);
    const unitText = money ? `£${amt}` : String(amt);
    return Q(`What is ${frac(num, d)} of <b>${unitText}</b>?`, ans, {
      prefix: money ? '£' : undefined,
      explain: `Divide by the bottom number: ${amt} ÷ ${d} = ${k}.${num > 1 ? ` Then multiply by the top number: ${k} × ${num} = ` : ' So the answer is '}<b>${money ? '£' : ''}${ans}</b>.`,
    });
  }

  function frShaded(L) {
    const d = rnd(L === 1 ? 2 : 3, L === 1 ? 5 : L === 2 ? 8 : 12);
    const a = rnd(1, d - 1);
    const style = pick(['pie', 'bar']);
    const notShaded = L === 3 && U.chance(0.4);
    const ans = notShaded ? d - a : a;
    return Q(`What fraction of the shape is <b>${notShaded ? 'not ' : ''}shaded</b>?`, `${ans}/${d}`, {
      kind: 'fraction', hint: 'Type your answer as a fraction, like 3/8', visual: V.fraction(a, d, style),
      explain: `The shape is split into <b>${d}</b> equal parts. ${notShaded ? `${a} ${a === 1 ? 'is' : 'are'} shaded, so ${d - a} ${d - a === 1 ? 'is' : 'are'} not shaded.` : `${a} ${a === 1 ? 'is' : 'are'} shaded.`} Answer: <b>${frac(ans, d)}</b>`,
    });
  }

  function frCompare(L) {
    const big = U.chance(0.5);
    let a, b, A, B;
    if (L === 1) { const d = rnd(4, 10); [a, b] = U.sample([...Array(d - 1).keys()].map((x) => x + 1), 2); A = [a, d]; B = [b, d]; }
    else if (L === 2) { [a, b] = U.sample([2, 3, 4, 5, 6, 8, 10], 2); A = [1, a]; B = [1, b]; }
    else { const d = pick([2, 3, 4, 5]); let x, y, g = 0; do { x = rnd(1, d - 1); y = rnd(1, 2 * d - 1); } while (x * 2 === y && g++ < 30); A = [x, d]; B = [y, 2 * d]; }
    const va = A[0] / A[1], vb = B[0] / B[1];
    const winner = (va > vb) === big ? A : B;
    return Q(`Which fraction is <b>${big ? 'larger' : 'smaller'}</b>: ${frac(A[0], A[1])} or ${frac(B[0], B[1])}?`, `${winner[0]}/${winner[1]}`, {
      kind: 'fraction', hint: 'Type the fraction, like 3/8',
      explain: L === 1 ? `The denominators are the same, so compare the numerators. The ${big ? 'bigger' : 'smaller'} numerator wins: <b>${frac(winner[0], winner[1])}</b>.`
        : L === 2 ? `With the same numerator (1), the bigger the denominator, the smaller each part. So <b>${frac(winner[0], winner[1])}</b> is ${big ? 'larger' : 'smaller'}.`
          : `Make the denominators match: ${frac(A[0], A[1])} = ${frac(A[0] * 2, A[1] * 2)}. Now compare ${A[0] * 2} and ${B[0]} over ${B[1]}. Answer: <b>${frac(winner[0], winner[1])}</b>`,
    });
  }

  topic('fractions', 'Fractions', '🍕', '#fdcb6e', 'Equivalent fractions, adding, subtracting and fractions of amounts', [
    { id: 'fr-shaded', name: 'Fractions of shapes', gen: frShaded },
    { id: 'fr-equiv', name: 'Equivalent fractions', gen: frEquiv },
    { id: 'fr-addsub', name: 'Adding & subtracting fractions', gen: frAddSub },
    { id: 'fr-of-amount', name: 'Fractions of amounts', gen: frOfAmount },
    { id: 'fr-compare', name: 'Comparing fractions', gen: frCompare },
  ]);

  /* =====================  DECIMALS  ===================== */
  const dec = (v, places) => String(v / Math.pow(10, places));
  function dcFracDec(L) {
    if (L === 1) {
      const x = rnd(1, 9);
      return U.chance(0.7)
        ? Q(`Write ${frac(x, 10)} as a decimal.`, dec(x, 1), { explain: `${x} tenths is <b>0.${x}</b>.` })
        : Q(`How many tenths are in <b>0.${x}</b>?`, x, { explain: `0.${x} is ${x} tenths.` });
    }
    if (L === 2) {
      const x = rnd(1, 99);
      return Q(`Write ${frac(x, 100)} as a decimal.`, dec(x, 2), { explain: `${x} hundredths is <b>${dec(x, 2)}</b>. The tenths digit is ${Math.floor(x / 10)} and the hundredths digit is ${x % 10}.` });
    }
    const v = pick(['mixed', 'hund', 'tenth']);
    if (v === 'mixed') { const w = rnd(1, 9), x = rnd(1, 9); return Q(`Write <b>${w} and ${x} tenths</b> as a decimal.`, dec(w * 10 + x, 1), { explain: `${w} wholes and ${x} tenths = <b>${w}.${x}</b>.` }); }
    if (v === 'hund') { const x = rnd(11, 99); return Q(`<b>${dec(x, 2)}</b> = ${frac(box, 100)}`, x, { explain: `${dec(x, 2)} is ${x} hundredths: <b>${frac(x, 100)}</b>.` }); }
    const x = rnd(1, 9);
    return Q(`<b>0.${x}</b> = ${frac(box, 10)}`, x, { explain: `0.${x} is ${x} tenths: <b>${frac(x, 10)}</b>.` });
  }

  function dcEquiv(L) {
    const easy = [[1, 2, '0.5'], [1, 4, '0.25'], [3, 4, '0.75']];
    const more = easy.concat([[1, 10, '0.1'], [1, 5, '0.2'], [2, 5, '0.4'], [3, 5, '0.6'], [4, 5, '0.8'], [3, 10, '0.3'], [7, 10, '0.7']]);
    const [a, b, d] = pick(L === 1 ? easy : more);
    if (L === 3 && U.chance(0.6))
      return Q(`Write <b>${d}</b> as a fraction.`, `${a}/${b}`, { kind: 'fraction', hint: 'Type a fraction, like 1/2 (any equal fraction is fine)', explain: `${d} is the same as <b>${frac(a, b)}</b>.` });
    return Q(`Write ${frac(a, b)} as a decimal.`, d, { explain: `${frac(a, b)} = <b>${d}</b>. (Learn the key ones: ½ = 0.5, ¼ = 0.25, ¾ = 0.75.)` });
  }

  function dcPlace(L) {
    const ds = U.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
    const [w, t, h] = ds;
    const hasH = L >= 2;
    const num = hasH ? `${w}.${t}${h}` : `${w}.${t}`;
    const which = pick(hasH ? ['w', 't', 'h'] : ['w', 't']);
    const val = which === 'w' ? w : which === 't' ? dec(t, 1) : dec(h, 2);
    const dig = which === 'w' ? w : which === 't' ? t : h;
    const col = which === 'w' ? 'ones' : which === 't' ? 'tenths' : 'hundredths';
    if (L === 3 && U.chance(0.4))
      return Q(`Which digit is in the <b>${col}</b> place of <b>${num}</b>?`, dig, { explain: `In ${num}, the ${col} digit is <b>${dig}</b>.` });
    return Q(`What is the value of the digit <b>${dig}</b> in <b>${num}</b>?`, val, { explain: `The ${dig} is in the ${col} column, so its value is <b>${val}</b>.` });
  }

  function dcRound(L) {
    if (L === 3 && U.chance(0.6)) {
      let p; do { p = rnd(101, 999); } while (p % 100 === 0);
      const ans = rt(p, 100) / 100;
      return Q(`Round <b>${U.gbp(p)}</b> to the nearest pound.`, ans, { prefix: '£', explain: `Look at the pence: ${p % 100}p. ${p % 100 >= 50 ? '50p or more, so round up' : 'Less than 50p, so round down'}. Answer: <b>£${ans}</b>.` });
    }
    let v; do { v = L === 1 ? rnd(11, 99) : rnd(101, 999); } while (v % 10 === 0);
    const y = v % 10, ans = (v - y) / 10 + (y >= 5 ? 1 : 0);
    return Q(`Round <b>${dec(v, 1)}</b> to the nearest whole number.`, ans, { explain: `Look at the tenths digit: <b>${y}</b>. ${y >= 5 ? '5 or more, so round up' : '4 or less, so round down'}. Answer: <b>${ans}</b>.` });
  }

  function dcCompare(L) {
    const big = U.chance(0.5), word = big ? 'larger' : 'smaller';
    if (L === 1) {
      const w = rnd(0, 5);
      const [a, b] = U.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2);
      const A = `${w}.${a}`, B = `${w}.${b}`;
      const win = (a > b) === big ? A : B;
      return Q(`Which number is <b>${word}</b>: <b>${A}</b> or <b>${B}</b>?`, win, { explain: `Same whole number, so compare the tenths: ${a} and ${b}. The ${word} is <b>${win}</b>.` });
    }
    if (L === 2) {
      const t = rnd(2, 8); let h; do { h = t * 10 + rnd(-9, 9); } while (h === t * 10);
      const A = dec(t, 1), B = dec(h, 2);
      const win = (t * 10 > h) === big ? A : B;
      return Q(`Which number is <b>${word}</b>: <b>${A}</b> or <b>${B}</b>?`, win, { explain: `Write ${A} as ${(t / 10).toFixed(2)} so both have hundredths. Compare ${t * 10} and ${h} hundredths. The ${word} is <b>${win}</b>.` });
    }
    const [x, y] = U.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2);
    const set = [dec(x, 1), dec(y, 1), dec(x * 10 + y, 2), dec(y * 10 + x, 2)];
    const sorted = set.slice().sort((a, b) => Number(a) - Number(b));
    const win = big ? sorted[3] : sorted[0];
    return Q(`Which is the <b>${big ? 'largest' : 'smallest'}</b> number?<br><span class="bignums">${U.shuffle(set).join(' &nbsp; ')}</span>`, win, { explain: `Give them all hundredths: ${sorted.map((s) => Number(s).toFixed(2)).join(' &lt; ')}. The ${big ? 'largest' : 'smallest'} is <b>${win}</b>.` });
  }

  function dcDivide(L) {
    if (L === 3 && U.chance(0.4)) {
      const m = pick([10, 100]);
      let a; do { a = rnd(11, 99); } while (a % 10 === 0);
      return Q(`${dec(a, m === 10 ? 1 : 2)} × ${m} = ?`, a, { explain: `Multiplying by ${m} moves each digit ${m === 10 ? 'one place' : 'two places'} to the left: <b>${a}</b>.` });
    }
    let a, m;
    if (L === 1) { m = 10; a = U.chance(0.5) ? rnd(1, 9) : rnd(11, 99); }
    else if (L === 2) { m = U.chance(0.7) ? 10 : 100; a = m === 100 ? rnd(1, 9) : rnd(11, 99); }
    else { m = 100; a = rnd(11, 99); }
    if (a % 10 === 0 && m === 10) a += 1;
    const ans = dec(a, m === 10 ? 1 : 2);
    return Q(`${a} ÷ ${m} = ?`, ans, { explain: `Dividing by ${m} moves each digit ${m === 10 ? 'one place' : 'two places'} to the right: ${a} ÷ ${m} = <b>${ans}</b>.` });
  }

  topic('decimals', 'Decimals', '💯', '#0984e3', 'Tenths, hundredths, rounding and comparing decimals', [
    { id: 'dc-fracdec', name: 'Tenths and hundredths', gen: dcFracDec },
    { id: 'dc-equiv', name: 'Fraction and decimal equivalents', gen: dcEquiv },
    { id: 'dc-place', name: 'Decimal place value', gen: dcPlace },
    { id: 'dc-round', name: 'Rounding decimals', gen: dcRound },
    { id: 'dc-compare', name: 'Comparing decimals', gen: dcCompare },
    { id: 'dc-divide', name: 'Dividing by 10 and 100', gen: dcDivide },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
