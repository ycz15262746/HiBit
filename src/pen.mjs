// One model-wide diameter, in grains. Role-specific weights are omitted.
export function radius(diameter) {
  if (!Number.isFinite(diameter) || diameter <= 0)
    throw new RangeError('Invalid diameter');
  return diameter / 2;
}
export function port(q, entry) {
  return {
    leg: q, entry, dir: entry ? q.dir : -q.dir
  }
}

// D39 build: draw36 wrapper with the shared body and fine support splitter.
export function drawRuns(stations, ports, linked, write) {
  // Only two real, adjacent source endpoints may share the same nib. Each
  // independently clipped run keeps its own depth and never spans a hole.
  for (const [id, list] of ports)
    for (const a of list)
      for (const b of list) {
        const p = a.leg, q = b.leg;
        if (p.i >= q.i || !linked(p, q, id))
          continue;
        const s = p.run, t = q.run;
        if (s.src.major * (s.hi - s.lo) < 2 * p.rad || t.src.major * (t.hi - t.lo) < 2 * q.rad)
          continue;
        if (Math.abs((a.entry ? p.x : p.X) - (b.entry ? q.x : q.X)) > 1e-6 ||
            Math.abs((a.entry ? p.y : p.Y) - (b.entry ? q.y : q.Y)) > 1e-6)
          continue;
        // A single port, with the source's native colour and depth.
        const other = p.rad >= q.rad ? b : a;
        other.leg.run[other.entry ? 'shareHead' : 'shareTail'] = true
      }
  for (const p of stations) {
    if (p.previous)
      continue;
    const {run: s, rad: r, i, rgb} = p, {src, lo, hi} = s;
    const {major: U, minor: V, dx, dy, dz} = src;
    if (!U)
      continue;
    const v = Math.abs(dy) > Math.abs(dx), su = Math.sign(v ? dy : dx),
          sv = Math.sign(v ? dx : dy) || 1;
    const u0 = v ? p.y : p.x, b0 = v ? p.x : p.y, L = (hi - lo) * U, H = (hi - lo) * V;

    const ext = free => free ? Math.min(r, .5 * L) : 0;
    const left = ext(lo === 0), right = ext(hi === 1);
    const bottom = -r, top = H + r;
    function piece(a, f, b, t) {
      b = Math.max(b, bottom);
      t = Math.min(t, top);
      if (f - a < 1e-9 || t - b < 1e-9)
        return;
      const z = u => p.za + dz * Math.max(0, Math.min(L, u)) / U;
      const q = {
        i,
        rgb,
        lo,
        hi,
        vert: v,
        l: u0 + su * a,
        r: u0 + su * f,
        za: z(a),
        zb: z(f),
        a: lo + Math.max(0, a) / U,
        f: lo + Math.min(f, L) / U,
        cap: f <= 0 || a >= L
      };
      write(q, b0 + sv * (sv > 0 ? b : t), b0 + sv * (sv > 0 ? t : b))
    }

    function rect(a, f, b, t) {
      const unit = U / src.scale;
      if (unit > 0)
        for (let x = a + unit; x < f - 1e-9; x += unit) {
          piece(a, x, b, t);
          a = x
        }
      piece(a, f, b, t)
    }
    // Exterior halves only. Hidden ends get no extension. The mate
    // contributes its own shoulder, never an extra dot on top of a body.
    if (!s.shareHead)
      rect(-left, 0, -r, r);
    if (!s.shareTail)
      rect(L, L + right, H - r, H + r);
    // Local levels refer to the complete, current source edge. Intersect
    // their shoulders with a surviving interval only after assigning phase.
    // Aim for one grain. On shallow slopes a full step could leave
    // the source uncovered. Limit rise to the nib plus its reach over
    // the common turn. At either shoulder, (rise - 2*r*V/U)/2 <= r.
    let pitch = Math.min(1, 2 * r * (1 + .70 * V / U)), begin = lo * U, end = hi * U, base = lo * V;
    let h = 0, u = begin;
    for (let k = 1; h < V; k++) {
      let next = Math.min(k * pitch, V);
      if (next <= h)
        break;
      let mid = (h + next) * .5 * (U / V), reach = r * (next - h) / pitch, a = mid - reach,
          f = mid + reach;
      if (a > end)
        break;
      if (a > u) {
        rect(u - begin, Math.min(a, end) - begin, h - base - r, h - base + r);
      }
      if (f > begin) {
        rect(Math.max(a, begin) - begin, Math.min(f, end) - begin, h - base - r, next - base + r);
      }
      u = Math.max(u, f);
      h = next;
    }
    if (u < end) {
      rect(u - begin, L, h - base - r, h - base + r);
    }
  }
}
