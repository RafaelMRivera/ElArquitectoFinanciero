(() => {
  // src/particulas.js
  var TAU = Math.PI * 2;
  var mz = (a, b, t) => a + (b - a) * t;
  var sem = 7;
  var az = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  function obra(fn) {
    const pa = [], li = [], vi = [];
    const o = {
      seg(a, b, w2 = 1, c2 = 0, g = 4e-3, traza = 1) {
        const L = Math.hypot(...a.map((v, i) => v - b[i]));
        pa.push([w2 * L, (t) => {
          if (!traza) return [...a.map((v, i) => mz(v, b[i], t) + (az() - 0.5) * g), c2];
          const n = Math.max(1, Math.round(L / PASO)), u = (Math.min(n - 1, Math.floor(t * n)) + 0.5) / n;
          return [...a.map((v, i) => mz(v, b[i], u) + (az() - 0.5) * g * 0.12), c2];
        }]);
        if (traza) li.push([a, b, c2]);
      },
      cubo(x, y, z, l, h, p, w2 = 1, c2 = 0, g = 4e-3) {
        const X = [x - l / 2, x + l / 2], Y = [y - h / 2, y + h / 2], Z = [z - p / 2, z + p / 2];
        for (const u of Y) for (const v of Z) o.seg([X[0], u, v], [X[1], u, v], w2, c2, g);
        for (const u of X) for (const v of Z) o.seg([u, Y[0], v], [u, Y[1], v], w2, c2, g);
        for (const u of X) for (const v of Y) o.seg([u, v, Z[0]], [u, v, Z[1]], w2, c2, g);
      },
      lleno(x, y, z, l, h, p, w2, c2) {
        pa.push([w2, () => {
          const f = Math.floor(az() * 3), q2 = [az() - 0.5, az() - 0.5, az() - 0.5];
          q2[f] = az() < 0.5 ? -0.5 : 0.5;
          return [x + q2[0] * l, y + q2[1] * h, z + q2[2] * p, c2];
        }]);
      },
      bola(x, y, z, r, w2, c2) {
        pa.push([w2, () => {
          const u = az() * 2 - 1, a = az() * TAU, s = Math.sqrt(1 - u * u);
          return [x + r * s * Math.cos(a), y + r * u, z + r * s * Math.sin(a), c2];
        }]);
      },
      curva(f, n, w2, c2, g = 4e-3, traza = 1) {
        let a = f(0);
        for (let i = 1; i <= n; i++) {
          const b = f(i / n);
          o.seg(a, b, w2, c2, g, traza);
          a = b;
        }
        vi.push([...Array(25)].map((_, i) => f(i / 24)));
      },
      via(P, w2, c2, g = 4e-3) {
        for (let i = 1; i < P.length; i++) o.seg(P[i - 1], P[i], w2, c2, g);
        vi.push(P);
      },
      punto(w2, f) {
        pa.push([w2, f]);
      }
    };
    fn(o);
    const T = pa.reduce((s, p) => s + p[0], 0);
    return { li, vi, puntos(N) {
      sem = 7;
      const r = [];
      let j = 0, ac = 0;
      for (let i = 0; i < N; i++) {
        const k = (i + 0.5) / N * T;
        while (j < pa.length - 1 && k > ac + pa[j][0]) {
          ac += pa[j][0];
          j++;
        }
        r.push(pa[j][1](Math.min(1, (k - ac) / pa[j][0])));
      }
      return r;
    } };
  }
  var anillo = (o, y, r, w2, c2, g) => o.curva((t) => [Math.cos(t * TAU) * r, y, Math.sin(t * TAU) * r], 40, w2, c2, g);
  function marcas(o, y, r, n, c2) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, l = i % 5 ? 0.012 : 0.03;
      o.seg([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * (r + l), y, Math.sin(a) * (r + l)], 0.7, c2, 1e-3);
    }
  }
  function pines(o, x, y, z, s) {
    for (const a of [-1, 1]) for (let i = -1; i <= 1; i++) {
      o.seg([x + a * s / 2, y + i * s * 0.3, z + s / 2], [x + a * (s / 2 + s * 0.28), y + i * s * 0.3, z + s / 2], 0.9, 1, 2e-3);
      o.seg([x + i * s * 0.3, y + a * s / 2, z + s / 2], [x + i * s * 0.3, y + a * (s / 2 + s * 0.28), z + s / 2], 0.9, 1, 2e-3);
    }
  }
  var FIG = {
    /* Método: placas de circuito que bajan, nivel por nivel, hasta el núcleo */
    hondo: { giro: 0.8, esc: 0.86, inc: 0.44, fn: (o) => {
      for (let i = 0; i < 6; i++) {
        const k = i / 5, y = 0.38 - k * 0.62, s = 0.4 * (1 - k * 0.7), c2 = i % 2 ? 2 : 0;
        for (const e of [1, 0.62]) {
          const q2 = s * e;
          for (const [a, b] of [[[-q2, -q2], [q2, -q2]], [[q2, -q2], [q2, q2]], [[q2, q2], [-q2, q2]], [[-q2, q2], [-q2, -q2]]]) o.seg([a[0], y, a[1]], [b[0], y, b[1]], e === 1 ? 1.5 : 0.7, e === 1 ? c2 : 2, 3e-3);
        }
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const d of [-0.4, 0, 0.4]) {
          const p = (r, t) => [a * r * s + b * t * s, y, b * r * s + a * t * s];
          o.via([p(1, d), p(0.82, d), p(0.72, d * 0.55), p(0.62, d * 0.55)], 0.8, d ? 2 : 1);
          o.bola(...p(1, d), 9e-3, 0.05, 1);
        }
        if (i < 5) {
          const s2 = 0.4 * (1 - (i + 1) / 5 * 0.7), y2 = y - 0.124;
          for (const a of [-1, 1]) for (const b of [-1, 1]) o.via([[a * s, y, b * s], [a * s2, y2, b * s2]], 0.7, 3);
        }
      }
      o.via([[0, 0.44, 0], [0, -0.36, 0]], 1.6, 3, 4e-3);
      o.lleno(0, -0.38, 0, 0.09, 0.09, 0.09, 0.8, 3);
      o.cubo(0, -0.38, 0, 0.13, 0.13, 0.13, 1.2, 1);
      anillo(o, -0.46, 0.16, 0.8, 3, 3e-3);
      marcas(o, 0.44, 0.47, 36, 2);
    } },
    /* Definir: mira técnica que encierra un solo núcleo */
    definir: { giro: 0.55, esc: 0.9, inc: 0.34, fn: (o) => {
      const r = 0.36, l = 0.13;
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c2 of [-1, 1]) {
        const p = [a * r, b * r, c2 * r];
        o.seg(p, [a * (r - l), b * r, c2 * r], 2.4, 0, 4e-3);
        o.seg(p, [a * r, b * (r - l), c2 * r], 2.4, 0, 4e-3);
        o.seg(p, [a * r, b * r, c2 * (r - l)], 2.4, 0, 4e-3);
      }
      for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
        const p = [0, 0, 0], q2 = [0, 0, 0];
        p[e] = s * 0.5;
        q2[e] = s * 0.15;
        o.via([p, q2], 1.3, e === 1 ? 3 : 1, 3e-3);
      }
      anillo(o, 0, 0.44, 1.3, 2, 3e-3);
      marcas(o, 0, 0.47, 60, 2);
      o.curva((t) => [Math.cos(t * TAU) * 0.29, Math.sin(t * TAU) * 0.29, 0], 48, 1, 0, 3e-3);
      o.lleno(0, 0, 0, 0.17, 0.17, 0.17, 1.6, 3);
      o.cubo(0, 0, 0, 0.2, 0.2, 0.2, 2.4, 1, 3e-3);
      pines(o, 0, 0, 0, 0.2);
    } },
    /* Descomponer: un módulo que se separa en piezas conectadas por buses */
    descomponer: { giro: 0.55, inc: 0.4, fn: (o) => {
      o.lleno(0, 0, 0, 0.13, 0.13, 0.13, 1, 3);
      o.cubo(0, 0, 0, 0.17, 0.17, 0.17, 2, 3, 3e-3);
      for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
        const c2 = [0, 0, 0];
        c2[e] = s * 0.37;
        const a = [0, 0, 0], b = [0, 0, 0];
        a[e] = s * 0.09;
        b[e] = s * 0.3;
        o.via([a, b], 2, 3, 4e-3);
        o.cubo(...c2, 0.14, 0.14, 0.14, 1.5, 1, 3e-3);
        o.lleno(...c2, 0.1, 0.1, 0.1, 0.5, 0);
      }
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c2 of [-1, 1]) {
        const p = [a * 0.31, b * 0.31, c2 * 0.31];
        o.cubo(...p, 0.1, 0.1, 0.1, 1.1, 0, 3e-3);
        if (a * b * c2 > 0) o.lleno(...p, 0.07, 0.07, 0.07, 0.28, 2);
        o.via([[a * 0.31, b * 0.26, c2 * 0.31], [a * 0.31, 0, c2 * 0.31], [a * 0.31, 0, c2 * 0.07], [a * 0.37, 0, c2 * 0.07]], 0.7, 2, 2e-3);
        o.bola(a * 0.31, 0, c2 * 0.31, 0.012, 0.06, 1);
      }
    } },
    /* Preguntar: un signo de pregunta trazado como circuito, con salidas a cada respuesta */
    preguntar: { giro: 0.42, inc: 0.1, fn: (o) => {
      const B = [];
      for (let i = 0; i <= 34; i++) {
        const a = (195 - i / 34 * 245) * Math.PI / 180;
        B.push([Math.cos(a) * 0.2, 0.2 + Math.sin(a) * 0.2]);
      }
      const u = B[B.length - 1];
      B.push([u[0] - 0.06, u[1] - 0.055], [0.035, -0.01], [0, -0.06], [0, -0.17]);
      const N = B.map((p, i) => {
        const a = B[Math.max(0, i - 1)], b = B[Math.min(B.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y);
        return [y / l, -x / l];
      });
      [-0.07, -0.035, 0, 0.035, 0.07].forEach((d, j) => {
        for (const z of [-0.05, 0.05]) {
          const f = B.slice(j % 2 ? 2 : 0, B.length - (j % 2 ? 1 : 0)).map((p, i) => {
            const n = N[i + (j % 2 ? 2 : 0)];
            return [p[0] + n[0] * d, p[1] + n[1] * d, z];
          });
          o.via(f, z > 0 ? 1.5 : 0.7, j === 2 ? 3 : z < 0 ? 2 : j % 2 ? 1 : 0, 3e-3);
          o.bola(...f[0], 0.014, 0.09, 1);
          o.bola(...f[f.length - 1], 0.014, 0.09, 1);
        }
      });
      [4, 10, 16, 22, 28].forEach((i, j) => {
        const p = B[i], n = N[i], s = -1, a = 0.075, b = 0.14 + j % 2 * 0.05, c2 = [p[0] + s * n[0] * a, p[1] + s * n[1] * a, 0.05], e = [p[0] + s * n[0] * b, p[1] + s * n[1] * b, 0.05], g = [e[0] + Math.sign(e[0] || 1) * 0.07, e[1], 0.05];
        o.via([c2, e, g], 1, 2, 3e-3);
        o.cubo(...g, 0.035, 0.035, 0.035, 0.8, j % 2 ? 3 : 0, 2e-3);
      });
      o.lleno(0, -0.35, 0, 0.09, 0.09, 0.09, 0.9, 3);
      o.cubo(0, -0.35, 0, 0.13, 0.13, 0.13, 2, 1, 3e-3);
      pines(o, 0, -0.35, 0, 0.13);
    } },
    /* Evidenciar: la huella de los datos bajo el escáner */
    evidenciar: { giro: 0.4, inc: 0.08, barre: 1, fn: (o) => {
      const D = (x, y) => [x + 0.025 * Math.sin(y * 7), y, 0.1 - (x * x + y * y) * 0.75];
      for (let k = 0; k < 10; k++) {
        const r = 0.028 + k * 0.036, ry = r * 1.22, yb = -0.43 + k * 0.03, P = [];
        for (let y = yb; y < 0.02; y += 0.02) P.push([-r * (1 + 0.12 * (y * y)), y]);
        for (let i = 0; i <= 26; i++) {
          const a = Math.PI * (1 - i / 26);
          P.push([Math.cos(a) * r, 0.03 + Math.sin(a) * ry]);
        }
        for (let y = 0.01; y > yb + 0.05 * (k % 3); y -= 0.02) P.push([r * (1 + 0.12 * (y * y)), y]);
        const c1 = Math.floor(P.length * (0.18 + k * 0.37 % 1 * 0.6)), h = k % 2 ? 3 : 0;
        for (const q2 of [P.slice(0, c1), P.slice(c1 + h)]) if (q2.length > 2) o.via(q2.map((p) => D(...p)), 1.5, k % 4 === 1 ? 1 : k % 3 === 2 ? 2 : 0, 4e-3);
        if (h || k === 4) o.bola(...D(...P[c1]), 0.015, 0.12, 3);
      }
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        o.seg([a * 0.45, b * 0.49, 0.1], [a * 0.34, b * 0.49, 0.1], 1.4, 1);
        o.seg([a * 0.45, b * 0.49, 0.1], [a * 0.45, b * 0.38, 0.1], 1.4, 1);
      }
      for (let i = 0; i < 17; i++) o.seg([0.47, -0.32 + i * 0.04, 0.1], [i % 4 ? 0.485 : 0.5, -0.32 + i * 0.04, 0.1], 0.8, 2);
    } },
    /* Patronar: un panal que vibra con la misma secuencia */
    patronar: { giro: 0.5, inc: 0.62, fn: (o) => {
      const S = 0.066;
      for (let q2 = -4; q2 <= 4; q2++) for (let r = Math.max(-4, -q2 - 4); r <= Math.min(4, -q2 + 4); r++) {
        const X = S * 1.732 * (q2 + r / 2), Z = S * 1.5 * r, R = Math.hypot(X, Z), y = 0.13 * Math.cos(R * 17) * Math.exp(-R * 1.3), k = ((q2 - r) % 3 + 3) % 3 === 0, c2 = k ? 3 : (q2 + r) % 2 ? 2 : 0, V = [...Array(7)].map((_, i) => {
          const a = i / 6 * TAU + TAU / 12;
          return [X + Math.cos(a) * S * 0.86, y, Z + Math.sin(a) * S * 0.86];
        });
        for (let i = 0; i < 6; i++) o.seg(V[i], V[i + 1], k ? 1.5 : 0.85, c2, 2e-3);
        if (k) {
          o.bola(X, y, Z, 0.013, 0.09, 1);
          o.seg([X, y, Z], [X, -0.24, Z], 0.5, 2, 2e-3);
        }
      }
      for (const z of [-1, 0, 1]) o.via([...Array(25)].map((_, i) => {
        const x = (i / 24 - 0.5) * 0.98, R = Math.hypot(x, z * 0.2);
        return [x, 0.05 + 0.13 * Math.cos(R * 17) * Math.exp(-R * 1.3), z * 0.2];
      }), 1.1, z ? 1 : 3, 3e-3);
      anillo(o, -0.24, 0.49, 1, 2, 2e-3);
      marcas(o, -0.24, 0.515, 48, 2);
    } },
    /* Decidir: muchas rutas entran al procesador y sale una sola */
    decidir: { giro: 0.4, esc: 0.9, inc: 0.2, fn: (o) => {
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU + 0.2, r = i % 2 ? 0.4 : 0.27, Y = Math.sin(a) * r, Z = Math.cos(a) * r, h = 0.07;
        o.via([[-0.52, Y, Z], [-0.36 + i % 3 * 0.04, Y, Z], [-0.19, Math.sin(a) * h, Math.cos(a) * h], [-0.09, Math.sin(a) * h, Math.cos(a) * h]], 1.1, i % 4 === 0 ? 1 : i % 2 ? 0 : 2, 3e-3);
        o.cubo(-0.52, Y, Z, 0.022, 0.022, 0.022, 0.22, 1, 2e-3);
      }
      for (const x of [-0.09, 0.05]) for (let i = 0; i < 6; i++) {
        const p = (j) => [x, Math.sin(j / 6 * TAU) * 0.125, Math.cos(j / 6 * TAU) * 0.125];
        o.seg(p(i), p(i + 1), 2, 1, 3e-3);
        if (x > 0) o.seg([-0.09, ...p(i).slice(1)], p(i), 1.4, 1, 3e-3);
      }
      o.lleno(-0.02, 0, 0, 0.09, 0.09, 0.09, 1, 3);
      for (const d of [-0.012, 0, 0.012]) o.via([[0.05, d, 0], [0.4, d, 0]], 3, 3, 5e-3);
      for (const [r, c2] of [[0.17, 2], [0.115, 0], [0.06, 3]]) o.curva((t) => [0.42, Math.sin(t * TAU) * r, Math.cos(t * TAU) * r], 36, 1.7, c2, 3e-3);
      o.bola(0.42, 0, 0, 0.026, 0.5, 3);
    } },
    /* tarjetas de servicios */
    informes: { giro: 0.5, inc: 0.34, fn: (o) => {
      for (let i = 0; i < 9; i++) {
        o.seg([-0.5, -0.37, -0.24 + i * 0.06], [0.5, -0.37, -0.24 + i * 0.06], 0.45, 2, 2e-3);
        o.seg([-0.5 + i * 0.125, -0.37, -0.24], [-0.5 + i * 0.125, -0.37, 0.24], 0.3, 2, 2e-3);
      }
      [0.4, 0.34, 0.5, 0.3, 0.54].forEach((h, i) => {
        const x = (i - 2) * 0.195, p = 0.44, d = h - p;
        o.cubo(x - 0.03, -0.36 + p / 2, -0.09, 0.12, p, 0.09, 0.6, 1, 2e-3);
        o.lleno(x, -0.36 + h / 2, 0.06, 0.12, h, 0.1, 1.1, i % 2 ? 2 : 0);
        o.cubo(x, -0.36 + h / 2, 0.06, 0.12, h, 0.1, 0.9, 0, 2e-3);
        o.lleno(x + 0.03, -0.36 + (h + p) / 2, 0.115, 0.06, Math.abs(d), 0.02, 0.25, 3);
        o.via([[x, 0.33, 0.06], [x, 0.33 + d * 1.1, 0.06]], 2.2, 3, 3e-3);
        o.bola(x, 0.33 + d * 1.1, 0.06, 0.02, 0.16, 3);
      });
      o.via([[-0.5, 0.33, 0.06], [0.5, 0.33, 0.06]], 2.2, 1, 3e-3);
    } },
    ramas: { giro: 0.4, inc: 0.12, fn: (o) => {
      const y = [0.4, 0.22, 0.05, -0.13, -0.36], g = [0.07, 0.05, 0.035, 0.03, 0.022];
      o.seg([-0.5, 0, 0], [-0.2, 0, 0], 11, 3, 0.12, 0);
      y.forEach((v, i) => {
        for (let k = 0; k < 4; k++) {
          const d = (k - 1.5) * g[i] * 0.5;
          o.curva((t) => {
            const e = sm(t);
            return [-0.2 + t * 0.68, mz(d * 0.6, v + d, e), Math.sin(t * 3.1) * (i - 2) * 0.09];
          }, 20, 0.9 + g[i] * 12, [0, 1, 2, 0, 2][i], g[i] * 0.35);
        }
        o.bola(0.49, v, 0, g[i] * 0.55, 0.16, i ? 0 : 3);
      });
    } },
    hogar: { giro: 0.55, inc: 0.3, fn: (o) => {
      for (let i = 0; i < 8; i++) {
        const k = i / 7, y = -0.38 + k * 0.42;
        o.cubo(0, y, 0, 0.62, 0.028, 0.46, 0.5, i < 3 ? 3 : i % 2 ? 2 : 0, 2e-3);
        if (i < 3) o.lleno(0, y, 0, 0.62, 0.028, 0.46, 0.42, 3);
      }
      for (const z of [-0.27, 0.27]) {
        o.seg([-0.38, 0.08, z], [0, 0.44, z], 1.4, 1);
        o.seg([0.38, 0.08, z], [0, 0.44, z], 1.4, 1);
        o.seg([-0.38, 0.08, z], [0.38, 0.08, z], 0.9, 0);
      }
      o.seg([0, 0.44, -0.27], [0, 0.44, 0.27], 1.4, 1);
      for (const s of [-1, 1]) {
        o.seg([s * 0.38, 0.08, -0.27], [s * 0.38, 0.08, 0.27], 1, 0);
        for (let j = 1; j < 4; j++) o.seg([s * 0.38 * (1 - j / 4), 0.08 + 0.36 * j / 4, -0.27], [s * 0.38 * (1 - j / 4), 0.08 + 0.36 * j / 4, 0.27], 0.5, 2);
      }
    } },
    nudo: { giro: 0.8, inc: 0.2, fn: (o) => {
      const f = (t, u = 0, v = 0) => {
        const a = t * TAU, r = 0.3 + 0.13 * Math.cos(3 * a);
        return [r * Math.cos(2 * a) + u, r * Math.sin(2 * a) + v, 0.17 * Math.sin(3 * a)];
      };
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU;
        o.curva((t) => f(t, Math.cos(a) * 0.032, Math.sin(a) * 0.032), 130, 1, [0, 2, 0, 1, 0][i], 4e-3, i === 0 || i === 3);
      }
      o.punto(1.6, () => {
        const p = f(az() * 0.16 + 0.02), a = az() * TAU;
        return [p[0] + Math.cos(a) * 0.036, p[1] + Math.sin(a) * 0.036, p[2], 3];
      });
    } }
  };
  var sm = (t) => t * t * (3 - 2 * t);
  var PASO = innerWidth <= 820 ? 0.026 : 0.0165;
  var TRAZO = 1.7;
  function particulas(cv, figs, N, { col = ["#4ADE80", "#ffffff", "#8FBFA5", "#b6f25a"], talla = 1, ini, ancho, pulso = "#ffffff" } = {}) {
    const x = cv.getContext("2d"), F3 = {};
    for (const k in figs) {
      const g = figs[k];
      if (g.cuerpo) F3[k] = { ...g, p: g.cuerpo(N), li: [] };
      else {
        const b = obra(g.fn);
        F3[k] = { ...g, p: b.puntos(N), li: b.li, vi: b.vi };
      }
    }
    let act = ini || Object.keys(figs)[0], w2 = 0, h = 0, d = 1, vis = false, mx = 0, my = 0, cx = 0, cy = 0, edad = 9, inc = F3[act].inc, px = -1e4, py = -1e4;
    const P = F3[act].p.map((p, i) => ({ x: p[0], y: p[1], z: p[2], vx: 0, vy: 0, vz: 0, o: p, r: 0.78 + i * 37 % 10 / 34 }));
    new IntersectionObserver((e) => vis = e[0].isIntersecting).observe(cv);
    addEventListener("pointermove", (e) => {
      if (!vis) return;
      const r = cv.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      px = mx * r.width;
      py = my * r.height;
    }, { passive: true });
    let agarre = null, ry = 0, rx = 0, wy = 0, wx = 0, suelto = 9, ult = 0;
    const topeX = (v) => Math.max(-1.25, Math.min(1.25, v));
    cv.classList.add("gira");
    cv.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      agarre = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      wy = wx = 0;
      cv.setPointerCapture(e.pointerId);
      cv.classList.add("asida");
    });
    cv.addEventListener("pointermove", (e) => {
      if (!agarre) return;
      const k = 5.2 / Math.max(260, Math.min(w2, h)), a = (e.clientX - agarre.x) * k, b = (e.clientY - agarre.y) * k, q2 = Math.max(8, e.timeStamp - agarre.t) / 1e3;
      ry += a;
      rx = topeX(rx + b);
      wy = wy * 0.4 + a / q2 * 0.6;
      wx = wx * 0.4 + b / q2 * 0.6;
      agarre = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      if (performance.now() - ult > 150) pinta(0, 0);
    });
    const soltar = (e) => {
      if (!agarre) return;
      if (e.timeStamp - agarre.t > 90) wy = wx = 0;
      wy = Math.max(-9, Math.min(9, wy));
      wx = Math.max(-5, Math.min(5, wx));
      agarre = null;
      suelto = 0;
      cv.classList.remove("asida");
    };
    cv.addEventListener("pointerup", soltar);
    cv.addEventListener("pointercancel", soltar);
    const giro = (dt) => {
      if (agarre || !dt) return;
      const f = Math.exp(-dt * 2.2);
      ry += wy * dt;
      rx = topeX(rx + wx * dt);
      wy *= f;
      wx *= f;
      suelto += dt;
      if (suelto > 2.6) {
        const c2 = Math.round(ry / TAU) * TAU, k = 1 - Math.exp(-dt * 1.6 * Math.min(1, (suelto - 2.6) / 1.2));
        ry += (c2 - ry) * k;
        rx -= rx * k;
      }
    };
    let tz = 1, tzM = 1;
    const pinta = (t, dt) => {
      giro(dt);
      const g = F3[act], f = g.p, s = ancho ? w2 * 0.96 : Math.min(w2, h) * 0.94 * (g.esc || 1), e = Math.min(dt, 0.033) * 60;
      edad += dt;
      inc += (g.inc - inc) * Math.min(1, dt * 4);
      if (!agarre) cx += (Math.max(-1, Math.min(1, mx)) - cx) * Math.min(1, dt * 4);
      if (!agarre) cy += (Math.max(-1, Math.min(1, my)) - cy) * Math.min(1, dt * 4);
      const a = (ancho ? Math.sin(t * 0.6) * 0.18 : g.giro * (Math.sin(t * 0.32) * 0.55) + 0.52) + cx * 0.7 + ry, b = inc + cy * 0.45 + rx, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const pr = (X, Y, Z) => {
        const u = X * ca + Z * sa, v = -X * sa + Z * ca, q2 = Y * cb - v * sb, n = Y * sb + v * cb, k = 1 / (1 - n * 0.42);
        return [u * s * k * 0.93, -q2 * s * k * 0.93, k];
      };
      x.setTransform(d, 0, 0, d, w2 / 2 * d, h / 2 * d);
      x.clearRect(-w2 / 2, -h / 2, w2, h);
      const al = dt ? Math.max(0, Math.min(1, (edad - TRAZO) / 0.7)) : 1;
      x.globalAlpha = 1;
      const cub = [[], [], [], [], [], [], [], []], ba = dt ? Math.sin(t * 1.05) * 0.5 : 9;
      if (dt) tz += (tzM - tz) * Math.min(1, dt * 7);
      const lleno = tz > 0.995, van = !dt ? P.length : lleno ? edad / TRAZO * P.length : tz * P.length;
      P.forEach((p, i) => {
        if (!lleno && dt) {
          const o3 = f[i];
          p.o = o3;
          p.x = o3[0];
          p.y = o3[1];
          p.z = o3[2];
          p.vx = p.vy = p.vz = 0;
          if (i > van) return;
        } else if (i <= van) p.o = f[i];
        const o2 = p.o, nuevo = dt && i <= van && i > van - P.length * 0.035;
        if (!dt) {
          p.x = o2[0];
          p.y = o2[1];
          p.z = o2[2];
        } else {
          const k = (0.05 + i % 9 * 2e-3) * e, fr = Math.pow(0.74, e);
          p.vx = (p.vx + (o2[0] - p.x) * k) * fr;
          p.vy = (p.vy + (o2[1] - p.y) * k) * fr;
          p.vz = (p.vz + (o2[2] - p.z) * k) * fr;
          p.x += p.vx * e;
          p.y += p.vy * e;
          p.z += p.vz * e;
        }
        const q2 = pr(p.x, p.y, p.z);
        let X = q2[0], Y = q2[1];
        const dx = X - px, dy = Y - py, D = dx * dx + dy * dy;
        if (D < 4900 && !agarre) {
          const z = (1 - Math.sqrt(D) / 70) * 16 / Math.sqrt(D + 1);
          X += dx * z;
          Y += dy * z;
        }
        const br = Math.abs(p.y - ba) < 0.016;
        cub[br ? 3 : o2[3] * 2 + (q2[2] > 1 ? 1 : 0)].push(X, Y, p.r * talla * q2[2] * (s > 400 ? 1.4 : 1.02) * (br ? 1.5 : nuevo ? 1.9 : 1));
      });
      cub.forEach((l, i) => {
        x.fillStyle = col[i >> 1];
        x.globalAlpha = i & 1 ? 1 : 0.55;
        x.beginPath();
        for (let j = 0; j < l.length; j += 3) {
          const r = l[j + 2];
          x.rect(l[j] - r, l[j + 1] - r, r * 2, r * 2);
        }
        x.fill();
      });
      x.globalAlpha = 1;
      if (dt && al > 0.2 && g.vi && tz > 0.97) g.vi.forEach((v, i) => {
        if (i % Math.ceil(g.vi.length / 26)) return;
        const n = v.length - 1;
        for (let j = 0; j < 5; j++) {
          const u = ((t * 0.34 + i * 0.173) % 1 - j * 0.018) * n;
          if (u < 0) continue;
          const b2 = Math.min(n - 1, Math.floor(u)), q2 = pr(...v[b2].map((a2, k) => mz(a2, v[b2 + 1][k], u - b2)));
          x.fillStyle = pulso;
          x.globalAlpha = al * (1 - j * 0.2);
          const r = (3.2 - j * 0.5) * q2[2] * (s > 400 ? 1 : 0.7);
          x.fillRect(q2[0] - r, q2[1] - r, r * 2, r * 2);
        }
      });
      x.globalAlpha = 1;
      if (g.barre && al > 0 && dt) {
        const a2 = pr(-0.44, ba * 0.98, 0.1), b2 = pr(0.44, ba * 0.98, 0.1);
        x.globalAlpha = al * 0.9;
        x.fillStyle = col[3];
        for (let n = 0; n <= 46; n++) {
          const u = n / 46;
          x.fillRect(mz(a2[0], b2[0], u) - 1.4, mz(a2[1], b2[1], u) - 1.4, 2.8, 2.8);
        }
        ;
        x.globalAlpha = 1;
      }
    };
    const o = {
      tam() {
        d = Math.min(devicePixelRatio || 1, 2);
        w2 = cv.clientWidth;
        h = cv.clientHeight;
        cv.width = w2 * d;
        cv.height = h * d;
        pinta(0, 0);
      },
      ir(k, seco) {
        if (k === act) return;
        act = k;
        edad = 0;
        if (seco) return pinta(0, 0);
      },
      tick(t, dt) {
        if (vis) {
          ult = performance.now();
          pinta(t, dt);
        }
      },
      /* contorno que se dibuja con el scroll: 0 vacío, 1 completo */
      trazo(v, ya) {
        tzM = v;
        if (ya) tz = v;
        edad = 9;
      }
    };
    o.tam();
    return o;
  }

  // src/telefonos.js
  var co = (v) => "$" + Math.round(v).toLocaleString("es-CO");
  var ic = { cu: '<path d="M3 6h18v12H3zM3 10h18"/>', ta: '<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z"/>', li: '<path d="M9 15l6-6M8 12l-3 3a3.5 3.5 0 005 5l2-2M16 12l3-3a3.5 3.5 0 00-5-5l-2 2"/>', me: '<path d="M4 7h16M4 12h16M4 17h16"/>', ho: '<path d="M4 11l8-7 8 7v9H4z"/>', su: '<path d="M17 5H7l6 7-6 7h10"/>', ex: '<path d="M5 4h14v16H5zM8 9h8M8 13h8"/>', ch: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', mi: '<path d="M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4"/>' };
  var I = (k, s = "1.7em") => `<svg viewBox="0 0 24 24" style="width:${s};height:${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${ic[k]}</svg>`;
  var tarjeta = (n, s, d, f) => `<div class="tb" style="background:${f}"><b>${n}</b><span>Saldo actual<br><strong>${s}</strong></span><em>•••• ${d}</em><i></i></div>`;
  var F = ["linear-gradient(135deg,#d9f21c,#c6e80a)", "repeating-radial-gradient(circle at 110% -20%,#3d4743 0 9px,#333c38 9px 18px)", "linear-gradient(140deg,#9c5bd6,#6f35a8)", "linear-gradient(140deg,#c93a4c,#8d1a2b)"];
  var TJ = [["NÓMINA · AHORROS", "$850.000", "0001", F[0]], ["AHORROS", "$306.815", "0002", F[1]], ["META AHORRO", "$150.000", "0003", F[2]], ["BILLETERA", "$50.000", "0004", F[3]]];
  var MV = [["24", "Nómina", "6:02 am · recibo", "Ingresos · Salario", 42e5, "i"], ["23", "Arriendo", "9:15 am · pago", "Hogar · Arriendo", -95e4, "g"], ["22", "Traslado a Ahorros", "7:26 pm · envío", "Traslado enviado", -356815, "t"], ["22", "Supermercado", "5:20 pm · compra", "Alimentación · Mercado", -265e3, "g"], ["21", "Energía", "1:33 pm · pago", "Servicios Públicos · Energía", -142e3, "g"], ["20", "Combustible", "4:21 pm · compra", "Transporte · Gasolina", -12e4, "g"], ["19", "Panadería", "8:07 am · compra", "Alimentación · Panadería", -18500, "g"], ["18", "Agua", "11:07 am · pago", "Servicios Públicos · Agua", -57300, "g"], ["17", "Almuerzo", "12:40 pm · compra", "Alimentación · Comida externa", -32e3, "g"]];
  var fila = (m) => `<div class="mvv ${m[5]}"><span class="dia">${m[0]}<small>DIC</small></span><span class="de"><b>${m[1]}</b><small>${m[2]}</small><u>${m[3]}</u></span><strong>${m[4] > 0 ? "+" : "−"}${co(Math.abs(m[4]))}</strong></div>`;
  var tabs = (l, k) => `<div class="tabs2">${l.map((x, i) => `<span class="${i === k ? "on" : ""}">${I(x[0])}${x[1]}</span>`).join("")}</div>`;
  var NF = [["cu", "Cuentas"], ["ta", "Tablero"], ["li", "Sin pago"], ["me", "Menú"]];
  var NH = [["ho", "Inicio"], ["me", "Movimientos"], ["su", "Simular"], ["ex", "Extractos"], ["ch", "Chat"]];
  function fincash(pau2) {
    return `
 <div class="pz on"><div class="titulo2">Mis cuentas</div><div class="cuerpo"><div class="tj sal"><em>SALDO ACTUAL DE TUS CUENTAS ACTIVAS</em><div class="n" data-n="1356815">$1.356.815</div><em>4 cuentas activas. Incluye los movimientos de tus comprobantes y extractos.</em></div><h4 class="h4m">CUENTAS DE AHORRO</h4><div class="rej">${TJ.map((x, i) => `<div style="--d:${i}">${tarjeta(...x)}<p class="${i === 3 ? "no" : ""}">${i === 3 ? "✕ Sin extracto conciliado" : "✓ Conciliado hasta nov 2026"}</p></div>`).join("")}</div></div><img class="pauf" src="${pau2}" alt=""><div class="fab">+</div>${tabs(NF, 0)}</div>
 <div class="pz"><div class="titulo2">Mis cuentas</div><div class="chipc"><i style="background:${F[0]}"></i><b>Nómina · •••• 0001</b></div><div class="cuerpo"><div class="lista"><div class="tj" style="margin-bottom:.6em"><h4>Movimientos de la cuenta</h4><div class="filt"><b>Todos</b><span>Gastos</span><span>Ingresos</span><span>Traslados</span></div></div>${MV.map(fila).join("")}</div></div><img class="pauf" src="${pau2}" alt=""><div class="fab">+</div>${tabs(NF, 0)}</div>
 <div class="pz osp"><div class="ter">Terminar</div><p class="pn">● PAU</p><p class="ps" data-t="Hola, soy Pau. ¿Qué quieres descubrir hoy?"></p><div class="pa2"><img src="${pau2}" alt=""><i></i><i></i></div><div class="qas"><div class="preg"><p class="yo">¿Cuánto es mi presupuesto de este mes?</p><p class="ella"><b>$2.000.000</b>. Llevas $1.584.800 y te quedan $415.200.</p></div><div class="preg"><p class="yo">¿Cuánto me consumí en servicios públicos?</p><p class="ella"><b>$199.300</b>: energía $142.000 y agua $57.300.</p></div><div class="preg"><p class="yo">¿Cuánto es el consumo de gasolina de este mes?</p><p class="ella"><b>$120.000</b>, en una sola compra el 20 de diciembre.</p></div></div><div class="mic">${I("mi", "1.9em")}</div><svg class="olas" viewBox="0 0 400 120" preserveAspectRatio="none"><path/><path/><path/></svg></div>`;
  }
  function credito() {
    const S = 12e7, i = Math.pow(1.12, 1 / 12) - 1, C = S * i / (1 - Math.pow(1 + i, -180)), corre = (c2) => {
      let s = S, m = 0, t = 0;
      const f = [];
      while (s > 0.5 && m < 600) {
        const it = s * i, k = Math.min(s, c2 - it);
        t += it;
        s -= k;
        m++;
        f.push([it, k, s]);
      }
      return { m, t, f };
    };
    return { S, C, i, a: corre(C), b: corre(C + 2e5) };
  }
  function hiporiver(logo) {
    const k = credito(), [I1, K1] = k.a.f[0], p = I1 / k.C, R = 38, L = 2 * Math.PI * R, ys = [0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168].map((q2) => k.a.f[q2]);
    return `<div class="cab2"><img src="${logo}" alt=""></div>
 <div class="pz on"><div class="cuerpo"><div class="tj oscu"><em>Saldo del crédito</em><div class="n">${co(k.S)}</div></div><div class="tj tres"><span><em>Tasa E.A.</em><b>12,00%</b></span><span><em>Cuota</em><b>1 de 180</b></span><span><em>Falta</em><b>15 años</b></span></div>
 <div class="tj alerta"><em>Si te quedas con las condiciones iniciales, terminarás pagando</em><div class="n">$${(k.C * 180 / 1e6).toLocaleString("es-CO", { maximumFractionDigits: 1 })}M</div><em>solo en capital e intereses: <b>${(k.C * 180 / k.S).toLocaleString("es-CO", { maximumFractionDigits: 1 })} veces</b> tu saldo de hoy</em></div>
 <div class="tj"><em>Valor de la cuota, sin seguros</em><div class="n" style="font-size:1.5em">${co(k.C)}</div><div class="don"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R}" stroke="#0A5C36"/><circle class="arc" cx="50" cy="50" r="${R}" stroke="#C4273B" style="--l:${L};--v:${L * p}"/></svg><div><p><i style="background:#C4273B"></i>Interés<b>${co(I1)}</b></p><p><i style="background:#0A5C36"></i>Capital<b>${co(K1)}</b></p></div></div></div></div>${tabs(NH, 0)}</div>
 <div class="pz"><div class="cuerpo"><h4 class="h4g">Movimientos</h4><div class="tj"><em>Interés y capital de la cuota, por año del crédito</em><div class="ley2"><b style="background:#C4273B">Interés</b><b style="background:#0A5C36">Capital</b></div><svg class="colu" viewBox="0 0 300 190">${ys.map((f, q2) => {
      const h = f[0] / k.C * 165;
      return `<g style="--d:${q2}"><rect x="${q2 * 20 + 1}" y="0" width="17" height="${h}" fill="#C4273B"/><rect x="${q2 * 20 + 1}" y="${h + 1}" width="17" height="${164 - h}" fill="#0A5C36"/></g><text x="${q2 * 20 + 9.5}" y="184" font-size="10.5" text-anchor="middle" fill="#46584d">${q2 + 1}</text>`;
    }).join("")}</svg></div><div class="tj"><div class="fila"><b>Concepto</b><b>Pesos</b><b>%</b></div><div class="fila"><span>Interés</span><span>${co(I1)}</span><span>${(p * 100).toLocaleString("es-CO", { maximumFractionDigits: 1 })}%</span></div><div class="fila"><span>Capital</span><span>${co(K1)}</span><span>${((1 - p) * 100).toLocaleString("es-CO", { maximumFractionDigits: 1 })}%</span></div><div class="fila"><b>Valor cuota</b><b>${co(k.C)}</b><b>100%</b></div></div></div>${tabs(NH, 1)}</div>
 <div class="pz"><div class="cuerpo"><h4 class="h4g">Simular</h4><div class="tj"><div class="fila"><span></span><b>Actual</b><b>Nuevo</b></div><div class="fila"><span>Valor préstamo</span><span>$120M</span><span>$120M</span></div><div class="fila"><span>Tasa E.A.</span><span>12,00%</span><span>12,00%</span></div><div class="fila"><span>Abono extra al mes</span><span>$0</span><span class="campo" id="abono">$0</span></div><div class="fila"><span>Meses</span><span>${k.a.m}</span><span id="mesesN">${k.a.m}</span></div><div class="fila"><span>Intereses</span><span>$${Math.round(k.a.t / 1e6)}M</span><span id="intN">$${Math.round(k.a.t / 1e6)}M</span></div><div class="b2" id="bCalc">Calcular comparativo</div></div><div class="tj exito" id="exito"><em>Te ahorrarías</em><div class="n">${k.a.m - k.b.m} meses</div><em>y $${Math.round((k.a.t - k.b.t) / 1e6)}M en intereses. Estimación con datos de ejemplo.</em></div><div class="b3">Quiero mi asesoría personalizada</div></div>${tabs(NH, 2)}</div>`;
  }

  // src/figuras.js
  var rr = (l, h, r, z, n = 5) => {
    const P = [];
    for (const [cx, cy, a0] of [[l / 2 - r, h / 2 - r, 0], [-l / 2 + r, h / 2 - r, 90], [-l / 2 + r, -h / 2 + r, 180], [l / 2 - r, -h / 2 + r, 270]]) for (let i = 0; i <= n; i++) {
      const a = (a0 + 90 * i / n) * Math.PI / 180;
      P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
    }
    P.push(P[0]);
    return P;
  };
  var mv = (P, x, y) => P.map((p) => [p[0] + x, p[1] + y, p[2]]);
  var F2 = {
    /* gráfica de barras de las finanzas del mes */
    barras: { giro: 0.42, inc: 0.22, esc: 1.02, fn: (o) => {
      o.seg([-0.52, -0.38, 0.09], [0.52, -0.38, 0.09], 2, 1, 3e-3);
      o.seg([-0.52, -0.38, -0.09], [0.52, -0.38, -0.09], 1, 2, 3e-3);
      for (let i = 1; i < 5; i++) o.seg([-0.52, -0.38 + i * 0.2, -0.09], [0.52, -0.38 + i * 0.2, -0.09], 0.5, 2, 1e-3);
      [0.34, 0.55, 0.43, 0.68, 0.84].forEach((h, i) => {
        const x = (i - 2) * 0.205, c2 = [0, 2, 0, 2, 3][i];
        o.lleno(x, -0.38 + h / 2, 0, 0.145, h, 0.17, 5.5 * h, c2);
        o.cubo(x, -0.38 + h / 2, 0, 0.145, h, 0.17, 1.5, 1, 3e-3);
      });
    } },
    /* símbolo de advertencia: el gasto que hay que mirar */
    alerta: { giro: 0.36, inc: 0.1, esc: 1.04, fn: (o) => {
      const V = [[0, 0.44], [-0.5, -0.4], [0.5, -0.4]], tri = (k, z) => {
        const P = [], r = 0.16 * k;
        for (let i = 0; i < 3; i++) {
          const a = V[(i + 2) % 3], b = V[i], d = V[(i + 1) % 3], u = (p, q2) => {
            const l = Math.hypot(q2[0] - p[0], q2[1] - p[1]);
            return [(q2[0] - p[0]) / l, (q2[1] - p[1]) / l];
          }, m = u(b, a), n = u(b, d), B = [b[0] * k, (b[1] + 0.12) * k - 0.12], s = [B[0] + m[0] * r, B[1] + m[1] * r], e = [B[0] + n[0] * r, B[1] + n[1] * r];
          for (let t = 0; t <= 8; t++) {
            const q2 = t / 8, w2 = 1 - q2;
            P.push([w2 * w2 * s[0] + 2 * w2 * q2 * B[0] + q2 * q2 * e[0], w2 * w2 * s[1] + 2 * w2 * q2 * B[1] + q2 * q2 * e[1], z]);
          }
        }
        P.push(P[0]);
        return P;
      };
      for (const z of [-0.08, 0.08]) for (const k of [1, 0.95, 0.9]) o.via(tri(k, z), z > 0 ? 1.5 : 0.8, k === 1 ? 1 : z > 0 ? 0 : 2, 5e-3);
      for (let i = 0; i < 27; i += 4) {
        const a = tri(1, 0.08)[i];
        o.seg(a, [a[0], a[1], -0.08], 0.6, 2, 2e-3);
      }
      o.punto(9, () => {
        const y = -0.13 + Math.random() * 0.31, w2 = 0.035 + (y + 0.13) * 0.075;
        return [(Math.random() - 0.5) * 2 * w2, y, (Math.random() - 0.5) * 0.1, 3];
      });
      o.via([[-0.035, -0.13, 0.05], [-0.06, 0.18, 0.05], [0.06, 0.18, 0.05], [0.035, -0.13, 0.05], [-0.035, -0.13, 0.05]], 1.6, 1, 3e-3);
      o.bola(0, -0.235, 0, 0.05, 2.4, 3);
    } },
    ramas: FIG.ramas,
    /* la voz: un globo de conversación con las ondas de quien pregunta */
    voz: { giro: 0.22, inc: 0.06, esc: 0.96, fn: (o) => {
      for (const z of [-0.09, 0.09]) {
        o.via(mv(rr(0.86, 0.58, 0.14, z, 8), 0, 0.08), 2.6, z > 0 ? 0 : 2, 3e-3);
        o.via([[-0.2, -0.21, z], [-0.26, -0.4, z], [-0.03, -0.21, z]], 1.2, z > 0 ? 0 : 2, 3e-3);
      }
      for (let i = 0; i < 13; i++) {
        const x = (i - 6) * 0.056, h = 0.05 + 0.36 * Math.abs(Math.sin(i * 1.15 + 0.6)) * (1 - Math.abs(i - 6) / 9);
        o.lleno(x, 0.08, 0, 0.026, h, 0.05, 1.1, i % 3 === 0 ? 3 : i % 3 === 1 ? 1 : 0);
        o.seg([x, 0.08 - h / 2, 0], [x, 0.08 + h / 2, 0], 0.5, 3, 4e-3);
      }
      for (let i = 0; i < 3; i++) o.curva((t) => {
        const a = (-38 + 76 * t) * Math.PI / 180, r = 0.5 + i * 0.045;
        return [Math.cos(a) * r - 0.02, Math.sin(a) * r + 0.08, 0];
      }, 14, 0.5, 3, 2e-3);
    } },
    hogar: FIG.hogar,
    /* cuota de cada año: interés arriba, capital abajo (crédito de ejemplo) */
    cuota: { giro: 0.34, inc: 0.24, esc: 1.04, fn: (o) => {
      const k = credito();
      o.seg([-0.52, -0.36, 0], [0.52, -0.36, 0], 1.4, 1, 3e-3);
      for (let a = 0; a < 15; a++) {
        const f = k.a.f[a * 12], x = (a - 7) * 0.067, cap = 0.7 * f[1] / k.C, it = 0.7 - cap;
        o.lleno(x, -0.36 + cap / 2, 0, 0.046, cap, 0.07, 4.2 * cap, 0);
        o.cubo(x, -0.36 + cap / 2, 0, 0.046, cap, 0.07, 0.5, 0, 2e-3);
        o.lleno(x, -0.36 + cap + it / 2 + 0.012, 0, 0.046, it, 0.07, 4.2 * it, 3);
        o.cubo(x, -0.36 + cap + it / 2 + 0.012, 0, 0.046, it, 0.07, 0.5, 3, 2e-3);
      }
    } },
    /* saldo con y sin abono: el espacio entre las curvas es lo que te ahorras */
    ahorro: { giro: 0.3, inc: 0.12, esc: 1.04, fn: (o) => {
      const k = credito(), s = (r, m) => {
        m = Math.max(0, Math.round(m));
        return m >= r.f.length ? 0 : r.f[m][2] / k.S;
      }, X = (m) => -0.47 + m / 180 * 0.94, Y = (v) => -0.34 + v * 0.72;
      o.seg([-0.47, -0.34, 0], [0.5, -0.34, 0], 1.6, 1, 3e-3);
      o.seg([-0.47, -0.34, 0], [-0.47, 0.42, 0], 1.2, 1, 3e-3);
      for (const z of [-0.05, 0, 0.05]) {
        o.curva((t) => [X(t * 180), Y(s(k.a, t * 180)), z], 40, z ? 0.8 : 2.2, z ? 2 : 1, 3e-3);
        o.curva((t) => [X(t * k.b.m), Y(s(k.b, t * k.b.m)), z], 40, z ? 1 : 2.8, z ? 0 : 3, 3e-3);
      }
      o.punto(9, () => {
        const m = Math.random() * 180, a = s(k.a, m), b = s(k.b, m), u = Math.random();
        return Math.random() < (a - b) * 3.2 ? [X(m), Y(b + (a - b) * u), (Math.random() - 0.5) * 0.08, 3] : [X(m), Y(b * u), (Math.random() - 0.5) * 0.08, 0];
      });
      o.bola(X(k.b.m), -0.34, 0, 0.03, 0.5, 3);
      o.bola(X(180), -0.34, 0, 0.022, 0.3, 1);
      for (let i = 0; i <= 15; i++) o.seg([X(i * 12), -0.34, 0], [X(i * 12), i % 5 ? -0.36 : -0.385, 0], 0.3, 2, 1e-3);
    } },
    definir: FIG.definir,
    descomponer: FIG.descomponer,
    preguntar: FIG.preguntar,
    evidenciar: FIG.evidenciar,
    patronar: FIG.patronar,
    decidir: FIG.decidir,
    informes: FIG.informes,
    nudo: FIG.nudo
  };

  // src/fono.css
  var fono_default = `
:host{--ab:#04210F;--es:#0A5C36;--vi:#4ADE80;--me:#E3F2E9;--bl:#fff;--gris:#9DC6AF;--ac:#404040;--bueno:#7aca00;--malo:#ff0000;--m:clamp(20px,5vw,84px)}
*{box-sizing:border-box}
html{background:var(--ab);-webkit-text-size-adjust:100%}
body{margin:0;font:400 clamp(16px,1.15vw,19px)/1.5 "Public Sans",system-ui,sans-serif;color:var(--ab);overflow-x:clip}
h1,h2,h3,p,ul,ol,dl,dd,figure{margin:0;padding:0}
ul,ol{list-style:none}
[hidden]{display:none!important}
h2{font-weight:800;font-size:clamp(30px,4.3vw,68px);line-height:1.02;letter-spacing:-.035em;text-wrap:balance}
small{font-size:14px;opacity:.78;line-height:1.4}
a{color:inherit;text-underline-offset:4px}
:focus-visible{outline:3px solid var(--vi);outline-offset:3px;border-radius:6px}
.blanco :focus-visible,.menta :focus-visible,.vibrante :focus-visible{outline-color:var(--ab)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.saltar{position:fixed;left:12px;top:-80px;z-index:50;background:var(--vi);color:var(--ab);padding:12px 18px;border-radius:8px;font-weight:700}.saltar:focus{top:12px}
canvas#fondo,canvas#gl{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;pointer-events:none}
#fondo{z-index:0}#gl{z-index:2}

.nav{position:fixed;z-index:20;left:50%;top:14px;transform:translateX(-50%);width:min(1240px,calc(100vw - 28px));display:flex;align-items:center;gap:26px;padding:8px 8px 8px 18px;border-radius:16px;background:rgba(4,33,15,.9);color:#fff;box-shadow:0 0 0 1px rgba(157,198,175,.2)}
.marca{display:flex;align-items:center;gap:12px;text-decoration:none;font-weight:700;letter-spacing:-.01em;white-space:nowrap;margin-right:auto;min-height:44px}
.nav nav{display:flex;gap:22px}.nav nav>a,.desp>button{position:relative;text-decoration:none;font:500 15px/1.4 "Public Sans";color:#fff;padding:11px 0;white-space:nowrap;border:0;background:none;cursor:pointer}.nav nav>a:hover,.desp>button:hover{color:var(--vi)}
.nav nav>a::after,.desp>button::after{content:"";position:absolute;left:0;right:0;bottom:4px;height:3px;background:var(--vi);transform:skewX(-28deg) scaleX(0);transform-origin:left;transition:transform .35s}.nav nav .on::after{transform:skewX(-28deg)}
.desp{position:relative}.desp>button{display:flex;align-items:center;gap:8px}.desp svg{transition:transform .25s}.desp>button[aria-expanded=true] svg{transform:rotate(180deg)}
.mapps{position:absolute;left:-18px;top:calc(100% + 16px);width:290px;padding:10px;border-radius:16px;background:var(--ab);box-shadow:0 0 0 1px rgba(157,198,175,.25),0 26px 50px -16px rgba(0,0,0,.7);display:grid;gap:4px;opacity:0;visibility:hidden;transform:translateY(-8px);transition:.22s}.desp>button[aria-expanded=true]+.mapps{opacity:1;visibility:visible;transform:none}
.mapps a{display:grid;grid-template-columns:92px 1fr;gap:14px;align-items:center;padding:12px;border-radius:10px;text-decoration:none;color:#fff;font-weight:650}.mapps a:hover,.mapps a:focus-visible{background:#0b3a20}.mapps img{width:92px;height:auto}.mapps small{display:block;font-size:13px;font-weight:450}
.mov.ham{display:none}
.seg{position:absolute;left:var(--m);top:clamp(92px,12vh,108px);z-index:4;display:flex;align-items:center;gap:12px;font-size:16px;font-weight:700;letter-spacing:-.005em;line-height:1.2;color:var(--vi)}.seg::before{content:"";width:30px;height:11px;border-radius:2.5px;background:currentColor;transform:skewX(-28deg);flex:none}.seg b{color:#fff;padding-left:12px;border-left:2px solid currentColor}.seg.fl{position:static;margin-bottom:16px}
.cla .seg,.blanco .seg,.menta .seg{color:var(--es)}.vibrante .seg,.vibrante .seg b{color:var(--ab)}
.hilo{position:fixed;z-index:15;right:20px;top:50%;height:min(48vh,400px);width:12px;transform:translateY(-50%);display:flex;flex-direction:column;justify-content:space-between;align-items:center;color:#fff;transition:opacity .3s,color .3s}.hilo.osc2{color:var(--ab)}.hilo.fuera{opacity:0;pointer-events:none}.hilo::before,.hilo>i{content:"";position:absolute;left:5px;top:6px;bottom:6px;width:2px;background:currentColor;opacity:.28}.hilo>i{opacity:1;transform:scaleY(var(--h,0));transform-origin:top}
.hilo a{position:relative;width:12px;height:12px;color:inherit}.hilo a::before{content:"";position:absolute;inset:1px;background:currentColor;opacity:.45;transform:skewX(-28deg);border-radius:2px;transition:.3s}.hilo a.ya::before{opacity:1}.hilo a.on::before{transform:skewX(-28deg) scale(1.55)}.hilo a::after{content:"";position:absolute;inset:-14px -10px}
.hilo a span{position:absolute;right:26px;top:50%;transform:translate(8px,-50%);white-space:nowrap;background:var(--ab);color:#fff;font-size:14px;font-weight:600;padding:6px 12px;border-radius:8px;opacity:0;pointer-events:none;transition:.2s}.hilo a:hover span,.hilo a:focus-visible span{opacity:1;transform:translate(0,-50%)}
.mov{width:44px;height:44px;border:0;border-radius:10px;background:transparent;color:var(--gris);cursor:pointer;display:grid;place-items:center}.mov:hover{color:#fff}.mov[aria-pressed=true]{background:var(--vi);color:var(--ab)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:14px 26px;border-radius:12px;background:var(--vi);color:var(--ab);font-weight:750;text-decoration:none;transition:background .2s,transform .2s;text-align:center;line-height:1.2}
.btn:hover{background:#7af0a4}.btn:active{transform:translateY(2px)}
.btn.chico{min-height:44px;padding:10px 18px;font-size:15px;white-space:nowrap}
.btn.negro{background:var(--ab);color:#fff}.btn.negro:hover{background:#0b3a1f}
.btn.grande{min-height:68px;padding:18px 40px;font-size:21px}

.osc{color:#fff}
.plana{position:relative;z-index:4;padding:clamp(80px,12vh,150px) 0}
.pin{position:relative;height:calc(var(--l)*100vh)}
.pin.plana{padding:0}
.esc{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;z-index:3}
.esc.atras{z-index:1}.atras+.esc.frente{margin-top:-100vh;margin-top:-100svh}
.caja{width:100%;max-width:1440px;margin:0 auto;padding:0 var(--m)}
.blanco{background:#fff}.menta{background:var(--me)}.esmeralda{background:var(--es)}.vibrante{background:var(--vi)}.abismo{background:var(--ab)}
.lead{max-width:62ch;margin-top:18px;font-size:1.12em}
.cifra{font-weight:850;font-size:clamp(76px,13vw,210px);line-height:.92;letter-spacing:-.06em;font-variant-numeric:tabular-nums;white-space:nowrap}

/* 1 */
#hero h1{padding:clamp(120px,15.8vh,150px) var(--m) 0;font-weight:850;font-size:min(8.7vw,17.6vh);line-height:.93;letter-spacing:-.052em;color:#fff}
#hero h1 span{display:block;overflow:clip;overflow-clip-margin:.2em}
.hero-pie{position:absolute;left:var(--m);bottom:clamp(28px,6vh,64px);width:min(27vw,420px)}
.hero-preg{font-size:clamp(24px,2.35vw,38px);font-weight:750;line-height:1.08;letter-spacing:-.025em;color:var(--vi);text-wrap:balance}
.hero-pie p+p{margin:14px 0 22px;color:#d5e8dc}
.lector{position:absolute;right:var(--m);bottom:clamp(10px,1.8vh,24px);display:grid;grid-template-columns:44px auto 44px;align-items:center;column-gap:6px;background:rgba(4,33,15,.92);border-radius:14px;padding:6px;box-shadow:0 0 0 1px rgba(157,198,175,.28);text-align:center}
.lector button{height:44px;border:0;border-radius:9px;background:#0A5C36;color:#fff;font:700 24px/1 "Public Sans";cursor:pointer}.lector button:hover{background:#0e7a4a}
.lector p{min-width:350px;font-size:16px;font-variant-numeric:tabular-nums}.lector p b{color:var(--vi)}
.lector small{grid-column:1/-1;font-size:13px;line-height:1.2;padding:3px 0 1px}
#hero .frente{touch-action:pan-y;cursor:grab}#hero .frente:active{cursor:grabbing}#hero .frente p{cursor:auto}
.respaldo{position:absolute;right:var(--m);bottom:130px;width:min(56vw,760px);background:#fff;border-radius:18px;padding:22px;color:#222}

/* 2 */
.pasos{position:absolute;inset:0;padding:0 var(--m)}
.paso{position:absolute;left:var(--m);top:50%;width:min(30vw,560px);transform:translateY(calc(-50% + var(--y,0px)));opacity:var(--o,0);visibility:var(--v,hidden)}
.paso h2{font-size:clamp(28px,3.05vw,54px)}.paso p{margin-top:18px;font-size:1.16em;color:#dcefe3}

.giga b{position:absolute;left:calc(var(--m) - 1vw);bottom:-1vh;font-size:min(20.6vw,37vh);line-height:.95;font-weight:850;letter-spacing:-.07em;color:#24a062;opacity:var(--o,0);transform:translateX(var(--y,0px));white-space:nowrap}
.guia1{position:absolute;inset:0;width:100%;height:100%}.guia1 path{fill:none;stroke:var(--vi);stroke-width:2.5}.guia1 circle{fill:var(--vi)}.tag1{position:absolute;left:0;top:0;background:var(--ab);border-radius:12px;padding:10px 16px;font-size:15px;white-space:nowrap}.tag1 b{display:block;font-size:26px;line-height:1.1;letter-spacing:-.03em;color:var(--vi)}
/* 4 */
.dentro-t{position:absolute;left:var(--m);right:var(--m);top:clamp(88px,12vh,120px);text-align:center;font-size:clamp(28px,3.3vw,52px)}
.guias{position:absolute;inset:0;width:100%;height:100%}.guias line{stroke:var(--vi);stroke-width:1.5}.guias circle{fill:var(--vi)}
.capas li{position:absolute;left:0;top:0;width:212px;opacity:0;will-change:transform}
.capas b{display:block;font-size:20px;letter-spacing:-.015em}.capas span{display:block;font-size:15px;line-height:1.35;color:#c4dccd}

/* 5 luz */
.lz{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,9fr);gap:4vw;align-items:center;padding:86px var(--m) 30px;background:radial-gradient(circle 46vw at var(--gx,60%) var(--gy,50%),#0c5131 0,#04210F 72%)}
.lz-t{position:relative;z-index:2}.lz-t h2{font-size:clamp(34px,4.3vw,78px);line-height:.96;letter-spacing:-.05em}.lz-t p{margin-top:24px;font-size:1.16em;color:#dcefe3;max-width:30ch}
.papel{position:relative;aspect-ratio:1000/640;max-height:76vh;width:100%;border-radius:20px;overflow:hidden;cursor:none;touch-action:pan-y;box-shadow:0 40px 90px -30px #000}
.pa{position:absolute;inset:0}.pa svg{width:100%;height:100%;display:block;font-family:"Public Sans",sans-serif}#pA{filter:brightness(.84)}
.pb{clip-path:circle(var(--r,140px) at var(--x,50%) var(--y,50%))}
.aro{position:absolute;left:0;top:0;width:calc(var(--r,140px)*2);height:calc(var(--r,140px)*2);border-radius:50%;transform:translate(calc(var(--x,0px) - 50%),calc(var(--y,0px) - 50%));box-shadow:0 0 0 3px var(--vi),0 0 70px 18px rgba(74,222,128,.55);pointer-events:none}
svg.ibcs{width:100%;height:auto;display:block;overflow:visible;font-family:"Public Sans",sans-serif}

/* 6 */
.hondo{position:absolute;inset:0;background:linear-gradient(rgba(6,54,30,0),#06361e 34vh);transform:translateY(calc((1 - var(--p,0))*88%))}
#pMet{position:absolute;right:calc(var(--m) + 70px);top:15vh;width:min(48vw,760px);height:74vh}
.deep{position:absolute;left:var(--m);top:clamp(120px,15.4vh,146px);font-size:min(10.4vw,18.5vh);line-height:.9;letter-spacing:-.03em;display:flex;gap:.12em}.deep b{font-weight:850;color:#2f8059;transition:color .35s}.deep b.on{color:var(--vi)}
.mets{position:absolute;left:var(--m);top:45vh;width:min(38vw,560px)}.me{position:absolute;inset:0 0 auto;opacity:var(--o,0);visibility:var(--v,hidden);transform:translateY(var(--y,0px))}
.me h2,.me h3{font-size:clamp(36px,5vw,84px);line-height:.96;letter-spacing:-.05em}.me p{margin-top:16px;font-size:1.14em}.me .q{font-weight:700;font-size:1.32em;line-height:1.25}
.regla{position:absolute;right:var(--m);top:16vh;bottom:9vh;width:52px;display:flex;flex-direction:column;align-items:flex-end;font-size:14px;color:#d5e8dc;gap:8px}.regla i{flex:1;width:4px;border-radius:2px;background:linear-gradient(var(--vi) calc(var(--p,0)*100%),rgba(157,198,175,.35) 0)}

/* 12 */
.faq-g{display:grid;grid-template-columns:4fr 7fr;gap:clamp(24px,6vw,110px)}.faq-g h2{font-size:clamp(30px,3.4vw,54px)}
details{border-top:2px solid var(--ab)}details:last-child{border-bottom:2px solid var(--ab)}
summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px;font-weight:700;font-size:clamp(18px,1.45vw,23px);line-height:1.25;padding:22px 0}summary::-webkit-details-marker{display:none}
summary::after{content:"+";font-size:1.5em;line-height:.8;font-weight:400;flex:none}details[open] summary::after{content:"–"}
details p{padding:0 50px 26px 0;max-width:64ch}

/* 13 */
.fin{position:absolute;left:0;right:0;top:clamp(92px,14vh,140px);padding:0 var(--m);text-align:center}
.fin h2{font-size:clamp(33px,4.6vw,78px);margin:0 auto 30px}
svg.ibcs{width:100%;height:auto;display:block;overflow:visible;font-family:"Public Sans",sans-serif}
section.plana:not(.pin){min-height:100vh;min-height:100svh;display:grid;align-items:center}
.esc,.caja{opacity:var(--vis,1)}
.cla .guias line{stroke:var(--es)}.cla .guias circle{fill:var(--es)}.cla .capas span{color:#30463a}.cla .capas b{color:var(--ab)}
.dentro-t{font-size:clamp(26px,3vw,48px)}
/* servicios */
.pila{margin-top:46px}#servicios{padding-bottom:20vh}
.ficha{position:sticky;top:calc(88px + var(--i)*12px);min-height:min(76vh,680px);margin-bottom:24vh;border-radius:28px;padding:clamp(24px,3.2vw,56px);display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4vw,70px);transform:scale(calc(1 - var(--q,0)*.06));transform-origin:50% 0;overflow:hidden;box-shadow:0 -14px 40px -16px rgba(4,33,15,.35)}
.suelta .ficha{position:relative;top:0;margin-bottom:28px;transform:none}.ficha:last-child{margin-bottom:0}.suelta .ficha:last-child{margin-bottom:0}.ficha::after{content:"";position:absolute;inset:0;background:var(--ab);opacity:calc(var(--q,0)*.45);pointer-events:none}
.f-a{display:flex;flex-direction:column;min-width:0}.hook{align-self:flex-start;font-weight:650;font-size:16px;padding:8px 16px;border-radius:9px;background:rgba(74,222,128,.17);color:var(--vi)}
.ficha h3{font-size:clamp(28px,3.4vw,56px);line-height:1;letter-spacing:-.045em;margin-top:16px;text-wrap:balance}
.figs{flex:1;width:100%;min-height:230px;height:0;margin-top:10px}
.f-b{align-self:center;transform:translateY(calc((1 - var(--e,1))*60px));opacity:var(--e,1)}.f-p{font-size:1.14em;line-height:1.5}
.tq{margin-top:22px;font-weight:750}.tl li{position:relative;padding:12px 0 12px 34px;border-top:1px solid color-mix(in srgb,currentColor 28%,transparent);margin-top:10px}.tl li+li{margin-top:0}.tl li::before{content:"";position:absolute;left:4px;top:20px;width:11px;height:11px;background:currentColor;transform:rotate(45deg)}
.nota{font-size:14px;opacity:.8;margin:20px 0}.f-b .btn{margin-top:2px}
.k1{background:var(--ab);color:#fff}.k2{background:var(--vi)}.k2 .hook{background:var(--ab)}.k2 .btn{background:var(--ab);color:#fff}.k3{background:var(--es);color:#fff}.k3 .hook{background:rgba(4,33,15,.5)}.k4{background:#CFE6D8}.k4 .hook{background:var(--es);color:#fff}.k4 .btn{background:var(--es);color:#fff}
/* apps */
.app .esc{display:grid;align-items:center;padding:82px 0 16px}.app-g{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:3vw;align-items:center;padding-top:20px}
.app.inv .app-t{order:2}.app.inv .app-g{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}
.logoapp{display:inline-flex;background:var(--ab);padding:14px 22px;border-radius:18px;margin-bottom:22px;box-shadow:0 14px 30px -14px rgba(4,33,15,.7)}.logoapp img{height:54px;width:auto;display:block}.app.inv .logoapp{background:#0b3a20}
.app-t h2{font-size:clamp(32px,min(3.7vw,6.6vh),64px);line-height:.98;letter-spacing:-.05em}.app-p{margin:16px 0 22px;font-size:1.14em;max-width:42ch}
.caps{display:grid;margin-bottom:20px}.caps button{position:relative;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:13px 0 15px;cursor:pointer;opacity:.62;border-top:2px solid color-mix(in srgb,currentColor 25%,transparent)}.caps button::before{content:"";position:absolute;left:0;top:-2px;height:4px;width:calc(var(--a,0)*100%);background:currentColor}.caps button[aria-selected=true]{opacity:1}.caps b{display:block;font-size:1.16em;letter-spacing:-.015em}.caps span{font-size:.94em}
.app-t small{display:block;margin-top:14px}
.esce{position:relative;height:min(calc(100svh - 104px),860px);perspective:1600px;display:grid;place-items:center}
.halo{position:absolute;width:min(62vh,600px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#b6f25a 0,rgba(182,242,90,0) 68%);opacity:.85}.inv .halo{background:radial-gradient(circle,#0f7a45 0,rgba(15,122,69,0) 70%);opacity:1}
.fono{--w:min(calc((100svh - 128px)/2.067),390px);position:relative;width:var(--w);aspect-ratio:9/18.6;border-radius:calc(var(--w)*.13);background:#0b0f0d;padding:calc(var(--w)*.028);transform:rotateY(calc(var(--ry,-12)*1deg)) rotateX(calc(var(--rx,4)*1deg));transform-style:preserve-3d;box-shadow:0 50px 80px -24px rgba(4,33,15,.65),inset 0 0 0 1.5px #3c4a42}
.pant{position:relative;width:100%;height:100%;border-radius:calc(var(--w)*.105);overflow:hidden;background:#F3F8F4;display:flex;flex-direction:column;font-size:calc(var(--w)*.0405);line-height:1.35;color:#16241b}
.barra{background:var(--ab);color:#fff;padding:.9em 1.8em .4em;font-weight:700;flex:none;position:relative;z-index:3}
.scr{flex:1;min-height:0;position:relative;overflow:hidden}
.pz{position:absolute;inset:0;display:flex;flex-direction:column;background:#F3F8F4;opacity:0;visibility:hidden;transform:translateX(16%);transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s,visibility 0s .4s}.pz.on{opacity:1;visibility:visible;transform:none;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s}
.cab2{position:relative;z-index:3;background:var(--ab);border-bottom:2px solid var(--vi);display:flex;justify-content:center;height:4.6em;align-items:center}.cab2 img{height:3.7em}.cab2~.pz{top:4.6em}
.titulo2{font-weight:750;font-size:1.08em;padding:.7em 1em;background:#fff;border-bottom:1px solid #e1ebe5}.cuerpo{flex:1;min-height:0;overflow:hidden;padding:.9em .9em 0;position:relative}
.tj{background:#fff;border-radius:.9em;padding:.95em;margin-bottom:.75em;box-shadow:0 1px 3px rgba(4,33,15,.13)}.tj h4{margin:0 0 .4em;font-size:1.08em}.tj .n{font-size:1.85em;font-weight:800;letter-spacing:-.03em;line-height:1.2}.tj em{font-style:normal;font-size:.86em;color:#52665a;display:block}
.h4m{margin:.9em 0 .6em;font-size:.92em;letter-spacing:.04em}.h4g{margin:0 0 .6em;font-size:1.35em}
.rej{display:grid;grid-template-columns:1fr 1fr;gap:.7em}.rej>div{animation:none}.pz.on .rej>div{animation:sube .6s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--d)*.12s + .15s)}@keyframes sube{from{opacity:0;transform:translateY(40%) rotate(-5deg)}}
.rej p{font-size:.72em;font-weight:650;background:#dff3e6;color:#0A5C36;border-radius:.6em;padding:.35em .6em;margin-top:.35em}.rej p.no{background:#fbe3e6;color:#a3182c}
.tb{position:relative;border-radius:.75em;color:#fff;aspect-ratio:1.6;padding:.8em;font-size:.78em;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;text-align:left}.tb b{font-size:.92em;letter-spacing:.03em}.tb span{font-size:.82em;line-height:1.3}.tb strong{font-size:1.65em;letter-spacing:-.02em}.tb em{font-style:normal;font-variant-numeric:tabular-nums}.tb i{position:absolute;right:.8em;bottom:.8em;width:2.1em;height:1.5em;border-radius:.3em;background:linear-gradient(90deg,#f3e3a1 48%,#caa84a 0 52%,#f3e3a1 0)}.tb[style*="d9f21c"]{color:#04210F}
.pauf{position:absolute;right:1.1em;bottom:9.4em;width:3.4em;height:3.4em;border-radius:50%;box-shadow:0 0 0 .2em #4ADE80,0 0 1.2em #4ADE80;z-index:2}.fab{position:absolute;right:.9em;bottom:5.4em;width:3.1em;height:3.1em;border-radius:50%;background:var(--es);color:#fff;display:grid;place-items:center;font-size:1.1em;font-weight:600;z-index:2}
.tabs2{flex:none;position:relative;z-index:2;background:var(--ab);color:#b9d1c3;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;text-align:center;font-size:.78em;padding:.8em .2em 1.5em}.tabs2 span{display:grid;justify-items:center;gap:.25em}.tabs2 .on{color:var(--vi);font-weight:700}
.chipc{display:flex;align-items:center;gap:.6em;margin:.7em .9em 0;background:#fff;border-radius:.8em;padding:.5em .7em;box-shadow:0 1px 3px rgba(4,33,15,.13);font-size:.92em}.chipc i{width:2.6em;height:1.6em;border-radius:.3em}
.filt{display:flex;gap:.4em;font-size:.82em}.filt>*{padding:.35em .8em;border-radius:.6em;background:#eef4f0}.filt b{background:var(--es);color:#fff}
.lista{will-change:transform}.mvv{display:grid;grid-template-columns:2.3em 1fr auto;gap:.6em;align-items:center;border-radius:.7em;padding:.55em .7em;margin-bottom:.45em;border-left:.25em solid;text-align:left;background:#fdeaec;border-color:#d6364d}.mvv.i{background:#e0f6e7;border-color:#18a058}.mvv.t{background:#e2f3fc;border-color:#3aa7dd}.mvv .dia{font-weight:800;text-align:center;line-height:1;background:rgba(255,255,255,.75);border-radius:.4em;padding:.35em 0}.mvv small{display:block;font-size:.72em;font-weight:500;color:#52665a}.mvv .de{min-width:0}.mvv b{font-size:.95em;display:block}.mvv u{text-decoration:none;font-size:.72em;font-weight:650;color:#a3182c}.mvv.i u{color:#0b6b39}.mvv.t u{color:#14699a}.mvv strong{color:#b4172f;font-size:.95em;font-variant-numeric:tabular-nums;white-space:nowrap}.mvv.i strong{color:#0b6b39}.mvv.t strong{color:#14699a}
.osp{background:radial-gradient(circle at 50% 42%,#0e3a22,#0a120d 70%);color:#fff;align-items:center}.ter{align-self:flex-end;border:1px solid #2f8059;border-radius:2em;padding:.5em 1.2em;margin:1em;font-weight:650}.pn{color:#4ADE80;font-weight:700;letter-spacing:.12em;font-size:.9em}.ps{font-size:1.28em;line-height:1.35;text-align:center;padding:.6em 1.2em 0;min-height:4em}
.pa2{position:relative;width:11.5em;height:11.5em;margin-top:.4em;flex:none}.pa2 img{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 .3em #4ADE80,0 0 3em rgba(74,222,128,.7)}.pa2 i{position:absolute;inset:-1.2em;border-radius:50%;border:.18em solid transparent;border-top-color:#4ADE80;border-right-color:rgba(74,222,128,.4);animation:gira 3.4s linear infinite}.pa2 i+i{inset:-2.1em;animation-duration:6s;animation-direction:reverse;opacity:.55}@keyframes gira{to{transform:rotate(360deg)}}
.preg{width:100%;padding:1.9em 1em 0;display:grid;gap:.6em;z-index:2}.preg p{border-radius:1em;padding:.6em .9em;font-size:.95em;opacity:0;transform:translateY(.8em);transition:.4s;max-width:86%;text-align:left}.preg .v{opacity:1;transform:none}.yo{justify-self:end;background:#0A5C36}.ella{background:#fff;color:#16241b}
.mic{position:absolute;bottom:3.2em;width:4.4em;height:4.4em;border:1px solid #2f8059;border-radius:50%;display:grid;place-items:center;background:rgba(10,92,54,.4);z-index:2}.olas{position:absolute;left:0;right:0;bottom:0;width:100%;height:8em}.olas path{fill:rgba(74,222,128,.13);stroke:rgba(74,222,128,.4)}
.oscu{background:var(--ab);color:#fff}.oscu em{color:#b9d1c3}.tres{display:grid;grid-template-columns:repeat(3,1fr);text-align:center}.tres span+span{border-left:1px solid #dfe8e3}.tres b{font-size:1.14em}
.alerta{border:2px solid #C4273B;background:#fff6f7;text-align:center}.alerta .n{color:#C4273B}
.don{display:grid;grid-template-columns:7em 1fr;gap:1em;align-items:center;margin-top:.5em}.don svg{width:100%}.don circle{fill:none;stroke-width:15}.don .arc{stroke-dasharray:0 var(--l);transform:rotate(-90deg);transform-origin:50% 50%;transition:stroke-dasharray 1.5s .4s cubic-bezier(.2,.8,.2,1)}.on .don .arc{stroke-dasharray:var(--v) var(--l)}.don p{display:grid;grid-template-columns:1em 1fr auto;gap:.4em;align-items:center;padding:.4em 0;border-bottom:1px solid #e2eae5}.don i{width:.8em;height:.8em}
.ley2{display:grid;grid-template-columns:1fr 1fr;gap:.4em;margin:.6em 0}.ley2 b{color:#fff;text-align:center;border-radius:.3em;padding:.25em;font-size:.86em}.colu{width:100%}.colu g{transform-origin:0 164px;transform:scaleY(0);transition:transform .6s cubic-bezier(.2,.8,.2,1) calc(.2s + var(--d)*.06s)}.on .colu g{transform:none}
.fila{display:grid;grid-template-columns:1.3fr .9fr 1.1fr;gap:.5em;align-items:center;padding:.55em 0;border-bottom:1px solid #e2eae5;text-align:right;font-variant-numeric:tabular-nums}.fila>:first-child{text-align:left}.fila:last-of-type{border:0}.campo{border:1.5px solid var(--es);background:#effaf3;border-radius:.5em;padding:.4em;font-weight:700}
.b2{background:var(--es);color:#fff;border-radius:.7em;text-align:center;font-weight:750;padding:.85em;margin-top:.7em;transition:.2s}.b2.pul{transform:scale(.95);background:#04210F}.b3{background:#5bf58d;color:var(--ab);border-radius:2em;text-align:center;font-weight:750;padding:.85em}.exito{background:#dff7e8;border:2px solid var(--es);text-align:center;opacity:.0;transform:translateY(1em);transition:.5s}.exito.v{opacity:1;transform:none}
.pops{position:absolute;inset:0;pointer-events:none}.pop{position:absolute;font-size:clamp(14px,1.24vw,21px);opacity:0;transform:translate3d(var(--dx,0),30px,-200px) scale(.6);transition:transform .7s cubic-bezier(.2,.9,.2,1),opacity .4s;will-change:transform}.pop.v{opacity:1;transform:translate3d(calc(var(--px,0px)*var(--z,1)),calc(var(--py,0px)*var(--z,1)),0) rotate(var(--g,0deg))}
.pop .tb{width:17em;font-size:1em;box-shadow:0 26px 44px -16px rgba(4,33,15,.65)}.pop .mvv{width:22em;margin:0;box-shadow:0 22px 40px -16px rgba(4,33,15,.55)}
.glo{background:#fff;color:#04210F;border-radius:16px;padding:14px 20px;box-shadow:0 24px 44px -16px rgba(4,33,15,.6);font-weight:600}.glo{width:max-content}.glo b{display:block;white-space:nowrap;font-size:2em;letter-spacing:-.04em;line-height:1.05;font-weight:850}.glo.n{background:#04210F;color:#fff}.glo.n b{color:#4ADE80}.glo.r{background:#C4273B;color:#fff}.glo.vd{background:#4ADE80}.onda{display:flex;gap:4px;align-items:center;height:44px}.onda i{width:5px;border-radius:3px;background:#4ADE80;height:100%;animation:onda 1s ease-in-out infinite alternate;animation-delay:calc(var(--n)*-.13s)}@keyframes onda{from{height:14%}}
footer{position:relative;z-index:4;padding:64px 0 30px;border-top:4px solid var(--vi)}.pie-g{display:grid;grid-template-columns:1.3fr 1fr 1.1fr 1.2fr;gap:36px clamp(24px,5vw,90px)}.pie-l img{width:200px;height:auto;display:block}.pie-g h3{font-size:16px;margin-bottom:10px;color:var(--vi);font-weight:700}.pie-g nav{display:flex;flex-direction:column;align-items:flex-start}.pie-g nav a{display:flex;align-items:center;gap:10px;min-height:40px;text-decoration:none;color:#dcefe3}.pie-g nav a:hover{color:var(--vi);text-decoration:underline}.pie-a img{height:42px;width:auto}.pie-a{min-height:54px!important}.ic{width:24px;height:24px;fill:currentColor;flex:none}
.pie-f{margin-top:44px;padding-top:20px;border-top:1px solid rgba(157,198,175,.3);font-size:14px;color:#b9d1c3;display:grid;gap:8px}.pie-f a{padding:6px 0;display:inline-block}
/* rafael */
.raf{display:grid;grid-template-columns:5fr 7fr;column-gap:clamp(28px,5vw,90px);align-items:center;padding-top:20px}.foto{position:relative;grid-row:1/2}.foto img{width:100%;height:min(62vh,600px);object-fit:cover;object-position:50% 12%;display:block;border-radius:26px;clip-path:inset(calc((1 - var(--e,1))*46%) 0 0 0 round 26px)}.foto::before{content:"";position:absolute;left:-18px;bottom:-18px;width:62%;height:62%;border-radius:26px;background:var(--vi);z-index:-1}.foto{z-index:0}
.raf h2{font-size:clamp(32px,4.6vw,76px)}.raf-t p{margin-top:20px;font-size:1.12em;max-width:58ch}.raf-t .prop{font-weight:750;font-size:1.35em;color:var(--vi);letter-spacing:-.015em}#mani span{opacity:.2;transition:opacity .35s}#mani span.on{opacity:1}
.cifras{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;margin:54px 0 14px;gap:18px;border-top:1px solid rgba(157,198,175,.4);padding-top:24px}.cifras div{display:flex;flex-direction:column}.cifras dd{font-size:clamp(32px,4.4vw,74px);font-weight:850;letter-spacing:-.05em;line-height:1;color:var(--vi);font-variant-numeric:tabular-nums}.cifras dt{margin-top:8px}.raf small{grid-column:1/-1}

@media (max-width:1140px){.mov.ham{display:grid}.nav nav{position:absolute;left:0;right:0;top:calc(100% + 8px);flex-direction:column;gap:0;padding:12px 20px 16px;border-radius:16px;background:var(--ab);box-shadow:0 0 0 1px rgba(157,198,175,.25),0 30px 60px -16px #000;opacity:0;visibility:hidden;transform:translateY(-8px);transition:.22s}.nav.ab nav{opacity:1;visibility:visible;transform:none}.nav nav>a,.desp>button{font-size:18px;padding:14px 0;width:100%;text-align:left}.nav nav>a::after,.desp>button::after{display:none}.nav nav .on{color:var(--vi)}.mapps{position:static;width:auto;box-shadow:none;transform:none;display:none;padding:0 0 8px}.desp>button[aria-expanded=true]+.mapps{display:grid}}
@media (max-width:820px){
  .pin{height:calc(var(--lm)*100vh);height:calc(var(--lm)*100svh)}
  .nav{gap:4px;padding-left:12px;top:8px}.marca span{display:none}.marca img{width:44px;height:auto}.btn.chico{padding:10px 12px;font-size:13.5px}.seg{top:74px;font-size:14.5px}.seg.fl{margin-bottom:8px}.hilo{display:none}
  #hero h1{font-size:min(14.2vw,7.4vh);padding-top:100px;line-height:.95}
  .hero-pie{left:var(--m);right:var(--m);width:auto;bottom:116px}.hero-preg{font-size:22px}.hero-pie p+p{font-size:16px;line-height:1.4;margin:6px 0 12px}.hero-pie .btn{width:100%;min-height:50px}
  .lector{left:var(--m);right:var(--m);bottom:14px;grid-template-columns:44px 1fr 44px}.lector p{min-width:0;font-size:14px;line-height:1.3}.lector p b{display:block}.lector small{font-size:12.5px;padding:3px 0 0}
  .paso{width:auto;right:var(--m);top:auto;bottom:5vh;transform:translateY(var(--y,0px));min-height:32vh}.paso h2{font-size:clamp(26px,7.4vw,38px)}.paso p{margin-top:12px;font-size:1.05em}.giga b{bottom:auto;top:12vh;font-size:20vw}.guia1,.tag1{display:none}
  .guias{display:none}.capas li{left:var(--m);right:var(--m);width:auto;top:auto;bottom:9vh;min-height:88px;transform:none!important;opacity:var(--o,0)}.capas b{font-size:30px}.cla .capas b{color:var(--es)}.capas span{font-size:18px}.dentro-t{top:102px;font-size:25px}
  .lz{grid-template-columns:1fr;align-content:center;gap:20px;padding-top:70px}.lz-t h2{font-size:min(11vw,6vh);width:auto}.lz-t p{margin-top:10px;font-size:16px;max-width:none}.lz-t small{margin-top:8px}.papel{margin:0 calc(var(--m)*-.5);width:calc(100% + var(--m));aspect-ratio:620/640;max-height:54vh}
  .deep{font-size:20vw;top:100px}#pMet{left:var(--m);right:auto;width:calc(100% - 2*var(--m));top:calc(100px + 20vw);height:34vh}.mets{width:auto;right:var(--m);top:calc(106px + 20vw + 34vh)}.me h2,.me h3{font-size:11.5vw}.me p{margin-top:8px;font-size:16px;line-height:1.4}.me .q{font-size:18px}.regla{display:none}
  .ficha{grid-template-columns:1fr;gap:14px;padding:22px 20px;min-height:0;top:calc(70px + var(--i)*8px);margin-bottom:26vh}.figs{height:24vh;min-height:0;flex:none}.f-p{font-size:16px;line-height:1.42}.tq{margin-top:12px}.tl li{font-size:15px;padding:8px 0 8px 28px;margin-top:6px}.tl li::before{top:14px}.nota{margin:12px 0}.f-b .btn{width:100%}
  .app-g,.app.inv .app-g{grid-template-columns:1fr;gap:6px;padding-top:0}.app .esc{padding:78px 0 10px}.app-g,.app.inv .app-g{height:100%;grid-template-rows:auto auto auto auto minmax(0,1fr) auto auto;gap:0}.app .seg{order:0}.app.inv .app-t{order:0}.logoapp{padding:9px 15px;border-radius:13px;margin-bottom:12px}.logoapp img{height:36px}.app-t h2{font-size:8.6vw}.app-p{font-size:16px;margin:8px 0 10px}
  .caps{grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}.caps button{padding:9px 0;min-height:44px}.caps b{font-size:14px;line-height:1.2}.caps span{display:none}.app-t small{font-size:12px;margin-top:8px}.app .btn{width:100%;min-height:46px}
  .app-t{display:contents}.logoapp{justify-self:start;order:1}.app-t h2{order:2;margin-bottom:8px}.app-p{display:none}.caps{order:3}.esce,.app.inv .esce{order:4;height:100%;min-height:0}.app-g>.app-t>.btn{order:5}.app-t small{order:6}.pop .mvv{display:none}
  .fono{--w:min(56vw,calc((100svh - var(--ot,330px))/2.067))}#hiporiver{--ot:424px}.halo{width:80vw}.pop{font-size:10px}.pop .tb{width:14em}.pop .mvv{width:19em}.glo{padding:9px 13px;border-radius:12px;font-size:12px}
  .raf{grid-template-columns:1fr;row-gap:22px;padding-top:0}.foto img{height:42vh}.foto::before{left:-10px;bottom:-10px}.raf h2{font-size:9vw}.raf-t p{margin-top:12px;font-size:16px}.cifras{grid-template-columns:1fr 1fr;margin:12px 0 8px}.raf small{font-size:13px}
  .faq-g{grid-template-columns:1fr}details p{padding-right:0}
  footer{padding:44px 0 26px}.pie-g{grid-template-columns:1fr 1fr;gap:30px 20px}.pie-l{grid-column:1/-1}.pie-l img{width:150px}.pie-g nav:last-child{grid-column:1/-1}.fin{top:15vh}.fin h2{font-size:min(7.5vw,40px)}.fin .btn{width:100%}
}
@media (max-width:820px) and (max-height:740px){.hero-pie p+p{display:none}.hero-preg{margin-bottom:10px;font-size:20px}}
/* Movimiento reducido */
.quieto .pin{height:auto}.quieto .esc{position:relative;height:auto;min-height:100vh}
.quieto #hero{height:100svh}.quieto #hero .esc{height:100svh;min-height:0}
.quieto .giga,.quieto .guia1,.quieto .tag1{display:none}.quieto #demo .atras{display:none!important}.quieto #demo .frente{margin-top:0;display:grid;align-items:center;padding:100px 0 60px}.quieto .pasos{position:static}.quieto .paso{position:static;transform:none;opacity:1;visibility:visible;min-height:0;margin:0 0 24px;width:min(31vw,460px)}.quieto .paso h2{font-size:25px}.quieto .paso p{margin-top:6px;font-size:16px}
.quieto .guias{display:none}.quieto .capas{position:absolute;left:var(--m);right:var(--m);bottom:40px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px 22px}.quieto .capas li{position:static;opacity:1;transform:none!important;width:auto;min-height:0}.quieto .capas b{font-size:19px}.quieto .capas span{font-size:14px}
.quieto .papel{cursor:auto;aspect-ratio:auto;max-height:none;overflow:visible;box-shadow:none;display:grid;gap:18px}.quieto .pa{position:static;clip-path:none}.quieto #pA{filter:none}.quieto .aro{display:none}.quieto .lz{padding-top:120px;padding-bottom:70px}
.quieto #pMet,.quieto .deep,.quieto .regla,.quieto .hondo{display:none}.quieto .met{padding:120px var(--m) 60px}.quieto .mets{position:static;width:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:36px}.quieto .me{position:static;opacity:1;visibility:visible;transform:none}.quieto .me h2,.quieto .me h3{font-size:34px}
.quieto #mani span{opacity:1}.quieto *{transition:none!important;animation:none!important}
@media (max-width:820px){.quieto .paso{width:auto}.quieto .pasos{background:var(--es);padding:26px var(--m);border-radius:26px 26px 0 0}.quieto #demo .frente{padding:56vh 0 0;align-items:end}}
@media (min-width:821px) and (max-height:820px){.app .logoapp{padding:9px 16px;border-radius:14px;margin-bottom:12px}.app .logoapp img{height:40px}.app-t h2{font-size:min(3.4vw,6vh)}.app-p{margin:10px 0 12px;font-size:1em}.caps{margin-bottom:12px}.caps button{padding:8px 0 9px}.app .btn{min-height:46px;padding:10px 22px}.app-t small{margin-top:8px;font-size:13px}.foto img{height:46vh}.raf-t p{margin-top:12px;font-size:1em}.cifras{margin:34px 0 8px;padding-top:16px}.raf h2{font-size:min(4.2vw,7.4vh)}.cifras dd{font-size:min(4vw,7.4vh)}#rafael{padding:84px 0 18px}.ficha{min-height:70vh;padding:26px 40px}.ficha h3{font-size:min(3.2vw,5.8vh)}.figs{min-height:180px}.f-p{font-size:1.02em}.tq{margin-top:12px}.tl li{padding:8px 0 8px 32px;margin-top:6px}.tl li::before{top:14px}.nota{margin:12px 0}.mets{top:40vh}}
.quieto .app .esc{min-height:100vh}.quieto .seg:not(.fl){z-index:5}
.fin{top:clamp(124px,17vh,164px)}
.lee{position:absolute;left:var(--m);top:clamp(122px,16.4vh,148px);width:min(31vw,560px);font-size:clamp(20px,1.9vw,32px);line-height:1.12;letter-spacing:-.025em;opacity:var(--o,0);visibility:var(--v,hidden)}
.capa{top:54%}.capa h3{font-size:clamp(44px,6.3vw,112px);line-height:.92;letter-spacing:-.06em}.paso.capa p{font-size:clamp(18px,1.7vw,28px);line-height:1.3;color:#fff}
.escal{position:absolute;left:var(--m);bottom:clamp(26px,6vh,60px);display:flex;gap:10px;opacity:var(--o,0);visibility:var(--v,hidden)}.escal li{width:48px;height:48px;border-radius:10px;background:#fff;opacity:.28;transition:.35s}.escal li.ya{opacity:.8}.escal li.on{opacity:1;transform:translateY(-8px) scale(1.18);box-shadow:0 0 0 3px var(--vi)}.escal svg{display:block;width:100%;height:100%}
.pop{font-size:clamp(12px,.98vw,17px)}
@media (max-width:820px){.fin{top:120px}.lee{top:100px;width:auto;right:var(--m);font-size:19px}.capa{top:auto}.capa h3{font-size:13.5vw}.paso.capa p{font-size:18px}.paso{bottom:10vh}.escal{bottom:22px;gap:8px}.escal li{width:40px;height:40px}.pop{font-size:10px}}
.quieto .lee{position:static;opacity:1;visibility:visible;width:min(31vw,460px);margin-bottom:26px}.quieto .escal{display:none}.quieto .capa h3{font-size:25px}.quieto .paso.capa p{font-size:16px}.quieto #demo .frente{align-content:center}
@media (max-width:820px){.quieto .lee{display:none}}
@media (max-width:820px){.pop.om{display:none}.glo{font-size:10px;padding:8px 11px}#hiporiver{--ot:436px}.fono{--w:min(56vw,calc((100svh - var(--ot,342px))/2.067))}}
.quieto .lee{margin-left:var(--m)}.quieto #demo .frente{padding-top:150px}
@media (max-width:820px){.pop .tb{width:10.5em}#popH .pop[data-k="0"]{display:none}.quieto #demo .frente{padding-top:56vh}}
/* relato IBCS */
.rel{position:absolute;left:var(--m);top:54%;transform:translateY(-50%);width:min(34vw,600px)}
.rel-p{font-size:clamp(19px,min(1.95vw,3.5vh),34px);line-height:1.3;font-weight:650;letter-spacing:-.018em}.rel-p span{color:rgba(255,255,255,.3);transition:color .35s}.rel-p span.on{color:#fff}.rel-p span.cl.on{color:var(--vi)}
#relBtn{margin-top:24px;opacity:.0;visibility:hidden;transform:translateY(12px);transition:.4s}#relBtn.on{opacity:1;visibility:visible;transform:none}
.claves{position:absolute;left:41vw;right:3.4vw;bottom:clamp(14px,3.2vh,34px);height:52px}.claves li{position:absolute;left:50%;top:0;transform:translate(-50%,var(--y,0px));opacity:var(--o,0);visibility:var(--v,hidden);display:flex;align-items:center;gap:14px;background:var(--ab);border-radius:13px;padding:8px 20px 8px 8px;white-space:nowrap;font-size:17px;height:52px}.claves svg{width:36px;height:36px;border-radius:7px;background:#fff;flex:none}.claves b{color:var(--vi);font-weight:750;margin-right:4px}
@media (max-width:820px){.rel{top:auto;bottom:16px;transform:none;width:auto;right:var(--m)}.rel-p{font-size:clamp(14.5px,min(4.35vw,2.2vh),19px);line-height:1.34}.claves{left:var(--m);right:var(--m);bottom:auto;top:56svh;height:48px}.claves li{font-size:13.5px;padding:6px 14px 6px 6px;gap:10px;height:46px;max-width:100%;white-space:normal;line-height:1.2;width:max-content}.claves svg{width:34px;height:34px}#relBtn{margin-top:12px;width:100%;min-height:46px}}
.quieto .rel{position:static;transform:none;margin-left:var(--m)}.quieto .rel-p span{color:#fff}.quieto #relBtn{opacity:1;visibility:visible;transform:none}.quieto .claves{position:static;height:auto;margin:26px 0 0 var(--m);width:min(34vw,600px)}.quieto .claves li{position:static;opacity:1;visibility:visible;transform:none;height:auto;white-space:normal;background:none;padding:4px 0}
@media (max-width:820px){.quieto .rel,.quieto .claves{width:auto;margin-right:var(--m)}.quieto #demo .frente{background:linear-gradient(transparent 50vh,var(--es) 54vh)}}
canvas.gira{cursor:grab;touch-action:pan-y;pointer-events:auto;user-select:none;-webkit-user-select:none}canvas.gira.asida{cursor:grabbing}
.claves li{background:rgba(4,33,15,.62);box-shadow:inset 0 0 0 1px rgba(74,222,128,.28)}
@media (max-width:820px){.claves{top:57.5svh}}

:host{font-family:'Public Sans',system-ui,sans-serif;color:#16241b}.fono{--w:var(--fw)!important;margin:auto}.scr{line-height:1.35}
.qas{position:relative;width:100%;flex:1}.qas .preg{position:absolute;inset:0 0 auto;transition:opacity .35s,transform .45s}.qas .preg.sale{opacity:0;transform:translateY(-1.2em)}
.chipc{position:relative;z-index:2}
.pops{inset:0;z-index:5}.pop{font-size:clamp(11.5px,.9vw,15px);transition:transform .75s cubic-bezier(.2,.9,.2,1),opacity .4s}.pop:not(.v){transform:translate3d(9em,1.5em,0) scale(.55)}
.pop .tb{width:15.5em}.pop .mvv{width:22em}.glo{padding:12px 17px;border-radius:16px;font-size:1.12em;line-height:1.3}.glo b{font-size:1.75em}
@media (max-width:820px){.pop{font-size:9.5px}.pop .mvv{display:flex;width:17em}.pop .tb{width:12em}.glo{font-size:11px;padding:8px 11px}.glo b{font-size:1.5em}#popH .pop[data-k="0"]{display:block}}
@media (max-width:820px) and (max-height:740px){.pop.v:has(~.pop.v){opacity:0}}
`;

  // src/nuevo.js
  var $ = (s, r = document) => r.querySelector(s);
  var $$ = (s, r = document) => [...r.querySelectorAll(s)];
  var cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  var ram = (v, a, b) => cl((v - a) / (b - a));
  var sm2 = (t) => t * t * (3 - 2 * t);
  var mix = (a, b, t) => a + (b - a) * t;
  var mqR = matchMedia("(prefers-reduced-motion:reduce)");
  var mv2 = () => innerWidth <= 820;
  var q = mqR.matches;
  var sub = (...k) => Object.fromEntries(k.map((x) => [x, F2[x]]));
  var OSC = { col: ["#0A5C36", "#04210F", "#2b7f55", "#063d22"], pulso: "#04210F" };
  var CLA = { col: ["#6CF09A", "#ffffff", "#A9D8BF", "#c8f77a"] };
  var obras = [];
  var crea = (cv, f, n, o) => {
    const p = particulas(cv, f, n, o);
    obras.push(p);
    return p;
  };
  var trazos = $$(".fig-svc").map((cv) => {
    const k = cv.dataset.f, p = crea(cv, sub(k), mv2() ? 2200 : 4200, { ini: k, ...CLA });
    if (!q) p.trazo(0, true);
    return () => {
      const r = cv.getBoundingClientRect(), h = innerHeight;
      if (r.top > h * 1.3 || r.bottom < -h * 0.3) return;
      p.trazo(sm2(ram(h * 0.98 - r.top, r.height * 0.25, r.height * 0.25 + h * 0.5)));
    };
  });
  var metodo = () => {
  };
  {
    const pr = $("#proceso"), ps = $$("#pasos .paso"), bt = $$("#decidir b"), wr = $("#pasos");
    let k = -1;
    const linea = () => wr.style.setProperty("--pp", cl((ps[k].offsetTop + 20) / (wr.offsetHeight - 28)).toFixed(3));
    const ir = (i) => {
      if (i === k) return;
      k = i;
      const p = ps[i], f = +p.dataset.f;
      ps.forEach((e, j) => {
        e.classList.toggle("on", j === i);
        e.classList.toggle("past", j < i);
      });
      $("#pNum").textContent = p.dataset.l;
      $("#pSmall").textContent = ` · etapa ${i + 1} de 6`;
      $("#pTitle").textContent = $("h3", p).textContent;
      $("#pPhase").textContent = p.dataset.ph;
      bt.forEach((b, j) => {
        b.classList.toggle("cur", j === f);
        b.classList.toggle("ok", j < f);
      });
      $("#pBar").style.transform = `scaleX(${(i + 1) / 6})`;
      linea();
      setTimeout(linea, 480);
    };
    const med = () => {
      const r = pr.getBoundingClientRect();
      return [r.top, Math.max(1, r.height - innerHeight)];
    };
    ir(0);
    if (!q) {
      pr.classList.add("fijo");
      metodo = () => {
        const [t, H] = med();
        if (t > innerHeight * 1.5 || t < -H - innerHeight * 1.5) return;
        ir(Math.min(5, Math.floor(cl(-t / H) * 6)));
      };
      ps.forEach((e, i) => e.addEventListener("click", () => {
        const [t, H] = med(), y = scrollY + t + H * (i + 0.4) / 6;
        window.__lenis ? window.__lenis.scrollTo(y) : scrollTo({ top: y, behavior: "smooth" });
      }));
    }
  }
  {
    const cv = $("#figMet"), t = $("#pTitle"), K = ["definir", "descomponer", "preguntar", "evidenciar", "patronar", "decidir"];
    if (cv && t) {
      const p = crea(cv, sub(...K), mv2() ? 2400 : 6500, { ini: "definir", talla: mv2() ? 0.75 : 1 });
      const v = () => {
        const k = t.textContent.trim().toLowerCase();
        if (F2[k]) p.ir(k, q);
      };
      new MutationObserver(v).observe(t, { childList: true, characterData: true, subtree: true });
      v();
    }
  }
  var pop = (k, t, x, y, g, mx, my, h) => mv2() && mx === null ? "" : `<div class="pop" data-k="${k}" data-t="${t}" style="left:${mv2() ? mx : x}%;top:${mv2() ? my : y}%;--g:${g}deg">${h}</div>`;
  var glo = (c2, b, s) => `<div class="glo ${c2}"><b>${b}</b>${s}</div>`;
  function app(id, html, figs, dur, cor, pops, entra, cuadro, op) {
    const s = $(id), h = $(".ap-fono", s), r = h.attachShadow({ mode: "open" });
    r.innerHTML = `<style>${fono_default}</style><div class="fono"><div class="pant"><div class="barra">9:41</div><div class="scr">${html}</div></div></div><div class="pops" id="${id === "#fincash" ? "popF" : "popH"}">${pops}</div>`;
    const pe = [...r.querySelectorAll(".pop")], gr = $(".ap-g", s);
    const pz = [...r.querySelectorAll(".pz")], bt = $$(".ap-pasos button", s), fo = r.querySelector(".fono"), p = crea($(".ap-fig", s), sub(...figs), mv2() ? 2600 : 7e3, { ini: figs[0], ...op });
    let k = -1, ry = 0;
    const lado = id === "#fincash" ? -12 : -12;
    const ir = (i) => {
      if (i === k) return;
      k = i;
      pz.forEach((e, j) => e.classList.toggle("on", j === i));
      bt.forEach((b, j) => b.setAttribute("aria-pressed", j === i));
      p.ir(figs[i], q);
      entra(i, pz[i], r);
    };
    const rec = () => {
      const b = s.getBoundingClientRect();
      return [b.top, Math.max(1, b.height - 48 - innerHeight)];
    };
    bt.forEach((b, i) => b.onclick = () => {
      if (q) {
        ir(i);
        cuadro(i, 99, pz[i], r);
        return;
      }
      const [t, H] = rec(), y = scrollY + t + H * mix(cor[i], cor[i + 1], 0.45);
      window.__lenis ? window.__lenis.scrollTo(y) : scrollTo({ top: y, behavior: "smooth" });
    });
    ir(0);
    if (q) cuadro(0, 99, pz[0], r);
    return (dt) => {
      if (q) return;
      const [t, H] = rec();
      if (t > innerHeight || t < -H - innerHeight) return;
      const u = cl(-t / H), i = u < cor[1] ? 0 : u < cor[2] ? 1 : 2, f = (u - cor[i]) / (cor[i + 1] - cor[i]);
      ir(i);
      gr.style.opacity = (1 - sm2(ram(-t - H, 0, innerHeight * 0.42))).toFixed(3);
      const T = ram(f, 0.03, 0.86) * dur[i], w2 = performance.now() / 1e3;
      pe.forEach((e, j) => {
        e.classList.toggle("v", t < innerHeight * 0.3 && +e.dataset.k === i && T >= +e.dataset.t);
        e.style.setProperty("--py", (Math.cos(w2 * 1.2 + j * 1.7) * 6).toFixed(1) + "px");
      });
      bt.forEach((b, j) => b.style.setProperty("--a", j < i ? 1 : j > i ? 0 : f.toFixed(3)));
      cuadro(i, T, pz[i], r);
      ry += (lado * (1 - 1.7 * cl(-t / H)) - ry) * Math.min(1, dt * 5);
      fo.style.setProperty("--ry", ry.toFixed(2));
      fo.style.setProperty("--rx", "3");
    };
  }
  var c = credito();
  var pau = document.documentElement.dataset.pau;
  var demos = [
    app(
      "#fincash",
      fincash(pau),
      ["barras", "alerta", "voz"],
      [6, 7.5, 12],
      [0, 0.27, 0.56, 1],
      pop(0, 0.4, -50, 14, -7, -74, 56, tarjeta(...TJ[0])) + pop(0, 1.8, -38, 46, 5, -60, 72, tarjeta(...TJ[2])) + pop(0, 3.4, -58, 74, -3, -78, 90, glo("n", "$1.356.815", "en 4 cuentas")) + pop(1, 0.4, -62, 10, -3, -82, 57, fila(MV[3])) + pop(1, 2, -46, 34, 3, null, 0, fila(MV[4])) + pop(1, 3.4, -60, 58, -3, -80, 75, glo("av", '<svg viewBox="0 0 24 24" width=".95em" height=".95em" style="vertical-align:-.1em;margin-right:.18em"><path d="M12 3 22 20.5H2z" fill="#F5B301" stroke="#F5B301" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v5.4M12 17.4v.3" stroke="#04210F" stroke-width="2.2" stroke-linecap="round"/></svg>79 %', "de tu presupuesto ya usado")) + pop(1, 5.2, -34, 79, 3, -72, 92, glo("n", "$356.815", "pasaste a tus ahorros")) + pop(2, 2.6, -56, 16, -4, -80, 60, glo("", "$415.200", "te quedan del presupuesto")) + pop(2, 6, -48, 46, 4, -76, 76, glo("n", "$199.300", "en servicios públicos")) + pop(2, 9.4, -58, 74, -3, -78, 92, glo("", "$120.000", "en gasolina")),
      (k, z) => {
        if (k === 2) $$(".preg p", z).forEach((p) => p.classList.remove("v"));
      },
      (k, t, z) => {
        if (k === 0) {
          const u = 0.25 + 0.75 * (1 - Math.pow(1 - Math.min(1, t / 3), 2));
          $(".n", z).textContent = "$" + Math.round(1356815 * u).toLocaleString("es-CO");
        }
        if (k === 1) {
          const l = $(".lista", z), b = l.parentElement;
          l.style.transform = `translateY(${-sm2(ram(t, 1.2, 6)) * Math.max(0, l.offsetHeight - b.clientHeight + 90)}px)`;
        }
        if (k === 2) {
          const p = $(".ps", z), f = p.dataset.t;
          p.textContent = f.slice(0, Math.floor(ram(t, 0.2, 1.8) * f.length));
          $$(".preg", z).forEach((e, i) => {
            const a = 1.4 + i * 3.4, [y, l] = e.children;
            y.classList.toggle("v", t > a);
            l.classList.toggle("v", t > a + 1.1);
            e.classList.toggle("sale", i < 2 && t > a + 3.1);
          });
          const w2 = q ? 0 : performance.now() / 1e3;
          $$(".olas path", z).forEach((o, i) => {
            let d = "M0 120";
            for (let x = 0; x <= 400; x += 20) d += `L${x} ${70 - i * 12 + Math.sin(x / (46 + i * 14) + w2 * (1.8 + i * 0.5) + i) * (16 + i * 5)}`;
            o.setAttribute("d", d + "L400 120Z");
          });
        }
      },
      OSC
    ),
    app(
      "#hiporiver",
      hiporiver(document.documentElement.dataset.hr),
      ["hogar", "cuota", "ahorro"],
      [6, 6, 7],
      [0, 0.33, 0.66, 1],
      pop(0, 0.8, -52, 20, -4, -84, 62, glo("r", "$1.138.655", "de tu cuota va a intereses")) + pop(0, 2.8, -40, 66, 4, -70, 82, glo("vd", "$254.530", "va a capital")) + pop(1, 0.8, -50, 20, -4, -80, 62, glo("", "Año 1", "casi todo es interés")) + pop(1, 2.8, -40, 66, 4, -70, 82, glo("vd", "Año 15", "casi todo es capital")) + pop(2, 1, -52, 20, -4, -84, 62, glo("", "+$200.000", "de abono al mes")) + pop(2, 4, -42, 66, 4, -72, 82, glo("vd", "47 meses", "menos de crédito")),
      () => {
      },
      (k, t, z, r) => {
        if (k !== 2) return;
        const g = (i) => r.getElementById(i), v = Math.round(ram(t, 0.5, 2) * 20) * 1e4;
        g("abono").textContent = "$" + v.toLocaleString("es-CO");
        const u = sm2(ram(t, 2.4, 4));
        g("mesesN").textContent = Math.round(mix(c.a.m, c.b.m, u));
        g("intN").textContent = "$" + Math.round(mix(c.a.t, c.b.t, u) / 1e6) + "M";
        g("exito").classList.toggle("v", t > 4);
      },
      CLA
    )
  ];
  {
    const b = $("#bApps"), c2 = $("#mApps");
    const ab = (v2) => {
      b.setAttribute("aria-expanded", v2);
      c2.classList.toggle("abierto", v2);
    };
    b.onclick = () => ab(b.getAttribute("aria-expanded") !== "true");
    c2.addEventListener("click", (e) => {
      if (e.target.closest("a")) ab(false);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".apps")) ab(false);
    });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && b.getAttribute("aria-expanded") === "true") {
        ab(false);
        b.focus();
      }
    });
    const v = () => b.classList.toggle("act", !!$("#mApps a[aria-current]"));
    new MutationObserver(v).observe(c2, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  }
  {
    const b = $("#bMenu"), n = $("#nav");
    const ab = (v) => {
      b.setAttribute("aria-expanded", v);
      n.classList.toggle("abierto", v);
    };
    b.onclick = () => ab(b.getAttribute("aria-expanded") !== "true");
    n.addEventListener("click", (e) => {
      if (e.target.closest("a")) ab(false);
    });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        ab(false);
      }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".bar")) ab(false);
    });
  }
  {
    const r = $("#tablero").shadowRoot, b = r.getElementById("bMas"), m = r.getElementById("mas");
    const ab = (v) => {
      m.hidden = !v;
      b.setAttribute("aria-expanded", v);
      b.firstChild.textContent = v ? "Ver menos" : "Ver el informe completo";
    };
    b.onclick = () => {
      const v = m.hidden;
      ab(v);
      if (!v) b.scrollIntoView({ block: "center" });
    };
    $("#por-que").shadowRoot.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#t"]');
      if (a && m.contains(r.getElementById(a.getAttribute("href").slice(1)))) ab(true);
    }, true);
  }
  {
    const f = $("#fab");
    let ult = 0;
    const B = () => [...$$("main .btn,main .ap-pasos button,.ap-fono,#pasos .paso,footer a"), ...$$(".ibh").flatMap((h) => [...h.shadowRoot.querySelectorAll(".btn,.cta,.mas")])];
    let L = null;
    const ver = () => {
      L = L || B();
      const r = { l: innerWidth - 84, t: innerHeight - 84 };
      let c2 = false;
      for (const e of L) {
        const b = e.getBoundingClientRect();
        if (b.width && b.right > r.l && b.bottom > r.t && b.top < innerHeight) {
          c2 = true;
          break;
        }
      }
      f.classList.toggle("aparta", c2);
    };
    addEventListener("scroll", () => {
      const n = performance.now();
      if (n - ult > 120) {
        ult = n;
        ver();
        setTimeout(ver, 160);
      }
    }, { passive: true });
  }
  var ant = 0;
  function bucle(t) {
    requestAnimationFrame(bucle);
    if (document.hidden) return;
    const s = t / 1e3, dt = Math.min(0.05, Math.max(1e-3, s - ant));
    ant = s;
    if (q) return;
    metodo();
    trazos.forEach((f) => f());
    demos.forEach((d) => d(dt));
    obras.forEach((o) => o.tick(s, dt));
  }
  var w = innerWidth;
  var tm;
  addEventListener("resize", () => {
    clearTimeout(tm);
    tm = setTimeout(() => {
      if (Math.abs(innerWidth - w) > 1 || !mv2()) {
        w = innerWidth;
        obras.forEach((o) => o.tam());
      }
    }, 150);
  });
  document.fonts?.ready.then(() => obras.forEach((o) => o.tam()));
  requestAnimationFrame(bucle);
})();
