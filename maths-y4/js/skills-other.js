/* Question generators, part 2: measurement, geometry, statistics. */
(function (root) {
  'use strict';
  const M = root.Maths, U = M.util, V = M.visuals, Q = M.Q;
  const n = U.n, rnd = U.rnd, pick = U.pick, box = U.box;
  const topic = (id, title, icon, color, blurb, skills) => M.topics.push({ id, title, icon, color, blurb, skills });
  const mm2 = (m) => String(m).padStart(2, '0');
  const an = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const andList = (arr) => arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];

  /* ---------- time helpers (minutes from midnight) ---------- */
  const fmt12 = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${h % 12 || 12}:${mm2(m)}${h >= 12 ? 'pm' : 'am'}`; };
  const fmt24 = (min) => `${mm2(Math.floor(min / 60))}:${mm2(min % 60)}`;

  /* =====================  MEASUREMENT  ===================== */
  function msMoney(L) {
    const p5 = (lo, hi) => rnd(lo / 5, hi / 5) * 5;
    const kinds = L === 1 ? ['topence', 'topounds', 'addwhole'] : L === 2 ? ['topounds', 'total', 'change'] : ['total3', 'change', 'times', 'change'];
    const k = pick(kinds);
    if (k === 'topence') { const p = p5(105, 995); return Q(`How many pence is <b>${U.gbp(p)}</b>?`, p, { suffix: 'p', explain: `£1 = 100p. ${U.gbp(p)} = ${Math.floor(p / 100)} × 100p + ${p % 100}p = <b>${p}p</b>.` }); }
    if (k === 'topounds') { const p = p5(105, 995); return Q(`Write <b>${p}p</b> in pounds.`, U.pence2(p), { kind: 'money', explain: `${p}p = ${Math.floor(p / 100)} pounds and ${p % 100} pence = <b>£${U.pence2(p)}</b>.` }); }
    if (k === 'addwhole') { const a = rnd(2, 9), b = rnd(2, 9); const pa = a * 100 + p5(5, 95), pb = b * 100; return Q(`A book costs <b>${U.gbp(pa)}</b> and a pen costs <b>${U.gbp(pb)}</b>. How much altogether?`, U.pence2(pa + pb), { kind: 'money', explain: `${U.gbp(pa)} + ${U.gbp(pb)} = <b>£${U.pence2(pa + pb)}</b>.` }); }
    if (k === 'total') { const a = p5(105, 695), b = p5(105, 695); return Q(`A hat costs <b>${U.gbp(a)}</b> and a scarf costs <b>${U.gbp(b)}</b>. How much do they cost altogether?`, U.pence2(a + b), { kind: 'money', explain: `${a}p + ${b}p = ${a + b}p = <b>£${U.pence2(a + b)}</b>.` }); }
    if (k === 'total3') { const a = p5(105, 495), b = p5(105, 495), c = p5(105, 495); return Q(`Three items cost <b>${U.gbp(a)}</b>, <b>${U.gbp(b)}</b> and <b>${U.gbp(c)}</b>. What is the total cost?`, U.pence2(a + b + c), { kind: 'money', explain: `${a}p + ${b}p + ${c}p = ${a + b + c}p = <b>£${U.pence2(a + b + c)}</b>.` }); }
    if (k === 'change') { const pay = pick([500, 1000, 2000]), cost = p5(105, pay - 105); return Q(`Something costs <b>${U.gbp(cost)}</b>. You pay with <b>${U.gbp(pay)}</b>. How much change do you get?`, U.pence2(pay - cost), { kind: 'money', explain: `${U.gbp(pay)} − ${U.gbp(cost)}: ${pay}p − ${cost}p = ${pay - cost}p = <b>£${U.pence2(pay - cost)}</b>.` }); }
    const c = p5(25, 195), t = rnd(3, 9);
    return Q(`One pencil costs <b>${c}p</b>. How much do <b>${t}</b> pencils cost?`, U.pence2(c * t), { kind: 'money', explain: `${t} × ${c}p = ${c * t}p = <b>£${U.pence2(c * t)}</b>.` });
  }

  function msClock(L) {
    const h = rnd(1, 12);
    const m = L === 1 ? pick([0, 15, 30, 45]) : L === 2 ? rnd(0, 11) * 5 : rnd(0, 59);
    const roman = L === 3 && U.chance(0.5);
    const ans = `${h}:${mm2(m)}`;
    const note = m === 0 ? `The minute hand points to 12, so it is ${h} o'clock.`
      : m <= 30 ? `The minute hand shows ${m} minutes past ${h}.`
        : `The minute hand shows ${60 - m} minutes to ${h % 12 + 1}, which is ${m} minutes past ${h}.`;
    return Q(`What time does the clock show? Write it as a digital time.`, ans, {
      kind: 'time', hint: 'Type the time like 4:35', visual: V.clock(h, m, roman),
      explain: `${note} The digital time is <b>${ans}</b>.<br><small>(Count the minutes in 5s round the clock, then in 1s.)</small>`,
    });
  }

  function msClock24(L) {
    const dir = L === 1 ? '12to24' : pick(['12to24', '24to12']);
    const mins = L === 1 ? pick([0, 15, 30, 45]) : rnd(0, 11) * 5;
    if (dir === '12to24') {
      let h = rnd(1, 11), ap = 'pm';
      if (L === 3) { ap = pick(['am', 'pm']); h = rnd(1, 12); }
      const total = ((h % 12) + (ap === 'pm' ? 12 : 0)) * 60 + mins;
      return Q(`Write <b>${h}:${mm2(mins)}${ap}</b> in 24-hour time.`, fmt24(total), {
        kind: 'time', hint: 'Type the time like 15:30',
        explain: ap === 'pm' && h !== 12 ? `For pm times, add 12 to the hour: ${h} + 12 = ${h + 12}. Answer: <b>${fmt24(total)}</b>.`
          : h === 12 && ap === 'am' ? `12 o'clock just after midnight is 00 in 24-hour time. Answer: <b>${fmt24(total)}</b>.`
            : ap === 'pm' ? `12 noon stays 12 in 24-hour time. Answer: <b>${fmt24(total)}</b>.`
              : `am times stay the same (with a zero in front if needed). Answer: <b>${fmt24(total)}</b>.`,
      });
    }
    const total = (L === 2 ? rnd(13, 23) : rnd(0, 23)) * 60 + mins;
    return Q(`Write <b>${fmt24(total)}</b> in 12-hour time. Use am or pm.`, fmt12(total), {
      kind: 'time', hint: 'Type the time like 7:40pm',
      explain: total >= 13 * 60 ? `Take 12 away from the hour: ${Math.floor(total / 60)} − 12 = ${Math.floor(total / 60) - 12}, and it is pm. Answer: <b>${fmt12(total)}</b>.`
        : total < 60 ? `00:xx is just after midnight, so it is 12:${mm2(total % 60)}am. Answer: <b>${fmt12(total)}</b>.`
          : total < 720 ? `Morning times stay the same, and they are am. Answer: <b>${fmt12(total)}</b>.`
            : `12:xx is just after midday, so it is pm. Answer: <b>${fmt12(total)}</b>.`,
    });
  }

  const SING = { hours: 'hour', minutes: 'minute', seconds: 'second', days: 'day', weeks: 'week', months: 'month', years: 'year' };
  function msTimeUnits(L) {
    const defs = [['hours', 'minutes', 60, 1, 3], ['minutes', 'seconds', 60, 1, 3], ['weeks', 'days', 7, 1, 4]];
    if (L >= 2) defs.push(['days', 'hours', 24, 2, 4], ['years', 'months', 12, 2, 6]);
    const [from, to, f, lo, hi] = pick(defs);
    const v = rnd(lo, L === 1 ? hi : hi + 4);
    const unit = (x, u) => `${x} ${x === 1 ? SING[u] : u}`;
    if (L === 3 && U.chance(0.35)) {
      const h = rnd(1, 4), m = pick([10, 15, 20, 30, 45]);
      return Q(`How many minutes is <b>${unit(h, 'hours')} ${unit(m, 'minutes')}</b>?`, h * 60 + m, { suffix: 'minutes', explain: `${h} × 60 = ${h * 60}, then add ${m}: <b>${h * 60 + m}</b> minutes.` });
    }
    if (L === 3 && U.chance(0.5))
      return Q(`<b>${unit(v * f, to)}</b> is how many ${from}?`, v, { suffix: from, explain: `1 ${SING[from]} = ${f} ${to}. ${v * f} ÷ ${f} = <b>${v}</b>.` });
    return Q(`How many ${to} are there in <b>${unit(v, from)}</b>?`, v * f, { suffix: to, explain: `1 ${SING[from]} = ${f} ${to}, so ${v} × ${f} = <b>${v * f}</b>.` });
  }

  function msDuration(L) {
    const step = L === 1 ? 30 : L === 2 ? 15 : 5;
    const start = rnd(8 * 60 / step, 17 * 60 / step) * step;
    const durs = L === 1 ? [30, 60, 90, 120] : L === 2 ? [15, 30, 45, 60, 75, 90, 120, 135] : [35, 55, 70, 85, 95, 110, 130, 145, 160];
    const dur = pick(durs);
    const durText = dur >= 60 ? `${Math.floor(dur / 60)} hour${Math.floor(dur / 60) > 1 ? 's' : ''}${dur % 60 ? ` ${dur % 60} minutes` : ''}` : `${dur} minutes`;
    if (L >= 2 && U.chance(0.35)) {
      return Q(`How many minutes are there from <b>${fmt12(start)}</b> to <b>${fmt12(start + dur)}</b>?`, dur, {
        suffix: 'minutes', explain: `Count on in chunks: ${durText} = <b>${dur} minutes</b>.`,
      });
    }
    const thing = pick(['A film', 'A lesson', 'A football match', 'A swimming session']);
    return Q(`${thing} starts at <b>${fmt12(start)}</b> and lasts <b>${durText}</b>. What time does it finish?`, fmt12(start + dur), {
      kind: 'time', hint: 'Type the time like 3:45pm',
      explain: `Start at ${fmt12(start)} and add ${durText}. Count on in hours first, then minutes: <b>${fmt12(start + dur)}</b>.`,
    });
  }

  const CONV = [['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['kg', 'g', 1000], ['litres', 'ml', 1000]];
  function msConvert(L) {
    const [big, small, f] = pick(L === 1 ? CONV.slice(0, 2).concat([CONV[3]]) : CONV);
    const down = U.chance(0.55);
    const half = L === 3 && U.chance(0.6);
    const k = rnd(1, 9) + (half ? 0.5 : 0);
    if (down) return Q(`<b>${k} ${big}</b> = ? ${small}`, k * f, { suffix: small, explain: `1 ${big} = ${f} ${small}, so ${k} × ${f} = <b>${k * f} ${small}</b>.` });
    return Q(`<b>${n(k * f)} ${small}</b> = ? ${big}`, k, { suffix: big, explain: `1 ${big} = ${f} ${small}, so ${n(k * f)} ÷ ${f} = <b>${k} ${big}</b>.` });
  }

  function msPerimeter(L) {
    if (L === 1) {
      const l = rnd(3, 12), w = rnd(2, l - 1);
      return Q(`What is the <b>perimeter</b> of this rectangle?`, 2 * (l + w), { suffix: 'cm', visual: V.rect(l, w), explain: `Perimeter is the distance all the way round: ${l} + ${w} + ${l} + ${w} = <b>${2 * (l + w)} cm</b>.` });
    }
    if (L === 2) {
      if (U.chance(0.35)) { const s = rnd(3, 15); return Q(`A square has sides of <b>${s} cm</b>. What is its perimeter?`, 4 * s, { suffix: 'cm', explain: `A square has 4 equal sides: 4 × ${s} = <b>${4 * s} cm</b>.` }); }
      const W = rnd(6, 12), H = rnd(5, 10), w1 = rnd(2, W - 2), h1 = rnd(2, H - 2);
      return Q(`What is the <b>perimeter</b> of this shape?`, 2 * (W + H), { suffix: 'cm', visual: V.lshape({ W, H, w1, h1 }), explain: `Add every side: ${W} + ${h1} + ${W - w1} + ${H - h1} + ${w1} + ${H} = <b>${2 * (W + H)} cm</b>.<br><small>(Shortcut: the perimeter equals 2 × (${W} + ${H}).)</small>` });
    }
    if (U.chance(0.5)) {
      const l = rnd(6, 14), w = rnd(3, l - 1), P = 2 * (l + w);
      return Q(`A rectangle has a perimeter of <b>${P} cm</b> and a length of <b>${l} cm</b>. What is its width?`, w, { suffix: 'cm', explain: `Half the perimeter is ${P} ÷ 2 = ${P / 2} (length + width). ${P / 2} − ${l} = <b>${w} cm</b>.` });
    }
    const W = rnd(7, 14), H = rnd(6, 11), w1 = rnd(2, W - 3), h1 = rnd(2, H - 3);
    return Q(`What is the <b>perimeter</b> of this shape? <small>(Not every side is labelled.)</small>`, 2 * (W + H), {
      suffix: 'cm', visual: V.lshape({ W, H, w1, h1 }, { show: [true, true, false, false, true, true] }),
      explain: `The two missing sides can be worked out: the missing bottom-right horizontal is ${W} − ${w1} = ${W - w1} and the missing vertical is ${H} − ${h1} = ${H - h1}.<br>Add all six sides: <b>${2 * (W + H)} cm</b>.`,
    });
  }

  function msArea(L) {
    if (L === 3) {
      if (U.chance(0.35)) { const l = rnd(4, 12), w = rnd(3, l - 1); return Q(`A rectangle has an area of <b>${l * w} cm²</b> and a length of <b>${l} cm</b>. What is its width?`, w, { suffix: 'cm', explain: `Area = length × width, so width = ${l * w} ÷ ${l} = <b>${w} cm</b>.` }); }
      const l = rnd(5, 14), w = rnd(3, l - 1);
      return Q(`What is the <b>area</b> of this rectangle?`, l * w, { suffix: 'cm²', visual: V.rect(l, w), hint: 'Area is measured in square centimetres', explain: `Area = length × width = ${l} × ${w} = <b>${l * w} cm²</b>.` });
    }
    const cells = new Set(); let cols, rows;
    if (L === 1) {
      const w = rnd(2, 6), h = rnd(2, 4); cols = w; rows = h;
      for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) cells.add(x + ',' + y);
    } else {
      const W = rnd(4, 7), H = rnd(4, 6), w1 = rnd(2, W - 1), h1 = rnd(2, H - 1); cols = W; rows = H;
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (y >= H - h1 || x < w1) cells.add(x + ',' + y);
    }
    return Q(`Each square is <b>1 cm²</b>. What is the <b>area</b> of the shaded shape?`, cells.size, {
      suffix: 'cm²', visual: V.gridShape(cells, cols, rows),
      explain: L === 1 ? `Count the squares (or multiply the rows by columns): ${cols} × ${rows} = <b>${cells.size} cm²</b>.` : `Count the shaded squares, row by row. There are <b>${cells.size}</b> squares, so the area is ${cells.size} cm².`,
    });
  }

  topic('measure', 'Measurement', '📏', '#00b894', 'Money, time, length, mass, perimeter and area', [
    { id: 'ms-money', name: 'Money', gen: msMoney },
    { id: 'ms-clock', name: 'Telling the time (analogue)', gen: msClock },
    { id: 'ms-clock24', name: '12-hour and 24-hour time', gen: msClock24 },
    { id: 'ms-timeunits', name: 'Units of time', gen: msTimeUnits },
    { id: 'ms-duration', name: 'Time problems', gen: msDuration },
    { id: 'ms-convert', name: 'Converting units', gen: msConvert },
    { id: 'ms-perimeter', name: 'Perimeter', gen: msPerimeter },
    { id: 'ms-area', name: 'Area', gen: msArea },
  ]);

  /* =====================  GEOMETRY  ===================== */
  const POLY = { 3: 'triangle', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 10: 'decagon' };
  function geShapes(L) {
    const pool = L === 1 ? [3, 5, 6, 8] : L === 2 ? [3, 5, 6, 8, 7] : [3, 5, 6, 7, 8, 10];
    const sides = pick(pool), name = POLY[sides];
    const kind = pick(L === 1 ? ['count', 'name'] : L === 2 ? ['count', 'name', 'vertices'] : ['name', 'vertices', 'perim']);
    if (kind === 'count') return Q(`How many sides does a <b>${name}</b> have?`, sides, { explain: `A ${name} has <b>${sides}</b> straight sides.` });
    if (kind === 'vertices') return Q(`How many vertices (corners) does a <b>${name}</b> have?`, sides, { explain: `A shape has the same number of vertices as sides. A ${name} has <b>${sides}</b> vertices.` });
    if (kind === 'perim') { const s = rnd(2, 9); return Q(`A regular ${name} has <b>${sides}</b> equal sides, each <b>${s} cm</b> long. What is its perimeter?`, sides * s, { suffix: 'cm', explain: `${sides} × ${s} = <b>${sides * s} cm</b>.` }); }
    return Q(`What is the name of a 2D shape with <b>${sides}</b> straight sides?`, name, { kind: 'text', accept: sides === 7 ? ['septagon'] : [], hint: 'Type the shape name', explain: `A shape with ${sides} sides is a <b>${name}</b>.` });
  }

  function geTriangles(L) {
    const v = pick(L === 1 ? ['equi', 'iso', 'scal'] : ['equi', 'iso', 'scal', 'right', 'anglesEq', 'anglesTwo']);
    const text = { equi: 'equilateral', iso: 'isosceles', scal: 'scalene', right: 'right-angled', anglesEq: 'equilateral', anglesTwo: 'isosceles' };
    let prompt, explain;
    if (v === 'equi') { const s = rnd(2, 12); prompt = `A triangle has sides of <b>${s} cm, ${s} cm</b> and <b>${s} cm</b>.`; explain = 'All three sides are equal, so it is <b>equilateral</b>.'; }
    else if (v === 'iso') { const a = rnd(4, 12); let b; do { b = rnd(2, 2 * a - 1); } while (b === a); prompt = `A triangle has sides of <b>${andList(U.shuffle([a, a, b]).map((x) => x + ' cm'))}</b>.`; explain = 'Exactly two sides are equal, so it is <b>isosceles</b>.'; }
    else if (v === 'scal') { let t; do { t = U.sample([3, 4, 5, 6, 7, 8, 9, 10, 11], 3).sort((x, y) => x - y); } while (t[0] + t[1] <= t[2] || (t[0] ** 2 + t[1] ** 2 === t[2] ** 2)); prompt = `A triangle has sides of <b>${andList(t.map((x) => x + ' cm'))}</b>.`; explain = 'All three sides are different, so it is <b>scalene</b>.'; }
    else if (v === 'right') { prompt = `A triangle has <b>one angle of 90°</b> (a right angle).`; explain = 'A triangle with a right angle is <b>right-angled</b>.'; }
    else if (v === 'anglesEq') { prompt = `All three angles of a triangle are <b>equal</b>.`; explain = 'Equal angles mean equal sides: it is <b>equilateral</b>.'; }
    else { prompt = `A triangle has <b>exactly two equal angles</b>.`; explain = 'Two equal angles mean two equal sides: it is <b>isosceles</b>.'; }
    return Q(`${prompt}<br>What type of triangle is it?`, text[v], {
      kind: 'text', hint: 'equilateral, isosceles, scalene or right-angled',
      accept: v === 'right' ? ['right angled', 'right angle', 'right-angle triangle', 'right', 'right-angled triangle', 'right angled triangle'] : [], explain,
    });
  }

  const QUADS = {
    square: ['A quadrilateral with <b>4 equal sides</b> and <b>4 right angles</b>.', 1],
    rectangle: ['A quadrilateral with <b>4 right angles</b> where opposite sides are equal but <b>not all sides are equal</b>.', 1],
    rhombus: ['A quadrilateral with <b>4 equal sides</b> but <b>no right angles</b> (it looks like a squashed square).', 2],
    parallelogram: ['A quadrilateral with <b>2 pairs of parallel sides</b>, opposite sides equal, <b>no right angles</b> and sides that are not all equal.', 2],
    trapezium: ['A quadrilateral with <b>exactly 1 pair of parallel sides</b>.', 3],
    kite: ['A quadrilateral with <b>2 pairs of equal sides</b> that are next to each other, and <b>no parallel sides</b>.', 3],
  };
  function geQuads(L) {
    const names = Object.keys(QUADS).filter((k) => QUADS[k][1] <= L);
    const name = pick(names);
    return Q(`${QUADS[name][0]}<br>What is its name?`, name, { kind: 'text', hint: 'Type the shape name', explain: `That describes a <b>${name}</b>.` });
  }

  function geAngles(L) {
    const kinds = L === 1 ? ['viz', 'deg'] : L === 2 ? ['viz', 'deg', 'viz', 'turns'] : ['deg', 'turns', 'deg-facts', 'viz'];
    const k = pick(kinds);
    const classify = (d) => (d < 90 ? 'acute' : d === 90 ? 'right' : d < 180 ? 'obtuse' : 'straight');
    const acc = (a) => (a === 'right' ? ['right angle', 'right angled'] : a === 'straight' ? ['straight line', 'straight angle'] : []);
    const why = { acute: 'smaller than a right angle (less than 90°)', right: 'exactly a quarter turn (90°)', obtuse: 'bigger than a right angle but smaller than a straight line (between 90° and 180°)', straight: 'a straight line (180°)' };
    if (k === 'viz') {
      const d = pick(L === 1 ? [30, 45, 60, 90, 120, 135, 150] : [20, 40, 70, 90, 110, 140, 165, 180]);
      const a = classify(d);
      return Q(`Is this angle <b>acute</b>, <b>right</b>, ${L >= 2 ? '<b>obtuse</b> or <b>straight</b>' : 'or <b>obtuse</b>'}?`, a, { kind: 'text', accept: acc(a), hint: 'Type acute, right, obtuse or straight', visual: V.angle(d), explain: `It is <b>${a}</b>: ${why[a]}.` });
    }
    if (k === 'deg') {
      const d = pick([25, 40, 55, 75, 90, 100, 115, 130, 160, 170, 180].filter((x) => L >= 2 || x !== 180));
      const a = classify(d);
      return Q(`An angle measures <b>${d}°</b>. Is it <b>acute</b>, <b>right</b>, ${L >= 2 ? '<b>obtuse</b> or <b>straight</b>' : 'or <b>obtuse</b>'}?`, a, { kind: 'text', accept: acc(a), hint: 'Type acute, right, obtuse or straight', explain: `${d}° is <b>${a}</b>: ${why[a]}.` });
    }
    if (k === 'turns') {
      const t = pick([['a half turn', 2], ['a full turn', 4], ['a quarter turn', 1], ['three quarters of a turn', 3]]);
      return Q(`How many right angles make <b>${t[0]}</b>?`, t[1], { explain: `A full turn is 4 right angles, so ${t[0]} is <b>${t[1]}</b> right angle${t[1] > 1 ? 's' : ''}.` });
    }
    const t = pick([['a right angle', 90], ['a straight line', 180], ['a full turn', 360]]);
    return Q(`How many degrees are there in <b>${t[0]}</b>?`, t[1], { suffix: '°', explain: `${t[0][0].toUpperCase() + t[0].slice(1)} is <b>${t[1]}°</b>.` });
  }

  const LETTERS = { 1: ['A', 'B', 'C', 'D', 'E', 'K', 'M', 'T', 'U', 'V', 'W', 'Y'], 2: ['H', 'I', 'O', 'X'], 0: ['F', 'G', 'J', 'L', 'N', 'P', 'R', 'S', 'Z'] };
  const SHAPES = [['square', 4, 1], ['rectangle', 2, 1], ['equilateral triangle', 3, 1], ['regular pentagon', 5, 2], ['regular hexagon', 6, 2], ['isosceles triangle', 1, 2], ['scalene triangle', 0, 2], ['rhombus', 2, 3], ['kite', 1, 3], ['parallelogram', 0, 3]];
  function geSymmetry(L) {
    if (L === 1 || U.chance(0.45)) {
      const lines = pick(L === 1 ? [1, 2, 0] : [1, 2, 0, 1]);
      const letter = pick(LETTERS[lines]);
      return Q(`How many lines of symmetry does the capital letter <span class="bigletter">${letter}</span> have?`, lines, { explain: `Imagine folding ${letter} so both halves match. It has <b>${lines}</b> line${lines === 1 ? '' : 's'} of symmetry.` });
    }
    const pool = SHAPES.filter((s) => s[2] <= L);
    const [name, lines] = pick(pool);
    return Q(`How many lines of symmetry does ${an(name)} have?`.replace(name, `<b>${name}</b>`), lines, { explain: `${an(name)[0].toUpperCase() + an(name).slice(1)} has <b>${lines}</b> line${lines === 1 ? '' : 's'} of symmetry.` });
  }

  function geCoords(L) {
    const N = L === 1 ? 6 : L === 2 ? 8 : 10;
    const hint = 'Type like 3,4 (across first, then up)';
    const letters = ['A', 'B', 'C'];
    if (L === 1 || U.chance(0.4)) {
      const pts = [];
      while (pts.length < (L === 1 ? 2 : 3)) { const p = { x: rnd(1, N), y: rnd(1, N) }; if (!pts.some((q) => q.x === p.x || q.y === p.y)) pts.push(p); }
      pts.forEach((p, i) => (p.label = letters[i]));
      const t = pick(pts);
      return Q(`What are the coordinates of point <b>${t.label}</b>?`, `${t.x},${t.y}`, { kind: 'coords', hint, visual: V.coordGrid(N, pts), explain: `Go <b>across</b> to ${t.x} first, then <b>up</b> to ${t.y}. So ${t.label} is at <b>(${t.x}, ${t.y})</b>.` });
    }
    if (L === 3 && U.chance(0.4)) {
      const x1 = rnd(1, 4), y1 = rnd(1, 4), x2 = rnd(x1 + 2, N - 1), y2 = rnd(y1 + 2, N - 1);
      const pts = [{ x: x1, y: y1, label: 'A' }, { x: x2, y: y1, label: 'B' }, { x: x2, y: y2, label: 'C' }];
      return Q(`<b>A, B</b> and <b>C</b> are three corners of a rectangle. What are the coordinates of the fourth corner, <b>D</b>?`, `${x1},${y2}`, {
        kind: 'coords', hint, visual: V.coordGrid(N, pts, { poly: [[x1, y1], [x2, y1], [x2, y2]] }),
        explain: `D is directly above A and level with C. So it has the same x as A (${x1}) and the same y as C (${y2}): <b>(${x1}, ${y2})</b>.`,
      });
    }
    let dx, dy;
    do { dx = L === 2 ? rnd(1, 4) : rnd(-4, 4); dy = L === 2 ? rnd(1, 4) : rnd(-4, 4); } while (dx === 0 && dy === 0);
    const x = rnd(Math.max(1, 1 - Math.min(dx, 0)), Math.min(N - 1, N - Math.max(dx, 0))), y = rnd(Math.max(1, 1 - Math.min(dy, 0)), Math.min(N - 1, N - Math.max(dy, 0)));
    const mv = [];
    if (dx) mv.push(`${Math.abs(dx)} square${Math.abs(dx) > 1 ? 's' : ''} ${dx > 0 ? 'right' : 'left'}`);
    if (dy) mv.push(`${Math.abs(dy)} square${Math.abs(dy) > 1 ? 's' : ''} ${dy > 0 ? 'up' : 'down'}`);
    return Q(`Point <b>A</b> is at <b>(${x}, ${y})</b>. It moves <b>${mv.join(' and ')}</b>. What are its new coordinates?`, `${x + dx},${y + dy}`, {
      kind: 'coords', hint, visual: V.coordGrid(N, [{ x, y, label: 'A' }]),
      explain: `Moving right/left changes the first number (x); moving up/down changes the second (y).<br>New x: ${x} ${dx >= 0 ? '+' : '−'} ${Math.abs(dx)} = ${x + dx}. New y: ${y} ${dy >= 0 ? '+' : '−'} ${Math.abs(dy)} = ${y + dy}. Answer: <b>(${x + dx}, ${y + dy})</b>`,
    });
  }

  topic('geometry', 'Geometry', '🔺', '#e84393', 'Shapes, triangles, quadrilaterals, angles, symmetry and coordinates', [
    { id: 'ge-shapes', name: '2D shapes and their names', gen: geShapes },
    { id: 'ge-triangles', name: 'Types of triangle', gen: geTriangles },
    { id: 'ge-quads', name: 'Quadrilaterals', gen: geQuads },
    { id: 'ge-angles', name: 'Angles', gen: geAngles },
    { id: 'ge-symmetry', name: 'Lines of symmetry', gen: geSymmetry },
    { id: 'ge-coords', name: 'Coordinates and translation', gen: geCoords },
  ]);

  /* =====================  STATISTICS  ===================== */
  const THEMES = [
    { title: 'Favourite fruit', cats: ['Apple', 'Banana', 'Grapes', 'Orange', 'Pear'], who: 'children', verb: 'chose' },
    { title: 'Favourite pet', cats: ['Dog', 'Cat', 'Rabbit', 'Fish', 'Hamster'], who: 'children', verb: 'chose' },
    { title: 'Favourite sport', cats: ['Football', 'Swimming', 'Tennis', 'Cricket', 'Netball'], who: 'children', verb: 'chose' },
    { title: 'Favourite way to travel', cats: ['Walk', 'Bus', 'Car', 'Bike', 'Scooter'], who: 'children', verb: 'chose' },
  ];
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  function stTable(L) {
    const th = pick(THEMES), k = L === 1 ? 4 : 5;
    const cats = U.sample(th.cats, k);
    const hi = L === 1 ? 15 : L === 2 ? 30 : 45;
    let vals, g = 0;
    do { vals = cats.map(() => rnd(3, hi)); } while (new Set(vals).size < k && g++ < 50);
    const table = V.table([th.title, 'Number of children'], cats.map((c, i) => [c, vals[i]]));
    const idx = U.shuffle([...cats.keys()]);
    const [a, b] = [idx[0], idx[1]];
    const kinds = L === 1 ? ['read', 'read', 'most'] : L === 2 ? ['read', 'diff', 'total2', 'most', 'least'] : ['diff', 'total2', 'totalAll', 'both-diff'];
    const kd = pick(kinds);
    let prompt, ans, explain, opts = {};
    if (kd === 'read') { prompt = `How many children chose <b>${cats[a]}</b>?`; ans = vals[a]; explain = `Read along the row for ${cats[a]}: <b>${vals[a]}</b>.`; }
    else if (kd === 'most') { const m = vals.indexOf(Math.max(...vals)); prompt = `Which was the <b>most popular</b>?`; ans = cats[m]; opts = { kind: 'text', hint: 'Type the name' }; explain = `The biggest number is ${vals[m]}, for <b>${cats[m]}</b>.`; }
    else if (kd === 'least') { const m = vals.indexOf(Math.min(...vals)); prompt = `Which was the <b>least popular</b>?`; ans = cats[m]; opts = { kind: 'text', hint: 'Type the name' }; explain = `The smallest number is ${vals[m]}, for <b>${cats[m]}</b>.`; }
    else if (kd === 'diff') { const [hiI, loI] = vals[a] > vals[b] ? [a, b] : [b, a]; prompt = `How many <b>more</b> children chose <b>${cats[hiI]}</b> than <b>${cats[loI]}</b>?`; ans = vals[hiI] - vals[loI]; explain = `${vals[hiI]} − ${vals[loI]} = <b>${ans}</b>.`; }
    else if (kd === 'total2') { prompt = `How many children chose <b>${cats[a]}</b> or <b>${cats[b]}</b> altogether?`; ans = vals[a] + vals[b]; explain = `${vals[a]} + ${vals[b]} = <b>${ans}</b>.`; }
    else if (kd === 'totalAll') { prompt = `How many children took part in the survey altogether?`; ans = U.sum(vals); explain = `Add every number: ${vals.join(' + ')} = <b>${ans}</b>.`; }
    else { const m = vals.indexOf(Math.max(...vals)), l = vals.indexOf(Math.min(...vals)); prompt = `How many more children chose the <b>most popular</b> than the <b>least popular</b>?`; ans = vals[m] - vals[l]; explain = `Most: ${vals[m]} (${cats[m]}). Least: ${vals[l]} (${cats[l]}). ${vals[m]} − ${vals[l]} = <b>${ans}</b>.`; }
    return Q(prompt, ans, Object.assign({ visual: table, explain }, opts));
  }

  function stBar(L) {
    const th = pick(THEMES);
    const step = [2, 5, 10][L - 1];
    const unit = L === 3 ? step / 2 : step;
    const cats = th.cats.slice(0, 5);
    const vals = cats.map(() => unit * rnd(1, Math.floor((step * 6) / unit)));
    const items = cats.map((c, i) => ({ label: c, value: vals[i] }));
    const chart = V.barChart(items, { step, yTitle: 'Number of children', xTitle: th.title });
    const [a, b] = U.sample([0, 1, 2, 3, 4], 2);
    const kd = pick(L === 1 ? ['read', 'read', 'diff'] : ['read', 'diff', 'total2']);
    const note = L === 3 ? ' Some bars finish halfway between two lines.' : '';
    if (kd === 'read') return Q(`How many children chose <b>${cats[a]}</b>?`, vals[a], { visual: chart, explain: `Find the top of the ${cats[a]} bar and read across to the scale: <b>${vals[a]}</b>.${note}` });
    if (kd === 'diff') { const [h, l] = vals[a] >= vals[b] ? [a, b] : [b, a]; if (vals[h] === vals[l]) return stBar(L); return Q(`How many <b>more</b> children chose <b>${cats[h]}</b> than <b>${cats[l]}</b>?`, vals[h] - vals[l], { visual: chart, explain: `${cats[h]} = ${vals[h]}, ${cats[l]} = ${vals[l]}. ${vals[h]} − ${vals[l]} = <b>${vals[h] - vals[l]}</b>.${note}` }); }
    return Q(`How many children chose <b>${cats[a]}</b> and <b>${cats[b]}</b> altogether?`, vals[a] + vals[b], { visual: chart, explain: `${cats[a]} = ${vals[a]}, ${cats[b]} = ${vals[b]}. ${vals[a]} + ${vals[b]} = <b>${vals[a] + vals[b]}</b>.${note}` });
  }

  function stPicto(L) {
    const per = L === 1 ? 2 : L === 2 ? pick([5, 10]) : pick([4, 10]);
    const half = L === 3;
    const th = pick(THEMES);
    const cats = th.cats.slice(0, 4);
    const counts = cats.map(() => per * rnd(1, 6) + (half && U.chance(0.5) ? per / 2 : 0));
    const chart = V.pictogram(cats.map((c, i) => ({ label: c, count: counts[i] })), per, 'children');
    const [a, b] = U.sample([0, 1, 2, 3], 2);
    const kd = pick(L === 1 ? ['read', 'read', 'total2'] : ['read', 'diff', 'total2']);
    if (kd === 'read') return Q(`How many children chose <b>${cats[a]}</b>?`, counts[a], { visual: chart, explain: `Count the symbols and multiply by ${per}${half ? ' (a half symbol is ' + per / 2 + ')' : ''}: <b>${counts[a]}</b>.` });
    if (kd === 'diff') { const [h, l] = counts[a] >= counts[b] ? [a, b] : [b, a]; if (counts[h] === counts[l]) return stPicto(L); return Q(`How many <b>more</b> children chose <b>${cats[h]}</b> than <b>${cats[l]}</b>?`, counts[h] - counts[l], { visual: chart, explain: `${cats[h]} = ${counts[h]}, ${cats[l]} = ${counts[l]}. ${counts[h]} − ${counts[l]} = <b>${counts[h] - counts[l]}</b>.` }); }
    return Q(`How many children chose <b>${cats[a]}</b> and <b>${cats[b]}</b> altogether?`, counts[a] + counts[b], { visual: chart, explain: `${cats[a]} = ${counts[a]}, ${cats[b]} = ${counts[b]}. Add: <b>${counts[a] + counts[b]}</b>.` });
  }

  function stLine(L) {
    const themes = [
      { labels: ['8am', '10am', '12 noon', '2pm', '4pm'], unit: '°C', y: 'Temperature (°C)', x: 'Time', noun: 'temperature', walk: true },
      { labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'], unit: 'cm', y: 'Height (cm)', x: 'Week', noun: 'height', walk: false },
    ];
    const t = pick(themes);
    const step = L === 1 ? 2 : 5;
    let v = t.walk ? rnd(2, 4) * step : rnd(1, 2) * step;
    const vals = [v];
    for (let i = 1; i < 5; i++) {
      v = t.walk ? Math.max(step, Math.min(6 * step, v + rnd(-1, 2) * step)) : v + rnd(1, 2) * step;
      vals.push(v);
    }
    const chart = V.lineGraph(t.labels, vals, { step, yTitle: t.y, xTitle: t.x });
    const a = rnd(0, 4);
    const kd = L === 1 ? 'read' : pick(['read', 'diff', 'diff']);
    if (kd === 'read') return Q(`What was the ${t.noun} at <b>${t.labels[a]}</b>?`, vals[a], { suffix: t.unit, visual: chart, explain: `Find ${t.labels[a]} along the bottom, go up to the point, then read across to the scale: <b>${vals[a]} ${t.unit}</b>.` });
    let b, g = 0;
    do { b = rnd(0, 4); } while ((b === a || vals[a] === vals[b]) && g++ < 40);
    if (vals[a] === vals[b]) return stLine(L);
    const [hi, lo] = vals[a] > vals[b] ? [a, b] : [b, a];
    return Q(`What is the <b>difference</b> in ${t.noun} between <b>${t.labels[lo]}</b> and <b>${t.labels[hi]}</b>?`, vals[hi] - vals[lo], { suffix: t.unit, visual: chart, explain: `At ${t.labels[hi]} it was ${vals[hi]} ${t.unit} and at ${t.labels[lo]} it was ${vals[lo]} ${t.unit}. ${vals[hi]} − ${vals[lo]} = <b>${vals[hi] - vals[lo]} ${t.unit}</b>.` });
  }

  topic('stats', 'Statistics', '📊', '#6ab04c', 'Tables, bar charts, pictograms and line graphs', [
    { id: 'st-table', name: 'Tables', gen: stTable },
    { id: 'st-bar', name: 'Bar charts', gen: stBar },
    { id: 'st-picto', name: 'Pictograms', gen: stPicto },
    { id: 'st-line', name: 'Line graphs', gen: stLine },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
