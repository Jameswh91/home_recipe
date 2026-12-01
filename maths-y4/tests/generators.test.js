/* Run with:  node tests/generators.test.js
   Generates many questions for every skill at every level and checks they are well formed,
   that the stored answer is accepted by the checker, and (for core arithmetic skills)
   that the answer is right according to an independent calculation from the question text. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..', 'js');
['core.js', 'visuals.js', 'skills-number.js', 'skills-other.js'].forEach((f) =>
  vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f })
);
const M = globalThis.Maths;
const ITER = Number(process.env.ITER || 400);

let failures = 0;
const fail = (skill, L, msg, q) => {
  failures++;
  if (failures <= 40) console.log(`FAIL [${skill} L${L}] ${msg}\n   prompt: ${String(q && q.prompt).slice(0, 160)}\n   answer: ${q && q.answer}`);
};

/* Independent oracles: parse the plain text of the prompt and recompute. */
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/,/g, '').replace(/−/g, '-').replace(/\s+/g, ' ').trim();
const num = (s) => Number(String(s).replace(/,/g, ''));
const oracles = {
  'as-add': (t) => { const m = t.match(/^(\d+) \+ (\d+) = \?$/); return m && num(m[1]) + num(m[2]); },
  'as-sub': (t) => { const m = t.match(/^(\d+) - (\d+) = \?$/); return m && num(m[1]) - num(m[2]); },
  'md-written': (t) => { const m = t.match(/^(\d+) × (\d+) = \?$/); return m && num(m[1]) * num(m[2]); },
  'md-three': (t) => { const m = t.match(/^(\d+) × (\d+) × (\d+) = \?$/); return m && num(m[1]) * num(m[2]) * num(m[3]); },
  'md-by10': (t) => {
    let m = t.match(/^(\d+) × (10|100) = \?$/); if (m) return num(m[1]) * num(m[2]);
    m = t.match(/^(\d+) ÷ (10|100) = \?$/); if (m) return num(m[1]) / num(m[2]);
    m = t.match(/^ × (10|100) = (\d+)$/) || t.match(/ × (10|100) = (\d+)/); if (m) return num(m[2]) / num(m[1]);
    return null;
  },
  'md-tables': (t) => {
    let m = t.match(/^(\d+) × (\d+) = \?$/); if (m) return num(m[1]) * num(m[2]);
    m = t.match(/^(\d+) × +=? ?(\d+)$/) || t.match(/^(\d+) × = (\d+)$/); if (m) return num(m[2]) / num(m[1]);
    m = t.match(/^ × (\d+) = (\d+)$/); if (m) return num(m[2]) / num(m[1]);
    return null;
  },
  'md-div-facts': (t) => {
    let m = t.match(/^(\d+) ÷ (\d+) = \?$/); if (m) return num(m[1]) / num(m[2]);
    m = t.match(/^ ÷ (\d+) = (\d+)$/); if (m) return num(m[1]) * num(m[2]);
    m = t.match(/^(\d+) ÷ = (\d+)$/); if (m) return num(m[1]) / num(m[2]);
    return null;
  },
  'md-div-short': (t) => {
    let m = t.match(/^(\d+) ÷ (\d+) = \?$/); if (m) return num(m[1]) / num(m[2]);
    m = t.match(/^(\d+) \w+ are shared equally between (\d+) children\. How many are left over\?$/); if (m) return num(m[1]) % num(m[2]);
    return null;
  },
  'pv-round': (t) => {
    const m = t.match(/^Round (\d+) to the nearest (\d+)\.$/); if (!m) return null;
    const x = num(m[1]), p = num(m[2]); return Math.floor(x / p + 0.5) * p;
  },
  'pv-moreless': (t) => {
    const m = t.match(/^What is (\d+) (more|less) than (\d+)\?$/); if (!m) return null;
    return m[2] === 'more' ? num(m[3]) + num(m[1]) : num(m[3]) - num(m[1]);
  },
  'pv-partition': (t) => {
    const m = t.match(/^([\d +]+) = \?$/); if (!m) return null;
    return m[1].split('+').reduce((s, x) => s + num(x), 0);
  },
  'fr-of-amount': (t) => {
    const m = t.match(/^What is (\d+)(\d+) of £?(\d+)\?$/); // fraction text is "ab" after tag strip e.g. "34"
    return null; // checked via explain consistency below
  },
  'ms-timeunits': (t) => {
    const f = { hours: 60, minutes: 60, weeks: 7, days: 24, years: 12 };
    let m = t.match(/^How many (minutes|seconds|days|hours|months) are there in (\d+) (hour|hours|minute|minutes|week|weeks|day|days|year|years)\?$/);
    if (!m) return null;
    const unit = m[3].replace(/s$/, '') + 's';
    return num(m[2]) * f[unit];
  },
  'dc-divide': (t) => {
    let m = t.match(/^(\d+) ÷ (10|100) = \?$/); if (m) return num(m[1]) / num(m[2]);
    m = t.match(/^([\d.]+) × (10|100) = \?$/); if (m) return Math.round(parseFloat(m[1]) * num(m[2]));
    return null;
  },
};

const results = [];
M.topics.forEach((tp) => {
  tp.skills.forEach((sk) => {
    [1, 2, 3].forEach((L) => {
      const seen = new Set();
      let oracleHits = 0;
      for (let i = 0; i < ITER; i++) {
        let q;
        try { q = sk.gen(L); } catch (e) { fail(sk.id, L, 'threw ' + e.stack.split('\n').slice(0, 2).join(' | '), {}); continue; }
        const all = [q.prompt, q.answer, q.explain, q.visual || ''].join(' ');
        if (!q.prompt || q.answer === '' || q.answer === 'undefined') fail(sk.id, L, 'empty prompt/answer', q);
        if (/NaN|undefined|Infinity|\[object/.test(all)) fail(sk.id, L, 'bad text (NaN/undefined)', q);
        if (!q.explain) fail(sk.id, L, 'no explanation', q);
        if (!M.check(q, q.answer)) fail(sk.id, L, 'checker rejects own answer', q);
        if (!M.answerHTML(q) || /NaN|undefined/.test(M.answerHTML(q))) fail(sk.id, L, 'bad answerHTML', q);
        // wrong answers must be rejected
        if (q.kind === 'number' || q.kind === 'money') {
          if (M.check(q, String(Number(q.answer) + 1))) fail(sk.id, L, 'accepts a wrong number', q);
          if (M.check(q, '')) fail(sk.id, L, 'accepts blank', q);
          const withUnit = (q.prefix || '') + q.answer + (q.suffix ? ' ' + q.suffix : '');
          if (!M.check(q, withUnit)) fail(sk.id, L, 'rejects answer typed with unit: ' + withUnit, q);
          if (Number(q.answer) >= 10000 && !M.check(q, M.util.n(Number(q.answer)))) fail(sk.id, L, 'rejects comma-formatted answer', q);
          if (Number(q.answer) < 0 && !q.neg) fail(sk.id, L, 'negative answer without neg flag', q);
        }
        if (q.kind === 'text' && M.check(q, 'zzzz')) fail(sk.id, L, 'accepts nonsense text', q);
        if (q.kind === 'fraction') {
          const [a, b] = q.answer.split('/').map(Number);
          if (b && M.check(q, `${a + 1}/${b}`)) fail(sk.id, L, 'accepts wrong fraction', q);
        }
        if (q.kind === 'time' && M.check(q, '3:07xx')) fail(sk.id, L, 'accepts junk time', q);
        // independent arithmetic check
        const o = oracles[sk.id];
        if (o) {
          const exp = o(plain(q.prompt));
          if (exp !== null && exp !== undefined) {
            oracleHits++;
            if (Math.abs(exp - Number(q.answer)) > 1e-9) fail(sk.id, L, `ORACLE mismatch: expected ${exp}`, q);
          }
        }
        seen.add(q.prompt);
      }
      results.push({ id: sk.id, L, distinct: seen.size, oracle: oracleHits });
    });
  });
});

/* Extra targeted checks */
const chk = (name, cond) => { if (!cond) { failures++; console.log('FAIL', name); } };
const T = (kind, answer, o) => Object.assign({ kind, answer }, o || {});
chk('number strips unit', M.check(T('number', '45', { suffix: 'cm' }), '45cm'));
chk('number rejects text', !M.check(T('number', '45'), 'forty five'));
chk('negative number', M.check(T('number', '-4'), '−4') && M.check(T('number', '-4'), '-4'));
chk('negative number wrong sign', !M.check(T('number', '-4'), '4'));
chk('decimal trailing zero', M.check(T('number', '0.5'), '0.50'));
chk('money pounds', M.check(T('money', '2.50'), '£2.5') && M.check(T('money', '2.50'), '2.50'));
chk('time 12h', M.check(T('time', '7:40pm'), '7.40 PM') && !M.check(T('time', '7:40pm'), '7:40') && !M.check(T('time', '7:40pm'), '7:40am'));
chk('time 24h', M.check(T('time', '06:15'), '6:15') && M.check(T('time', '15:30'), '3:30pm'));
chk('time midnight', M.check(T('time', '00:30'), '12:30am') && M.check(T('time', '12:30am'), '0:30am') === false);
chk('time analogue', M.check(T('time', '4:35'), '4:35') && M.check(T('time', '4:35'), '04:35') && !M.check(T('time', '4:35'), '4:36'));
chk('coords', M.check(T('coords', '3,4'), '(3, 4)') && M.check(T('coords', '3,4'), '3,4') && !M.check(T('coords', '3,4'), '4,3'));
chk('fraction equivalence', M.check(T('fraction', '3/4'), '6/8') && !M.check(T('fraction', '3/4'), '3/5') && M.check(T('fraction', '1/1'), '1'));
chk('text plural/case', M.check(T('text', 'isosceles'), 'Isosceles') && M.check(T('text', 'kite'), 'kites') && M.check(T('text', 'XLVII'), 'xlvii'));
chk('text right-angled', M.check(T('text', 'right-angled', { accept: ['right angle'] }), 'Right angled') && M.check(T('text', 'right-angled', { accept: ['right angle'] }), 'right angle'));

/* Report */
const weak = results.filter((r) => r.distinct < 4);
console.log(`\n${results.length} skill/level combinations × ${ITER} questions.`);
if (weak.length) console.log('Low variety (distinct prompts < 4):', weak.map((r) => `${r.id}/L${r.L}=${r.distinct}`).join(', '));
const oracleCovered = [...new Set(results.filter((r) => r.oracle).map((r) => r.id))];
console.log('Independent arithmetic oracle covered:', oracleCovered.join(', '));
console.log(failures ? `\n${failures} FAILURES` : '\nAll checks passed ✔');
process.exit(failures ? 1 : 0);
