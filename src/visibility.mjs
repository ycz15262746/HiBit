// Orthographic, in grain units. Larger Z is closer.
// Single linear scan in place of the runtime's spatial tree.
export function visibility(Q, F, epsilon) {
  const H = new Float64Array(F.length * 4);
  for (let f = 0; f < F.length / 3; f++) {
    const k = f * 3, o = f * 12, A = F[k] * 3, D = F[k + 1] * 3, C = F[k + 2] * 3;
    let x = Q[A], y = Q[A + 1], Z = Q[A + 2], p = Q[D] - x, q = Q[D + 1] - y, h = Q[C] - x,
        s = Q[C + 1] - y, d = p * s - q * h;
    if (Math.abs(d) < 1e-10)
      continue;
    H[o] = x;
    H[o + 1] = y;
    H[o + 2] = Z;
    H[o + 3] = s / d;
    H[o + 4] = -h / d;
    H[o + 5] = -q / d;
    H[o + 6] = p / d;
    H[o + 7] = Q[D + 2] - Z;
    H[o + 8] = Q[C + 2] - Z;
    H[o + 9] = Math.abs(d);
  }
  return function spans({x, y, z, X, Y, Z, faces}) {
    const visible = [0, 1];
    for (let f = 0; f < F.length / 3; f++) {
      if (faces.includes(f))
        continue;
      const o = 12 * f;
      if (H[o + 9] < 1e-10)
        continue;
      const Ax = x - H[o], Ay = y - H[o + 1], Bx = X - H[o], By = Y - H[o + 1];
      const a = Ax * H[o + 3] + Ay * H[o + 4], A = Bx * H[o + 3] + By * H[o + 4];
      if (a < 0 && A < 0)
        continue;
      const c = Ax * H[o + 5] + Ay * H[o + 6], C = Bx * H[o + 5] + By * H[o + 6];
      if (c < 0 && C < 0)
        continue;
      const h = 1 - a - c, J = 1 - A - C;
      if (h < 0 && J < 0)
        continue;
      const u = H[o + 2] - z + a * H[o + 7] + c * H[o + 8] - epsilon,
            v = H[o + 2] - Z + A * H[o + 7] + C * H[o + 8] - epsilon;
      if (u < 0 && v < 0)
        continue;
      let lo = Math.max(
          0, a < 0 ? a / (a - A) : 0, c < 0 ? c / (c - C) : 0, h < 0 ? h / (h - J) : 0,
          u < 0 ? u / (u - v) : 0);
      let hi = Math.min(
          1, A < 0 ? a / (a - A) : 1, C < 0 ? c / (c - C) : 1, J < 0 ? h / (h - J) : 1,
          v < 0 ? u / (u - v) : 1);
      if (lo >= hi - 1e-8)
        continue;
      for (let s = visible.length - 2; s >= 0; s -= 2) {
        const a = visible[s], b = visible[s + 1];
        if (hi <= a || lo >= b)
          continue;
        if (lo <= a + 1e-6) {
          if (hi >= b - 1e-6)
            visible.splice(s, 2);
          else
            visible[s] = hi
        } else if (hi >= b - 1e-6)
          visible[s + 1] = lo;
        else
          visible.splice(s, 2, a, lo, hi, b);
      }
      if (!visible.length)
        return visible;
    }

    return visible;
  }
}

// A paint station may lie just inside a triangle edge. A square
// shoulder can land on its real, continuous neighbour. Use original
// vertex identities (no welded seams) and allow only one manifold hop.
export function carriers39(F, M) {
  const map = new Map(), list = [];
  for (let j = 0; j < F.length; j += 3) {
    for (let k = 0; k < 3; k++) {
      const a = F[j + k], b = F[j + (k + 1) % 3], c = F[j + (k + 2) % 3];
      const key = Math.min(a, b) + ':' + Math.max(a, b);
      let l = map.get(key);
      if (!l)
        map.set(key, l = []);
      l.push([j / 3, a, b, c])
    }
  }
  for (const l of map.values()) {
    if (l.length !== 2)
      continue;
    const [[f, a, b, c], [h, x, y, d]] = l;
    if (a !== y || b !== x || M[f] !== M[h])
      continue;
    (list[f] ??= []).push([h, a, b, c, d]);
    (list[h] ??= []).push([f, a, b, d, c])
  }
  return list
}
export function support39(neighbors, p, faces, {vert, l, r, b, t}) {
  const set = new Set(faces);
  const pos = (_, v) => 3 * v;
  const x0 = vert ? b : Math.min(l, r), x1 = vert ? t : Math.max(l, r);
  const y0 = vert ? Math.min(l, r) : b, y1 = vert ? Math.max(l, r) : t;
  for (const f of faces)
    for (const [h, A, B, C, D] of neighbors[f] || []) {
      if (set.has(h))
        continue;
      const a = pos(f, A), e = pos(f, B), c = pos(f, C), d = pos(h, D);
      const x = p[a], y = p[a + 1], z = p[a + 2], u = p[e] - x, v = p[e + 1] - y, w = p[e + 2] - z;
      if (Math.max(x, p[e]) <= x0 || Math.min(x, p[e]) >= x1 || Math.max(y, p[e + 1]) <= y0 ||
          Math.min(y, p[e + 1]) >= y1)
        continue;
      const lo = Math.max(0, u ? ((u > 0 ? x0 : x1) - x) / u : 0, v ? ((v > 0 ? y0 : y1) - y) / v : 0);
      const hi = Math.min(1, u ? ((u > 0 ? x1 : x0) - x) / u : 1, v ? ((v > 0 ? y1 : y0) - y) / v : 1);
      if (lo >= hi)
        continue;
      const normal = i => {
        const X = p[i] - x, Y = p[i + 1] - y, Z = p[i + 2] - z;
        return [v * Z - w * Y, w * X - u * Z, u * Y - v * X]
      };
      const m = normal(c), n = normal(d);
      // No overlap across a silhouette, fold-back or sharp crease.
      if (m[2] * n[2] >= 0)
        continue;
      if (m[0] * n[0] + m[1] * n[1] + m[2] * n[2] >= -.8 * Math.hypot(...m) * Math.hypot(...n))
        continue;
      set.add(h)
    }
  return [...set];
}
