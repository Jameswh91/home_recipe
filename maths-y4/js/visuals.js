/* Visual helpers: inline SVG / HTML for clocks, shapes, charts and grids. */
(function (root) {
  'use strict';
  const M = (root.Maths = root.Maths || {});
  const U = M.util;
  const V = (M.visuals = {});
  const f = (x) => Math.round(x * 10) / 10;
  const svg = (cls, w, h, label, inner) =>
    `<svg class="viz ${cls}" viewBox="0 0 ${f(w)} ${f(h)}" role="img" aria-label="${label}">${inner}</svg>`;

  /* ----- Analogue clock ----- */
  V.clock = function (h, m, roman) {
    const R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    let s = '<circle cx="110" cy="110" r="104" class="clock-face"/>';
    for (let i = 0; i < 60; i++) {
      const a = (i * 6 * Math.PI) / 180, long = i % 5 === 0;
      const r1 = 100, r2 = long ? 91 : 95;
      s += `<line x1="${f(110 + r1 * Math.sin(a))}" y1="${f(110 - r1 * Math.cos(a))}" x2="${f(110 + r2 * Math.sin(a))}" y2="${f(110 - r2 * Math.cos(a))}" class="${long ? 'tick-l' : 'tick-s'}"/>`;
    }
    for (let k = 1; k <= 12; k++) {
      const a = (k * 30 * Math.PI) / 180;
      s += `<text x="${f(110 + 74 * Math.sin(a))}" y="${f(110 - 74 * Math.cos(a) + (roman ? 5 : 7))}" class="clock-num${roman ? ' roman' : ''}" text-anchor="middle">${roman ? R[k - 1] : k}</text>`;
    }
    const hand = (deg, len, cls) => {
      const a = (deg * Math.PI) / 180;
      return `<line x1="110" y1="110" x2="${f(110 + len * Math.sin(a))}" y2="${f(110 - len * Math.cos(a))}" class="${cls}"/>`;
    };
    s += hand((h % 12) * 30 + m * 0.5, 48, 'hand-h') + hand(m * 6, 74, 'hand-m') + '<circle cx="110" cy="110" r="5" class="hand-pin"/>';
    return svg('clock', 220, 220, 'An analogue clock', s);
  };

  /* ----- Fraction shaded: bar or pie. n of d parts shaded ----- */
  V.fraction = function (n, d, style) {
    const start = U.rnd(0, d - 1);
    const on = (i) => (i - start + d) % d < n;
    if (style === 'pie') {
      let s = '';
      const cx = 100, cy = 100, r = 90;
      for (let i = 0; i < d; i++) {
        const a0 = (i * 2 * Math.PI) / d, a1 = ((i + 1) * 2 * Math.PI) / d;
        const p = (a) => `${f(cx + r * Math.sin(a))} ${f(cy - r * Math.cos(a))}`;
        s += `<path d="M ${cx} ${cy} L ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)} Z" class="${on(i) ? 'part-on' : 'part-off'}"/>`;
      }
      return svg('pie', 200, 200, 'A shape divided into equal parts', s);
    }
    let s = '';
    const W = 320, w = W / d;
    for (let i = 0; i < d; i++) s += `<rect x="${f(i * w + 2)}" y="2" width="${f(w)}" height="56" class="${on(i) ? 'part-on' : 'part-off'}"/>`;
    return svg('bar-shape', W + 4, 60, 'A bar divided into equal parts', s);
  };

  /* ----- Rectangle with side labels ----- */
  V.rect = function (l, w, o) {
    o = o || {};
    const unit = o.unit || 'cm';
    const s = Math.min(230 / l, 120 / w);
    const W = l * s, H = w * s, x = 58, y = 30;
    let t = `<rect x="${x}" y="${y}" width="${f(W)}" height="${f(H)}" class="shape-fill"/>`;
    if (!o.hideL) t += `<text x="${f(x + W / 2)}" y="${y - 9}" text-anchor="middle" class="dim">${l} ${unit}</text>`;
    if (!o.hideW) t += `<text x="${x - 8}" y="${f(y + H / 2 + 5)}" text-anchor="end" class="dim">${w} ${unit}</text>`;
    return svg('rect', x + W + 24, y + H + 14, 'A rectangle with side lengths', t);
  };

  /* ----- L-shape (rectilinear). d = {W,H,w1,h1}; show = 6 booleans:
         bottom, right-lower, inner-horizontal, inner-vertical, top, left ----- */
  V.lshape = function (d, o) {
    o = o || {};
    const unit = o.unit || 'cm';
    const show = o.show || [true, true, true, true, true, true];
    const s = Math.min(220 / d.W, 160 / d.H), P = 50;
    const X = (x) => f(P + x * s), Y = (y) => f(P + (d.H - y) * s);
    const pts = [[0, 0], [d.W, 0], [d.W, d.h1], [d.w1, d.h1], [d.w1, d.H], [0, d.H]];
    let t = `<polygon points="${pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}" class="shape-fill"/>`;
    const lab = (txt, x, y, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="dim">${txt} ${unit}</text>`;
    const L = [
      [d.W, X(d.W / 2), Y(0) + 20, 'middle'],
      [d.h1, X(d.W) + 8, f(Y(d.h1 / 2) + 5), 'start'],
      [d.W - d.w1, X((d.W + d.w1) / 2), Y(d.h1) - 8, 'middle'],
      [d.H - d.h1, X(d.w1) + 8, f(Y((d.H + d.h1) / 2) + 5), 'start'],
      [d.w1, X(d.w1 / 2), Y(d.H) - 9, 'middle'],
      [d.H, X(0) - 8, f(Y(d.H / 2) + 5), 'end'],
    ];
    L.forEach((l, i) => { if (show[i]) t += lab(l[0], l[1], l[2], l[3]); });
    return svg('lshape', d.W * s + P * 2, d.H * s + P * 2 - 8, 'A rectilinear shape with some side lengths', t);
  };

  /* ----- Square grid with shaded cells. cells = Set of "x,y" (y from top) ----- */
  V.gridShape = function (cells, cols, rows) {
    const c = 30, P = 4;
    let t = '';
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        t += `<rect x="${P + x * c}" y="${P + y * c}" width="${c}" height="${c}" class="${cells.has(x + ',' + y) ? 'cell-on' : 'cell-off'}"/>`;
    return svg('grid-shape', cols * c + P * 2, rows * c + P * 2, 'A shape drawn on a square grid', t).replace('<svg ', `<svg style="width:${cols * c + P * 2}px" `);
  };

  /* ----- Angle (deg between 0 and 180) ----- */
  V.angle = function (deg) {
    const cx = 110, cy = 122, L = 92, r = 26, rad = (deg * Math.PI) / 180;
    const ex = f(cx + L * Math.cos(rad)), ey = f(cy - L * Math.sin(rad));
    let t = `<line x1="${cx}" y1="${cy}" x2="${cx + L}" y2="${cy}" class="ray"/><line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" class="ray"/>`;
    if (deg === 90) t += `<path d="M ${cx + 16} ${cy} L ${cx + 16} ${cy - 16} L ${cx} ${cy - 16}" class="arc"/>`;
    else t += `<path d="M ${cx + r} ${cy} A ${r} ${r} 0 0 0 ${f(cx + r * Math.cos(rad))} ${f(cy - r * Math.sin(rad))}" class="arc"/>`;
    t += `<circle cx="${cx}" cy="${cy}" r="3.5" class="hand-pin"/>`;
    if (U.chance(0.5)) t = `<g transform="translate(220,0) scale(-1,1)">${t}</g>`;
    return svg('angle', 220, 150, 'An angle', t);
  };

  /* ----- Coordinate grid (first quadrant). pts = [{x,y,label}]; o.poly = [[x,y],...] ----- */
  V.coordGrid = function (N, pts, o) {
    o = o || {};
    const s = N <= 6 ? 44 : N <= 8 ? 38 : 30, L = 34, T = 30;
    const X = (x) => L + x * s, Y = (y) => T + (N - y) * s;
    let t = '';
    for (let i = 0; i <= N; i++) {
      t += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(N)}" class="${i === 0 ? 'axis' : 'gridline'}"/>`;
      t += `<line x1="${X(0)}" y1="${Y(i)}" x2="${X(N)}" y2="${Y(i)}" class="${i === 0 ? 'axis' : 'gridline'}"/>`;
      t += `<text x="${X(i)}" y="${Y(0) + 18}" text-anchor="middle" class="tick">${i}</text>`;
      t += `<text x="${X(0) - 9}" y="${Y(i) + 5}" text-anchor="end" class="tick">${i}</text>`;
    }
    if (o.poly) t += `<polyline points="${o.poly.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}" class="poly"/>`;
    pts.forEach((p) => {
      t += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="6" class="pt"/>`;
      if (p.label) t += `<text x="${X(p.x) + 9}" y="${Y(p.y) - 8}" class="ptlabel">${p.label}</text>`;
    });
    return svg('coord', L + N * s + 36, T + N * s + 30, 'A coordinate grid', t);
  };

  /* ----- Bar chart. items = [{label, value}] ----- */
  V.barChart = function (items, o) {
    const step = o.step;
    const max = Math.max(step, Math.ceil(Math.max(...items.map((i) => i.value)) / step) * step);
    const W = 460, H = 270, L = 54, R = 12, T = 14, B = 52, pw = W - L - R, ph = H - T - B;
    const Y = (v) => T + ph - (v / max) * ph;
    let t = '';
    for (let v = 0; v <= max; v += step) {
      t += `<line x1="${L}" y1="${f(Y(v))}" x2="${W - R}" y2="${f(Y(v))}" class="${v === 0 ? 'axis' : 'gridline'}"/>`;
      t += `<text x="${L - 8}" y="${f(Y(v) + 5)}" text-anchor="end" class="tick">${v}</text>`;
    }
    const slot = pw / items.length, bw = slot * 0.56;
    items.forEach((it, i) => {
      const x = L + slot * i + (slot - bw) / 2;
      t += `<rect x="${f(x)}" y="${f(Y(it.value))}" width="${f(bw)}" height="${f(Y(0) - Y(it.value))}" class="bar" style="fill:var(--bar${(i % 5) + 1})"/>`;
      t += `<text x="${f(x + bw / 2)}" y="${H - B + 20}" text-anchor="middle" class="tick">${it.label}</text>`;
    });
    if (o.yTitle) t += `<text transform="rotate(-90 13 ${f(T + ph / 2)})" x="13" y="${f(T + ph / 2)}" text-anchor="middle" class="axis-title">${o.yTitle}</text>`;
    if (o.xTitle) t += `<text x="${f(L + pw / 2)}" y="${H - 6}" text-anchor="middle" class="axis-title">${o.xTitle}</text>`;
    return svg('chart', W, H, 'A bar chart', t);
  };

  /* ----- Line graph. labels = x labels, vals = numbers ----- */
  V.lineGraph = function (labels, vals, o) {
    const step = o.step, min = o.min || 0;
    const max = Math.ceil(Math.max(...vals) / step) * step;
    const W = 460, H = 270, L = 54, R = 20, T = 14, B = 52, pw = W - L - R, ph = H - T - B;
    const Y = (v) => T + ph - ((v - min) / (max - min)) * ph;
    const n = labels.length, X = (i) => L + 22 + (i * (pw - 44)) / (n - 1);
    let t = '';
    for (let v = min; v <= max; v += step) {
      t += `<line x1="${L}" y1="${f(Y(v))}" x2="${W - R}" y2="${f(Y(v))}" class="${v === min ? 'axis' : 'gridline'}"/>`;
      t += `<text x="${L - 8}" y="${f(Y(v) + 5)}" text-anchor="end" class="tick">${v}</text>`;
    }
    t += `<polyline points="${vals.map((v, i) => f(X(i)) + ',' + f(Y(v))).join(' ')}" class="poly"/>`;
    vals.forEach((v, i) => {
      t += `<circle cx="${f(X(i))}" cy="${f(Y(v))}" r="5" class="pt"/>`;
      t += `<text x="${f(X(i))}" y="${H - B + 20}" text-anchor="middle" class="tick">${labels[i]}</text>`;
    });
    if (o.yTitle) t += `<text transform="rotate(-90 13 ${f(T + ph / 2)})" x="13" y="${f(T + ph / 2)}" text-anchor="middle" class="axis-title">${o.yTitle}</text>`;
    if (o.xTitle) t += `<text x="${f(L + pw / 2)}" y="${H - 6}" text-anchor="middle" class="axis-title">${o.xTitle}</text>`;
    return svg('chart', W, H, 'A line graph', t);
  };

  /* ----- HTML table ----- */
  V.table = function (headers, rows) {
    return `<table class="data"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
      .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
      .join('')}</tbody></table>`;
  };

  /* ----- Pictogram. rows = [{label, count}] with count a multiple of per/2 ----- */
  V.pictogram = function (rows, per, unit) {
    const dots = (c) => {
      let s = '';
      const full = Math.floor(c / per);
      for (let i = 0; i < full; i++) s += '<span class="dot"></span>';
      if (c - full * per > 0) s += '<span class="dot half"></span>';
      return s;
    };
    const hasHalf = rows.some((r) => r.count % per !== 0);
    return (
      `<div class="picto"><table class="data"><tbody>${rows.map((r) => `<tr><th>${r.label}</th><td>${dots(r.count)}</td></tr>`).join('')}</tbody></table>` +
      `<p class="key">Key: <span class="dot"></span> = ${per} ${unit}${hasHalf ? ` &nbsp;<span class="dot half"></span> = ${per / 2} ${unit}` : ''}</p></div>`
    );
  };
})(typeof window !== 'undefined' ? window : globalThis);
