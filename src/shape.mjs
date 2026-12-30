import {drawRuns, port, radius} from './pen.mjs';
import {carriers39, support39, visibility} from './visibility.mjs';

// Paths are made from model half-edges. An endpoint is 2*i or 2*i+1.
// Reversing traversal never changes the original axis, t/N or depth.
function tracePaths23(sources, next, meta, visit) {
  const seen = new Set();
  function walk(first) {
    const order = [];
    let h = first, stations = 0;
    while (h >= 0 && !seen.has(h >> 1)) {
      order.push(h);
      seen.add(h >> 1);
      stations += meta[8 * (h >> 1) + 5];
      h = next[h ^ 1]
    }
    visit(order, h === first, stations)
  }
  for (const i of sources)
    if (!seen.has(i)) {
      if (next[2 * i] < 0)
        walk(2 * i);
      else if (next[2 * i + 1] < 0)
        walk(2 * i + 1)
    }
  for (const i of sources)
    if (!seen.has(i))
      walk(2 * i)
}


// Adapter: each supplied source is one straight span. References are local
// array indices. Only a mutual link at one actual vertex can own a port.
export function bindLines(mesh, lines, grain) {
  const {F, M, P} = mesh;
  if (!Number.isFinite(grain) || grain <= 0 || F.length !== 3 * M.length || P.length % 3 ||
      !P.every(Number.isFinite) || !F.every(k => Number.isInteger(k) && k >= 0 && k < P.length / 3))
    throw new RangeError('Invalid mesh or grain');
  const size = lines.length, meta = new Float64Array(size * 8);
  const edge = lines.map((q, i) => {
    const {a, b, N, axis, links = [], faces = [], mode = 'fixed', rgb = null} = q;
    if (![a, b].every(k => Number.isInteger(k) && k >= 0 && 3 * k < P.length) || a === b ||
        !Number.isSafeInteger(N) || N <= 0 || N > 1e6 || ![0, 1].includes(axis) ||
        !faces.every(f => Number.isInteger(f) && f >= 0 && f < M.length) ||
        !links.every(k => Number.isInteger(k) && k >= 0 && k < size && k !== i) ||
        !['fixed', 'silhouette', 'paint'].includes(mode) ||
        (mode === 'silhouette' &&
         (!faces.length || faces.length > 2 ||
          !faces.every(f => [a, b].every(k => F.slice(3 * f, 3 * f + 3).includes(k))))))
      throw new RangeError('Invalid line ' + i);
    meta.set([a, b, faces[0] ?? -1, faces[1] ?? -1, axis, N], 8 * i);
    return {a, b, N, axis, links: [...links], faces: [...faces], mode, rgb, i};
  });
  const sources = edge.map(e => e.i), next = new Int32Array(2 * size).fill(-1);
  const endpoint = (i, v) => 2 * i + (meta[8 * i] === v ? 0 : 1);
  for (const i of sources) {
    const a = edge[i];
    for (const j of a.links) {
      const b = edge[j];
      if (j <= i || !b || !b.links.includes(i))
        continue;
      const v = a.a === b.a || a.a === b.b ? a.a : a.b;
      if (v !== b.a && v !== b.b)
        continue;
      if ([a.a, a.b].every(k => k === b.a || k === b.b))
        throw Error('Duplicate linked spans');
      const h = endpoint(i, v), k = endpoint(j, v);
      if (next[h] >= 0 || next[k] >= 0)
        throw Error('Ambiguous port');
      next[h] = k;
      next[k] = h;
    }
  }

  const tracks = [];
  const order = [];
  tracePaths23(sources, next, meta, (steps, closed, stations) => {
    const id = steps.reduce((n, h) => Math.min(n, h >> 1), Infinity);

    tracks.push({id, steps, closed, stations});
    let offset = 0;
    for (const h of steps) {
      const a = edge[h >> 1];
      a.track = id;
      a.forward = !(h & 1);
      a.offset = offset;
      offset += a.N;
      order.push(a.i)
    }
  });

  return {
    F: F.slice(),
    count: P.length,
    grain,
    tracks,
    edge,
    next,
    meta,
    order,
    neighbors: carriers39(F, M)
  };
}

// Current orthographic XYZ in model units. Rotate before calling. The
// raster target and the camera zoom never enter station assignment.
export function drawLines(
    binding, positions, {diameter, epsilon = 1e-8, depthBias = 0, refinement = 1} = {}) {
  const {grain, meta, F, order, edge, next, neighbors, count} = binding;
  if (positions.length !== count || !positions.every(Number.isFinite) || !Number.isFinite(epsilon) ||
      epsilon < 0 || !Number.isFinite(depthBias) || !Number.isFinite(refinement) || refinement <= 0)
    throw new RangeError('Invalid frame');
  const rad = radius(diameter);
  const Q = Float64Array.from(positions, x => x / grain);
  const spans = visibility(Q, F, epsilon);
  const front = new Int8Array(F.length / 3);
  for (let j = 0; j < F.length; j += 3) {
    const a = 3 * F[j], b = 3 * F[j + 1], c = 3 * F[j + 2];
    const z = (Q[b] - Q[a]) * (Q[c + 1] - Q[a + 1]) - (Q[b + 1] - Q[a + 1]) * (Q[c] - Q[a]);
    front[j / 3] = z > 1e-10 ? 1 : z < -1e-10 ? -1 : 0;
  }
  const legs = [], ports = new Map(), runsByEdge = edge.map(() => []), rectangles = [];
  function register(id, leg, entry) {
    if (!ports.has(id))
      ports.set(id, []);
    ports.get(id).push(port(leg, entry));
  }
  for (const i of order) {
    const track = edge[i], {faces, mode, rgb} = track, j = 8 * i;
    if (mode === 'silhouette' && faces.length === 2 && front[faces[0]] * front[faces[1]] >= 0)
      continue;
    const A = 3 * track.a, B = 3 * track.b;
    const x = Q[A], y = Q[A + 1], z = Q[A + 2], X = Q[B], Y = Q[B + 1], Z = Q[B + 2];
    const dx = X - x, dy = Y - y, dz = Z - z, L = Math.hypot(dx, dy);
    const major = Math.max(Math.abs(dx), Math.abs(dy)), minor = Math.min(Math.abs(dx), Math.abs(dy));
    const scale = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) * refinement));
    if (!Number.isSafeInteger(scale) || scale > 1e6 || minor / diameter > 1e6)
      throw Error('Excessive subdivision');
    const src = {dx, dy, dz, major, minor, scale};
    const runs = runsByEdge[i] = spans({x, y, z, X, Y, Z, faces});
    const vert = meta[j + 4] === 1, du = vert ? Y - y : X - x, dv = vert ? X - x : Y - y,
          u = vert ? y : x, w = vert ? x : y;
    const N = meta[j + 5];
    const bias = depthBias;
    for (let k0 = 0; k0 < runs.length; k0 += 2) {
      const lo = runs[k0], hi = runs[k0 + 1];
      // A point of tangency has zero arclength. Never extrude a full nib from a numerical remnant.
      if ((hi - lo) * L < .0008)
        continue;
      let last = null;
      const run = {lo, hi, src};
      const dir = Math.sign(du) || 1;
      for (let t = 0; t < N; t++) {
        const a = Math.max(lo, t / N), f = Math.min(hi, (t + 1) / N);
        if (a >= f)
          continue;
        const l = u + a * du, r = u + f * du, U = w + (a + f) * .5 * dv, za = z + a * (Z - z) + bias,
              zb = z + f * (Z - z) + bias;
        const leg = {
          l,
          r,
          dir,
          U,
          za,
          zb,
          rad,
          vert,
          rgb,
          i,
          run,
          x: x + a * dx,
          y: y + a * dy,
          X: x + f * dx,
          Y: y + f * dy
        };
        leg.a = a;
        leg.f = f;
        leg.pathId = track.track;
        leg.station = track.offset + (track.forward ? t : N - 1 - t);
        if (a === 0)
          register(meta[j], leg, true);
        if (f === 1)
          register(meta[j + 1], leg, false);
        if (last && last.i === leg.i && a !== lo)
          leg.previous = last;

        legs.push(leg);
        last = leg;
      }
    }
  }
  const half = (i, v) => 2 * i + (edge[i].a === v ? 0 : 1);
  const linked = (a, b, v) => next[half(a.i, v)] === half(b.i, v);
  drawRuns(legs, ports, linked, (q, b, t) => {
    const source = edge[q.i], {N, faces, mode} = source;
    // D39 main edges use the piece midpoint. Paint spans split at
    // physical stations to carry separate support and shading.
    function submit(h, first, last) {
      const mix = (x, y, t) => x + (y - x) * t;
      const box = {
        ...q,
        b,
        t,
        l: mix(q.l, q.r, first),
        r: mix(q.l, q.r, last),
        za: mix(q.za, q.zb, first),
        zb: mix(q.za, q.zb, last),
        a: mix(q.a, q.f, first),
        f: mix(q.a, q.f, last),
        pathId: source.track,
        station: source.offset + (source.forward ? h : N - 1 - h),
        anchor: (h + .5) / N
      };
      box.support = mode === 'paint' && q.lo === 0 && q.hi === 1 ? support39(neighbors, Q, faces, box) :
                                                                   [...faces];
      rectangles.push(box);
    }
    if (mode !== 'paint' || q.cap) {
      submit(Math.max(0, Math.min(N - 1, Math.floor((q.a + q.f) * .5 * N))), 0, 1);
      return;
    }
    const a = q.a * N, f = q.f * N;
    for (let h = Math.max(0, Math.floor(a)); h < N && h < f; h++) {
      const end = Math.min(f, h + 1);
      submit(h, h <= a ? 0 : (h - a) / (f - a), end === f ? 1 : (end - a) / (f - a));
    }
  });
  const stations =
      legs.map(({i, station, pathId, vert, a, f}) => ({i, station, pathId, axis: +vert, a, f}));
  return {runsByEdge, stations, rectangles};
}
