class HBPrism {
  static dots(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  }
  static sub(a, b) {
    return a.map((x, i) => x - b[i])
  }
  static cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  }
  static cov(P, F, G) {
    const C = [0, 0, 0], A = [], N = [], id = new Set();
    let tot = 0;
    for (const i of G) {
      const f = F[i], a = P[f[0]], b = P[f[1]], c = P[f[2]],
            n = HBPrism.cross(HBPrism.sub(b, a), HBPrism.sub(c, a)), w = Math.hypot(...n) / 2;
      A.push(w);
      N.push(w ? n.map(x => x / (2 * w)) : [0, 0, 0]);
      tot += w;
      for (let j = 0; j < 3; j++) C[j] += w * (a[j] + b[j] + c[j]) / 3;
      for (const v of f) id.add(v);
    }
    if (!(tot > 0))
      return null;
    for (let j = 0; j < 3; j++) C[j] /= tot;
    const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let k = 0; k < G.length; k++) {
      const T = F[G[k]].map(x => HBPrism.sub(P[x], C)),
            s = [0, 1, 2].map(i => T.reduce((a, p) => a + p[i], 0));
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          S[i][j] += A[k] * (s[i] * s[j] + T.reduce((a, p) => a + p[i] * p[j], 0)) / (12 * tot);
    }
    const e = HBPrism.eig(S);
    return {
      C, A, N, tot, id: [...id], Q: e.Q, L: e.L
    }
  }
  static eig(A) {
    const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let t = 0; t < 40; t++) {
      let p = 0, q = 1;
      for (const [i, j] of [[0, 2], [1, 2]])
        if (Math.abs(A[i][j]) > Math.abs(A[p][q]))
          [p, q] = [i, j];
      if (Math.abs(A[p][q]) <= 1e-15 * Math.max(1e-300, ...A.map((a, i) => Math.abs(a[i]))))
        break;
      const a = A[p][p], b = A[p][q], d = A[q][q], u = Math.atan2(2 * b, d - a) * .5, c = Math.cos(u),
            s = Math.sin(u);
      for (let k = 0; k < 3; k++)
        if (k !== p && k !== q) {
          const x = A[k][p], y = A[k][q];
          A[k][p] = A[p][k] = c * x - s * y;
          A[k][q] = A[q][k] = s * x + c * y
        }
      A[p][p] = c * c * a - 2 * c * s * b + s * s * d;
      A[q][q] = s * s * a + 2 * c * s * b + c * c * d;
      A[p][q] = A[q][p] = 0;
      for (let k = 0; k < 3; k++) {
        const x = V[p][k], y = V[q][k];
        V[p][k] = c * x - s * y;
        V[q][k] = s * x + c * y
      }
    }
    const I = [0, 1, 2].sort((i, j) => A[i][i] - A[j][j]);
    return {
      Q: I.map(i => V[i]), L: I.map(i => A[i][i])
    }
  }
  static nested(P) {
    return P.length && typeof P[0] === 'number' ?
        Array.from({length: P.length / 3}, (_, i) => Array.from(P.slice(3 * i, 3 * i + 3))) :
        P.length && ArrayBuffer.isView(P[0]) ? Array.from(P, q => Array.from(q)) :
                                               P
  }
}
function materialKey(F, f, q) {
  const i = 3 * f, vert = [F[i], F[i + 1], F[i + 2]], w = [1 - q[0] - q[1], q[0], q[1]],
        r = x => Math.round(x * 1e10);
  let a = 0, b = 0;
  for (let j = 1; j < 3; j++) {
    if (w[j] > w[a])
      a = j;
    if (w[j] < w[b])
      b = j;
  }
  if (w[a] >= 1 - 3e-10)
    return 'v' + vert[a];
  if (w[b] <= 3e-10) {
    const j = (b + 1) % 3, k = (b + 2) % 3;
    return vert[j] < vert[k] ? 'e' + vert[j] + 'v' + vert[k] + 't' + r(w[k]) :
                               'e' + vert[k] + 'v' + vert[j] + 't' + r(w[j]);
  }
  return 'f' + f + 'u' + r(q[0]) + 'v' + r(q[1]);
}
const BP = [[0, 0], [1, 0], [0, 1]];
function signedArea(P) {
  let a = 0;
  for (let j = 0; j < P.length; j++) {
    const p = P[j], q = P[(j + 1) % P.length];
    a += p[0] * q[1] - p[1] * q[0];
  }
  return a;
}
const bc = (v, q) => v[0] + (v[1] - v[0]) * q[0] + (v[2] - v[0]) * q[1];
function bcClip(poly, v, z, w) {
  let out = [], a = poly[poly.length - 1], fa = w * (bc(v, a) - z);
  for (const b of poly) {
    const fb = w * (bc(v, b) - z);
    if ((fa > 0 && fb < 0) || (fa < 0 && fb > 0)) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    if (fb >= 0)
      out.push(b);
    a = b;
    fa = fb;
  }
  return out;
}
function fail(message) {
  throw new RangeError(message)
}
const hwDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      hwSub = (a, b) => a.map((x, j) => x - b[j]),
      hwCross =
          (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
      hwUnit = (p, fallback = [0, 0, 0]) => {
        const h = Math.hypot(...p);
        return h > 1e-30 ? p.map(x => x / h) : fallback.slice();
      }, hwMix = (x, y, t) => x + (y - x) * t;
// Group charts by geometric edge evidence. Unit joins below use actual vertex IDs.
function hwParts(S, h) {
  const P = HBPrism.nested(S.P), F = HBPrism.nested(S.F), root = Int32Array.from(F, (_, i) => i);
  const rep = i => {
    while (root[i] !== i) {
      root[i] = root[root[i]];
      i = root[i]
    }
    return i
  };
  const ary = [], surfaceNormals = [], B = [], H = 1e-7, mid = S.M;
  for (let i = 0; i < P.length; i++) B.push(P[i].map(x => Math.round(x / H)).join(':'));
  const edgeHints = F.map(() => [0, 0, 0]), edges = new Map(), edgeWeight = new Float64Array(F.length),
        boundary = new Uint8Array(F.length);
  for (let i = 0; i < F.length; i++) {
    const a = F[i], n = hwCross(hwSub(P[a[1]], P[a[0]]), hwSub(P[a[2]], P[a[0]]));
    ary.push(Math.hypot(...n) * .5);
    surfaceNormals.push(hwUnit(n));
    for (let j = 0; j < 3; j++) {
      const x = a[j], y = a[(j + 1) % 3], l = B[x], r = B[y];
      if (l === r)
        continue;
      const name = l < r ? l + '|' + r : r + '|' + l, logical = l < r;
      let e = edges.get(name);
      if (!e)
        edges.set(name, e = []);
      e.push({x, y, i, logical, j});
    }
  }
  for (const E of edges.values()) {
    const L = Math.hypot(...hwSub(P[E[0].x], P[E[0].y]));
    if (E.length === 1) {
      edgeWeight[E[0].i] += L;
      boundary[E[0].i] |= 1;
      edgeHints[E[0].i][E[0].j] = 1;
      continue;
    }
    if (E.length !== 2)
      continue;
    const [a, b] = E, c = hwDot(surfaceNormals[a.i], surfaceNormals[b.i]),
              ok = a.logical !== b.logical && c > -.15, shared = (a.x === b.y && a.y === b.x);
    if ((ok || shared) && mid[a.i] === mid[b.i]) {
      root[rep(a.i)] = rep(b.i);
      if (ok && c < .92)
        for (const e of E) {
          edgeWeight[e.i] += L * Math.sqrt((1 - c) * .5);
          boundary[e.i] |= 2;
          edgeHints[e.i][e.j] = -.5 * Math.sqrt((1 - c) * .5);
        }
    } else if (ok || shared)
      for (const e of E) {
        edgeWeight[e.i] += L * .55;
        boundary[e.i] |= 4;
        edgeHints[e.i][e.j] = -.55;
      }
  }
  const parts = new Map(), map = new Array(F.length);
  for (let i = 0; i < F.length; i++) {
    const r = rep(i);
    let a = parts.get(r);
    if (!a)
      parts.set(r, a = []);
    a.push(i);
    map[i] = a;
  }
  return {
    P,
    F,
    ary,
    surfaceNormals,
    parts: [...parts.values()],
    map,
    B,
    edgeWeight,
    boundary,
    edgeHints
  };
}
function hwFrame(P, F, G, basis, h, regular = false) {
  const C = HBPrism.cov(P, F, G);
  if (!C)
    return null;
  const dominant = C.L[2] > 2.75 * Math.max(C.L[1], 1e-14) && Math.sqrt(C.L[2]) > 1.05 * h,
        q = hwDot(C.Q[2], basis[1]) >= 0 ? C.Q[2] : C.Q[2].map(x => -x),
        flow = !regular && dominant ? .20 : 0,
        V = hwUnit(basis[1].map((x, i) => hwMix(x, q[i], flow)), basis[1]);
  let U = hwCross(V, basis[2]);
  if (Math.hypot(...U) < .2)
    U = hwCross(V, basis[0]);
  U = hwUnit(U, basis[0]);
  const Z = hwUnit(hwCross(U, V), basis[2]);
  return {rows: [U, V, Z], C: C.C, fit: C.L[2] / Math.max(C.L[1], 1e-20), dom: dominant, area: C.tot};
}
// Clip in source barycentrics. signedArea is the fraction of a whole face.
function hwSlices(poly, vals, step, origin = 0) {
  const z = poly.map(p => bc(vals, p)), low = Math.min(...z), hi = Math.max(...z),
        L = Math.floor((low - origin) / step + 2e-12), H = Math.floor((hi - origin) / step - 2e-12);
  if (!Number.isSafeInteger(L) || !Number.isSafeInteger(H) || Math.abs(H - L) > 400)
    fail('Slice range exceeds the per-axis limit');
  if (H <= L)
    return [[L, poly]];
  const out = [];
  let rest = poly;
  for (let k = L; k < H; k++) {
    const plane = origin + (k + 1) * step, A = bcClip(rest, vals, plane, -1),
          B = bcClip(rest, vals, plane, 1);
    if (A.length >= 3 && signedArea(A) > 1e-15)
      out.push([k, A]);
    if (B.length < 3 || signedArea(B) <= 1e-15)
      return out;
    rest = B;
  }
  out.push([H, rest]);
  return out;
}
function hwDigest(a, b) {
  let H = 2166136261, K = 0x9e3779b9;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] >>> 0;
    H = Math.imul(H ^ x, 16777619);
    K = Math.imul(K ^ (x << 12 | x >>> 20), 0x85ebca6b);
  }
  for (let i = 0; i < b.length; i++) {
    const x = Math.round(b[i] * 1e11) | 0;
    H = Math.imul(H ^ x, 16777619);
    K = Math.imul(K ^ (x << 9 | x >>> 23), 0xc2b2ae35);
  }
  return [H >>> 0, K >>> 0].map(j => j.toString(16).padStart(8, '0')).join('');
}
// The public grain is the effective physical step on both axes.
export function bindSurface(S, h) {
  if (!Number.isFinite(h) || h <= 0)
    fail('Expected a positive grain');
  if (!S.P.length || S.P.length % 3 || !S.P.every(Number.isFinite) || !S.F.length || S.F.length % 3 ||
      S.M.length !== S.F.length / 3 ||
      !S.F.every(k => Number.isSafeInteger(k) && k >= 0 && k < S.P.length / 3))
    fail('Invalid mesh');

  const X = hwParts(S, h), {P, F, ary, surfaceNormals, parts, edgeWeight, boundary} = X, src = S.F;
  const global = HBPrism.cov(P, F, F.map((_, i) => i));
  const up = global && global.L[2] > 1.25 * global.L[1] && Math.abs(global.Q[2][1]) > .75 ?
      global.Q[2].map(x => x * Math.sign(global.Q[2][1])) :
      [0, 1, 0];
  const right = hwUnit(hwCross(up, [0, 0, 1]), [1, 0, 0]),
        front = hwUnit(hwCross(right, up), [0, 0, 1]), base = [right, up, front];
  const charts = [], faces = new Array(F.length), members = [];
  for (const G of parts) {
    const pt = hwFrame(P, F, G, base, h, false);
    if (!pt)
      continue;
    const id = charts.length;
    charts.push(pt);
    const [u, v, n] = pt.rows, gs = [v, u, v], ts = [n, n, u], phase = pt.C,
                 small = pt.area < 1.3 * h * h, localH = h, localM = h;
    pt.step = [localH, localM];
    pt.phase = phase;
    for (const i of G) {
      const T = F[i], O = T.map(k => P[k]), C = [0, 1, 2].map(k => (O[0][k] + O[1][k] + O[2][k]) / 3);
      let label = 0, hi = 0;
      for (let j = 0; j < 3; j++) {
        const t = Math.abs(hwDot(surfaceNormals[i], pt.rows[j]));
        if (t > hi) {
          label = j;
          hi = t;
        }
      }
      const sign = hwDot(surfaceNormals[i], pt.rows[label]) < 0 ? 0 : 1, a = ts[label], b = gs[label],
            mid = S.M[i], A = O.map(x => hwDot(x, a)), V = O.map(x => hwDot(x, b)), x = hwDot(phase, a),
            y = hwDot(phase, b);
      const mark = {
        id,
        chart: id * 6 + label * 2 + sign,
        mid,
        basis: [a, b, pt.rows[label]],
        area: ary[i],
        edge: edgeWeight[i],
        boundary: boundary[i],
        centroid: C,
        protect: small
      };
      // generate.cjs: coordinates in grains relative to this chart's phase.
      faces[i] = {x: A.map(t => (t - x) / localH), y: V.map(t => (t - y) / localM), cells: new Map()};
      if (!ary[i])
        continue;
      for (const [p, Q] of hwSlices(BP, A, localH, x))
        for (const [q, R] of hwSlices(Q, V, localM, y)) {
          const measure = signedArea(R) * ary[i];
          if (measure > 1e-19)
            members.push(
                {f: i, k: mark.chart + '@' + p + ':' + q, poly: R, area: measure, mark, ij: [p, q]});
        }
    }
  }
  // Raw components are not necessarily contiguous in the face list.
  // Keep the input order for draw and depth ties.
  members.sort((a, b) => a.f - b.f);
  const parent = Int32Array.from(members, (_, i) => i), rep = i => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i]
    }
    return i;
  };
  // Merge fragments and collect contacts in separate passes.
  const edgeIndex = new Map(), touch = [], materialEdges = new Map();
  const join = (i, j) => {
    if (i === j)
      return;
    const a = members[i], b = members[j];
    if (a.k === b.k && a.mark.mid === b.mark.mid)
      parent[rep(i)] = rep(j);
    else
      touch.push([i, j]);
  };
  for (let i = 0; i < members.length; i++) {
    const a = members[i], names = a.poly.map(q => materialKey(src, a.f, q));
    for (let j = 0; j < names.length; j++) {
      const p = names[j], q = names[(j + 1) % names.length];
      if (p === q)
        continue;
      const r = a.poly[j], s = a.poly[(j + 1) % names.length], ar = [1 - r[0] - r[1], r[0], r[1]],
            endWeights = [1 - s[0] - s[1], s[0], s[1]];
      let source = false;
      for (let d = 0; d < 3; d++)
        if (Math.abs(ar[d]) < 2e-11 && Math.abs(endWeights[d]) < 2e-11) {
          const v = F[a.f], x = (d + 1) % 3, y = (d + 2) % 3,
                key = Math.min(v[x], v[y]) * P.length + Math.max(v[x], v[y]), k = v[x] > v[y] ? x : y;
          const lo = Math.min(ar[k], endWeights[k]), hi = Math.max(ar[k], endWeights[k]);
          if (hi - lo < 1e-11)
            continue;
          let L = materialEdges.get(key);
          if (!L)
            materialEdges.set(key, L = []);
          L.push({i, lo, hi, positive: ar[k] < endWeights[k]});
          source = true;
          break;
        }
      if (source)
        continue;
      const k = p < q ? p + '|' + q : q + '|' + p;
      let L = edgeIndex.get(k);
      if (!L)
        edgeIndex.set(k, L = []);
      L.push(i);
    }
  }
  for (const L of edgeIndex.values())
    if (L.length > 1)
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length; j++) join(L[i], L[j]);
  // A chart seam can split the same physical edge at different parameters.
  // A common interval, not just a shared corner or equal whole segments,
  // is the evidence for contact. No welding across duplicated texture seams.
  for (const L of materialEdges.values())
    if (L.length > 1) {
      L.sort((a, b) => a.lo - b.lo);
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length && L[j].lo < L[i].hi - 1e-10; j++)
          if (L[i].positive !== L[j].positive &&
              Math.min(L[i].hi, L[j].hi) > Math.max(L[i].lo, L[j].lo) + 1e-10)
            join(L[i].i, L[j].i);
    }
  const ids = new Map(), units = [], areas = new Float64Array(F.length);
  for (let i = 0; i < members.length; i++) {
    const p = members[i], r = rep(i), q = p.mark;
    let g = ids.get(r);
    if (!g) {
      g = {
        id: units.length + 1,
        identity: null,
        kind: 'interior',
        chart: q.chart,
        ij: p.ij,
        area: 0,
        material: q.mid,
        anchor: {f: p.f, bary: p.poly[0]},
        basis: q.basis,
        mark: 0,
        seenProtect: false,
        boundaryLength: 0,
        samples: 0,
        adjacent: [],
        center: [0, 0, 0],
        bounds: [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]],
        mean: [],
        representative: null
      };
      ids.set(r, g);
      units.push(g);
    }
    p.id = g.id;
    const cells = faces[p.f].cells, key = p.ij.join(':');
    if (cells.has(key) && cells.get(key) !== g.id)
      fail('Ambiguous face cell');
    cells.set(key, g.id);
    const a = p.area;
    g.area += a;
    g.seenProtect = g.seenProtect || q.protect;
    g.boundaryLength += q.edge * a / Math.max(q.area, 1e-50);
    g.mark |= q.boundary;
    g.samples++;
    areas[p.f] += a;
    const xyz = p.poly.map(t => [0, 1, 2].map(k => bc(F[p.f].map(j => P[j][k]), t)));
    for (let t = 0; t < 3; t++) {
      g.bounds[t][0] = Math.min(g.bounds[t][0], ...xyz.map(o => o[t]));
      g.bounds[t][1] = Math.max(g.bounds[t][1], ...xyz.map(o => o[t]));
    }
    for (let i = 0; i < p.poly.length; i++) {
      const j = (i + 1) % p.poly.length, b = p.poly[i], c = p.poly[j],
            bi = [1 - b[0] - b[1], b[0], b[1]], ci = [1 - c[0] - c[1], c[0], c[1]];
      for (let k = 0; k < 3; k++) {
        const z = (k + 2) % 3, coef = X.edgeHints[p.f][k];
        if (!coef || Math.abs(bi[z]) > 1e-10 || Math.abs(ci[z]) > 1e-10)
          continue;
        const r = Math.hypot(...hwSub(xyz[i], xyz[j]));
        if (coef === 1)
          g.openEdge = (g.openEdge ?? 0) + r;
        else
          g.foldCost = (g.foldCost ?? 0) - coef * r;
      }
    }
    const cp = [0, 0];
    let A = 0;
    for (let j = 1; j < p.poly.length - 1; j++) {
      const b = p.poly[0], c = p.poly[j], d = p.poly[j + 1], ar = signedArea([b, c, d]);
      if (ar <= 0)
        continue;
      A += ar;
      for (let t = 0; t < 2; t++) cp[t] += (b[t] + c[t] + d[t]) * ar / 3;
    }
    if (!(A > 0))
      fail('Empty support');
    cp[0] /= A;
    cp[1] /= A;
    for (let t = 0; t < 3; t++) g.center[t] += bc(F[p.f].map(k => P[k][t]), cp) * a;
    if (a > (g.anchor.area ?? 0))
      g.anchor = {f: p.f, bary: cp, area: a};
  }
  const nb = units.map(() => new Set());
  for (const [i, j] of touch) {
    const a = members[i].id - 1, b = members[j].id - 1;
    if (a !== b) {
      nb[a].add(b + 1);
      nb[b].add(a + 1);
    }
  }
  for (const g of units) {
    g.center = g.center.map(x => x / g.area);
    g.adjacent = [...nb[g.id - 1]].sort((a, b) => a - b);
    g.identity =
        hwDigest([g.chart, ...g.ij, g.anchor.f, g.id], [...g.anchor.bary, g.area, ...g.center]);
    if (g.boundaryLength > .12 * h)
      g.kind = 'shape';
    if (g.seenProtect || g.area < .075 * h * h)
      g.kind = 'protect';
    g.birthKind = g.kind;
    g.step = charts[Math.floor(g.chart / 6)].step[0];
  }
  const coverage = ary.reduce((m, x, i) => x > 1e-19 ? Math.max(m, Math.abs(areas[i] - x) / x) : m, 0);
  if (!members.length || coverage > 1e-7)
    fail('Check face area and grain scale');
  // Query only the supplied face. At an exact edge prefer the positive
  // half-open cell, then try the touching negative side. No nearest fill.
  function lookup(f, bary) {
    const face = faces[f];
    if (!face || bary.length !== 2 || !bary.every(Number.isFinite) || bary[0] < 0 || bary[1] < 0 ||
        bary[0] + bary[1] > 1 + 1e-12)
      return null;
    function bins(t) {
      const k = Math.round(t);
      return Math.abs(t - k) < 1e-10 ? [k, k - 1] : [Math.floor(t)];
    }
    for (const i of bins(bc(face.x, bary)))
      for (const j of bins(bc(face.y, bary))) {
        const id = face.cells.get(i + ':' + j);
        if (id !== undefined)
          return id;
      }
    return null;
  }
  return {X, base, charts, units, members, supportArea: areas, coverage, grain: h, lookup};
}

// Re-evaluate fan vertices on current source positions. No re-binning.
export function* surfaceTriangles(plan, positions) {
  const {X, members} = plan;
  if (positions.length !== 3 * X.P.length || !positions.every(Number.isFinite))
    fail('Topology changed');
  for (const {id, f, poly} of members) {
    const vertices = poly.map(
        bary => ({bary, point: [0, 1, 2].map(k => bc(X.F[f].map(j => positions[3 * j + k]), bary))}));
    for (let i = 1; i + 1 < vertices.length; i++)
      yield {id, f, vertices: [vertices[0], vertices[i], vertices[i + 1]]};
  }
}

export function readColors(plan, sample, normals) {
  if (normals && (normals.length !== 3 * plan.X.P.length || !normals.every(Number.isFinite)))
    fail('Invalid normals');
  // Symmetric three-point quadrature per clipped fan triangle.
  const quadrature =
      [[2 / 3, 1 / 6, 1 / 6, 1 / 3], [1 / 6, 2 / 3, 1 / 6, 1 / 3], [1 / 6, 1 / 6, 2 / 3, 1 / 3]];
  const {members, units, X} = plan, L = units.map(() => []);
  for (const q of members) {
    const f = q.f, mark = q.mark;
    for (let j = 1; j < q.poly.length - 1; j++) {
      const a = q.poly[0], b = q.poly[j], c = q.poly[j + 1],
            A = Math.max(0, signedArea([a, b, c])) * mark.area;
      for (const w of quadrature) {
        const p = [w[0] * a[0] + w[1] * b[0] + w[2] * c[0], w[0] * a[1] + w[1] * b[1] + w[2] * c[1]];
        const rgba = sample(f, [1 - p[0] - p[1], p[0], p[1]], mark.mid);
        if (rgba.length !== 4 || !rgba.every(Number.isFinite))
          fail('Expected RGBA');
        L[q.id - 1].push([rgba, A * w[3], f, p]);
      }
    }
  }
  for (let n = 0; n < units.length; n++) {
    const g = units[n], rows = L[n];
    if (!rows.length)
      continue;
    const moment = [0, 0, 0], geometric = [0, 0, 0];
    const total = rows.reduce((s, q) => s + q[1], 0), m = [0, 0, 0, 0], v = [0, 0, 0, 0];
    let al0 = 1, al1 = 0;
    for (const [c, a] of rows)
      for (let k = 0; k < 4; k++) {
        m[k] += c[k] * a / total;
        v[k] += c[k] * c[k] * a / total;
        if (k === 3) {
          al0 = Math.min(al0, c[k]);
          al1 = Math.max(al1, c[k]);
        }
      }
    const sp = Math.max(...v.slice(0, 3).map((x, k) => Math.sqrt(Math.max(0, x - m[k] * m[k]))));
    for (const r of rows) {
      const f = r[2], q = r[3], t = r[1] / total, vi = X.F[f], w = 1 - q[0] - q[1];
      for (let k = 0; k < 3; k++) {
        moment[k] += normals ? (w * normals[vi[0] * 3 + k] + q[0] * normals[vi[1] * 3 + k] +
                                q[1] * normals[vi[2] * 3 + k]) *
                t :
                               X.surfaceNormals[f][k] * t;
        geometric[k] += X.surfaceNormals[f][k] * t;
      }
    }
    g.restNormal = hwUnit(moment, hwUnit(geometric));
    g.coherence = Math.hypot(...moment);
    g.geometric = hwUnit(geometric, g.restNormal);
    g.mean = m;
    g.variability = sp;
    g.alphaRange = [al0, al1];
    let best = null, delta = Infinity;
    for (const o of rows) {
      const e = o[0].slice(0, 3).reduce((s, c, k) => s + (c - m[k]) ** 2, 0);
      if (e < delta) {
        delta = e;
        best = o;
      }
    }
    g.representative = {f: best[2], bary: best[3], rgb: best[0].slice(0, 3)};
  }
  return plan;
}
