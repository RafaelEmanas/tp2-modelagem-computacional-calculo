/* Questão 3 — Máximos e mínimos de P(x,y) = 20 − (x−3)² − 2(y−2)² em [0,6]×[0,5],
   busca em grade, fronteira e subida do gradiente projetada. Q é um exemplo extra (sela). */
(function () {
  "use strict";
  const L = window.Lab, C = L.C;
  const root = document.getElementById("q3");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  const X1 = 6, Y1 = 5, NMAX = 500, TOL = 1e-9;

  const FN = {
    P: { tex: "P(x,y)=20-(x-3)^2-2(y-2)^2,\\qquad H=\\begin{pmatrix}-2&0\\\\0&-4\\end{pmatrix}", name: "P",
         f: (x, y) => 20 - (x - 3) ** 2 - 2 * (y - 2) ** 2, g: (x, y) => [-2 * (x - 3), -4 * (y - 2)],
         crit: "máximo local", det: 8, fxx: -2, zr: [-8, 21], maxA: { v: 20, at: "(3, 2)", where: "interior" }, minA: { v: -7, at: "(0, 5) e (6, 5)", where: "fronteira" } },
    Q: { tex: "Q(x,y)=20-(x-3)^2+2(y-2)^2\\;\\text{(extra)},\\qquad H=\\begin{pmatrix}-2&0\\\\0&4\\end{pmatrix}", name: "Q",
         f: (x, y) => 20 - (x - 3) ** 2 + 2 * (y - 2) ** 2, g: (x, y) => [-2 * (x - 3), 4 * (y - 2)],
         crit: "ponto de sela", det: -8, fxx: -2, zr: [10, 39], maxA: { v: 38, at: "(3, 5)", where: "fronteira" }, minA: { v: 11, at: "(0, 2) e (6, 2)", where: "fronteira" } },
  };
  const state = { fn: "P", view: "surface", a: 0.5, b: 4.5, alpha: 0.1, eps: 6 };
  const F = () => FN[state.fn];
  const inDom = (x, y) => x >= -1e-12 && x <= X1 + 1e-12 && y >= -1e-12 && y <= Y1 + 1e-12;
  const onBorder = (x, y) => Math.abs(x) < 1e-9 || Math.abs(x - X1) < 1e-9 || Math.abs(y) < 1e-9 || Math.abs(y - Y1) < 1e-9;

  // Gradiente projetado: num lado ativo, a componente que aponta para fora não conta.
  function projGrad(x, y) {
    let [gx, gy] = F().g(x, y);
    if ((x <= 0 && gx < 0) || (x >= X1 && gx > 0)) gx = 0;
    if ((y <= 0 && gy < 0) || (y >= Y1 && gy > 0)) gy = 0;
    return [gx, gy];
  }
  function ascent() {
    const eps = Math.pow(10, -state.eps), pts = [[state.a, state.b]], norms = [];
    for (let k = 0; k <= NMAX; k++) {
      const [x, y] = pts[pts.length - 1], g = projGrad(x, y), n = Math.hypot(g[0], g[1]);
      norms.push(n);
      if (n < eps) return { pts, norms, ok: true, k };
      if (k === NMAX) break;
      pts.push([L.clamp(x + state.alpha * g[0], 0, X1), L.clamp(y + state.alpha * g[1], 0, Y1)]);
    }
    return { pts, norms, ok: false, k: NMAX };
  }

  const cache = {};
  function data(id) {
    if (cache[id]) return cache[id];
    const fn = FN[id].f, m = L.grid(fn, [0, X1], [0, Y1], 61, 51);
    let best = [-Infinity], worst = [Infinity];
    for (let i = 0; i <= 600; i++) for (let j = 0; j <= 500; j++) {
      const x = i / 100, y = j / 100, v = fn(x, y);
      if (v > best[0]) best = [v, x, y];
      if (v < worst[0]) worst = [v, x, y];
    }
    // perímetro parametrizado por s: (0,0)→(6,0)→(6,5)→(0,5)→(0,0)
    const per = (s) => s <= 6 ? [s, 0] : s <= 11 ? [6, s - 6] : s <= 17 ? [6 - (s - 11), 5] : [0, 5 - (s - 17)];
    const ss = L.linspace(0, 22, 881), border = ss.map((s) => { const p = per(s); return fn(p[0], p[1]); });
    return (cache[id] = { m, best, worst, per, ss, border });
  }

  const box = { type: "scatter", mode: "lines", x: [0, X1, X1, 0, 0], y: [0, 0, Y1, Y1, 0], line: { color: C.ink, width: 1.5 }, hoverinfo: "skip" };
  function critMarker2D() {
    const isMax = state.fn === "P";
    return { type: "scatter", mode: "markers", x: [3], y: [2], hoverinfo: "skip",
      marker: isMax ? { size: 13, color: C.ok, line: { color: "#fff", width: 2 } } : { size: 14, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2 } } };
  }

  function drawSurface(run) {
    const d = data(state.fn), fn = F().f;
    const tr = [{ type: "surface", x: d.m.x, y: d.m.y, z: d.m.z, colorscale: L.CS, cmin: F().zr[0], cmax: F().zr[1], showscale: false, opacity: 0.9,
      lighting: { ambient: 0.8, diffuse: 0.5, specular: 0.08, roughness: 0.8 }, hoverinfo: "skip" }];
    const sp = d.ss.map(d.per);
    tr.push({ type: "scatter3d", mode: "lines", x: sp.map((p) => p[0]), y: sp.map((p) => p[1]), z: d.border.map((v) => v + 0.15), line: { color: C.ink, width: 5 }, hoverinfo: "skip" });
    if (run) {
      tr.push({ type: "scatter3d", mode: "lines+markers", x: run.pts.map((p) => p[0]), y: run.pts.map((p) => p[1]), z: run.pts.map((p) => fn(p[0], p[1]) + 0.35),
        line: { color: L.BLUE, width: 6 }, marker: { size: 2.5, color: L.BLUE }, hoverinfo: "skip" });
      const e = run.pts[run.pts.length - 1];
      tr.push({ type: "scatter3d", mode: "markers", x: [e[0]], y: [e[1]], z: [fn(e[0], e[1]) + 0.35], marker: { size: 6, color: L.BLUE, symbol: "square", line: { color: "#fff", width: 1 } }, hoverinfo: "skip" });
    }
    if (inDom(state.a, state.b)) tr.push({ type: "scatter3d", mode: "markers", x: [state.a], y: [state.b], z: [fn(state.a, state.b) + 0.35], marker: { size: 7, color: C.ink, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    tr.push({ type: "scatter3d", mode: "markers", x: [3], y: [2], z: [20.3], hoverinfo: "skip",
      marker: state.fn === "P" ? { size: 6, color: C.ok, line: { color: "#fff", width: 2 } } : { size: 6, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2 } } });
    Plotly.react($("#q3-p-surface"), tr, {
      margin: { l: 0, r: 0, t: 0, b: 0 }, paper_bgcolor: "rgba(0,0,0,0)", font: L.font, showlegend: false, uirevision: state.fn,
      scene: { xaxis: L.ax3("x (workers)", [0, 6]), yaxis: L.ax3("y (prefetch)", [0, 5]), zaxis: L.ax3(F().name, [F().zr[0] - 1, F().zr[1] + 1]),
               aspectmode: "manual", aspectratio: { x: 1.1, y: 0.95, z: 0.7 }, camera: { eye: { x: 1.15, y: -1.25, z: 0.72 } } },
    }, L.cfg3D);
  }

  function drawLevel(run) {
    const d = data(state.fn), ok = inDom(state.a, state.b);
    const tr = [
      { type: "contour", x: d.m.x, y: d.m.y, z: d.m.z, showscale: false, hoverinfo: "skip", colorscale: [[0, "#fbfcfc"], [1, "#d3ebeb"]],
        contours: { coloring: "fill", start: F().zr[0], end: F().zr[1], size: 2, showlabels: true, labelfont: { size: 10, color: C.ink2 } }, line: { color: L.hexA(C.ink2, 0.5), width: 1 } },
      box, critMarker2D(),
    ];
    if (run) {
      tr.push({ type: "scatter", mode: "lines+markers", x: run.pts.map((p) => p[0]), y: run.pts.map((p) => p[1]), line: { color: L.BLUE, width: 2.5 }, marker: { size: 5, color: L.BLUE }, hoverinfo: "skip" });
      const e = run.pts[run.pts.length - 1];
      tr.push({ type: "scatter", mode: "markers", x: [e[0]], y: [e[1]], marker: { size: 12, symbol: "square", color: run.ok ? L.BLUE : C.fail, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    }
    tr.push({ type: "scatter", mode: "markers", x: [state.a], y: [state.b], hoverinfo: "skip",
      marker: ok ? { size: 13, color: C.ink, line: { color: "#fff", width: 2.5 } } : { size: 15, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2.5 } } });
    const ax = (t, r) => ({ title: { text: t }, range: r, dtick: 1, gridcolor: "rgba(20,35,59,.06)", zeroline: false, tickfont: { size: 11 }, fixedrange: true });
    Plotly.react($("#q3-p-level"), tr, L.base2D({
      plot_bgcolor: "#fbfcfc",
      xaxis: Object.assign(ax("x (workers)", [-0.5, 6.5]), { constrain: "domain" }),
      yaxis: Object.assign(ax("y (prefetch)", [-0.5, 5.5]), { scaleanchor: "x", scaleratio: 1, constrain: "domain" }),
    }), L.cfg2D);
  }

  function drawBorder() {
    const d = data(state.fn);
    let iM = 0, im = 0;
    d.border.forEach((v, i) => { if (v > d.border[iM]) iM = i; if (v < d.border[im]) im = i; });
    const tr = [
      { type: "scatter", mode: "lines", x: d.ss, y: d.border, line: { color: C.ink, width: 3.5 }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: [0, 22], y: [20, 20], line: { color: state.fn === "P" ? C.ok : C.fail, width: 2, dash: "dash" }, hoverinfo: "skip" },
      { type: "scatter", mode: "markers", x: [d.ss[iM]], y: [d.border[iM]], marker: { size: 11, color: L.AMBER, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" },
    ];
    // todos os mínimos da fronteira (empates)
    const mins = d.ss.filter((s, i) => Math.abs(d.border[i] - d.border[im]) < 1e-9);
    tr.push({ type: "scatter", mode: "markers", x: mins, y: mins.map(() => d.border[im]), marker: { size: 11, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    const lo = Math.min(d.border[im], 20) - 2, hi = Math.max(d.border[iM], 20) + 3;
    const shapes = [6, 11, 17].map((s) => ({ type: "line", xref: "x", yref: "paper", x0: s, x1: s, y0: 0, y1: 1, line: { color: L.hexA(C.ink2, 0.35), width: 1, dash: "dot" } }));
    const sides = [[3, "y = 0"], [8.5, "x = 6"], [14, "y = 5"], [19.5, "x = 0"]].map(([x, t]) => ({ x, y: 1, yref: "paper", text: t, showarrow: false, yanchor: "top", font: { size: 12, color: C.ink2 } }));
    Plotly.react($("#q3-p-border"), tr, L.base2D({
      shapes,
      xaxis: { title: { text: "percurso pela fronteira, a partir de (0,0) no sentido anti-horário" }, range: [0, 22], tickvals: [0, 6, 11, 17, 22], ticktext: ["(0,0)", "(6,0)", "(6,5)", "(0,5)", "(0,0)"], gridcolor: "rgba(20,35,59,.08)", fixedrange: true },
      yaxis: { title: { text: F().name + " na fronteira" }, range: [lo, hi], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      annotations: sides.concat([{ x: 21.8, y: 20, text: F().name + "(3,2) = 20, ponto crítico interior", showarrow: false, xanchor: "right", yanchor: "bottom", font: { size: 12, color: state.fn === "P" ? C.ok : C.fail } }]),
    }), L.cfg2D);
  }

  function drawConv(run) {
    const div = $("#q3-p-conv");
    if (!run) {
      Plotly.react(div, [], L.base2D({ xaxis: { visible: false }, yaxis: { visible: false }, annotations: [{ x: 0.5, y: 0.5, xref: "paper", yref: "paper", showarrow: false, text: "Ponto inicial fora do domínio: a rotina não é executada.", font: { size: 14, color: C.fail } }] }), L.cfg2D);
      return;
    }
    const ks = run.norms.map((_, i) => i), eps = Math.pow(10, -state.eps);
    const ys = run.norms.map((v) => Math.max(v, 1e-14));
    const tr = [
      { type: "scatter", mode: "lines+markers", x: ks, y: ys, line: { color: L.BLUE, width: 2.5 }, marker: { size: 4, color: L.BLUE }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: [0, Math.max(10, ks.length)], y: [eps, eps], line: { color: C.ok, width: 2, dash: "dash" }, hoverinfo: "skip" },
    ];
    Plotly.react(div, tr, L.base2D({
      xaxis: { title: { text: "iteração k" }, range: [0, Math.max(10, ks.length)], gridcolor: "rgba(20,35,59,.08)", fixedrange: true },
      yaxis: { title: { text: "|∇" + F().name + "| projetado" }, type: "log", dtick: 2, exponentformat: "power", range: [-15, 2], gridcolor: "rgba(20,35,59,.08)", fixedrange: true },
      annotations: [{ x: 1, xref: "paper", y: Math.log10(eps), text: "ε: critério de parada", showarrow: false, xanchor: "right", yanchor: "bottom", font: { size: 12, color: C.ok } }],
    }), L.cfg2D);
  }

  function reads(run) {
    const fn = F(), a = state.a, b = state.b, pt = "(" + L.fmt(a, 3) + "; " + L.fmt(b, 3) + ")", N = fn.name;
    if (!inDom(a, b)) {
      const bad = a < 0 || a > X1 ? "x₀ = " + L.fmt(a, 2) + " fora de [0, 6]" : "y₀ = " + L.fmt(b, 2) + " fora de [0, 5]";
      $("#q3-read-point").innerHTML = L.why("fail", "Ponto inicial fora do domínio", bad + ". O valor de " + N + " ali não corresponde a uma configuração permitida, e qualquer “máximo” encontrado a partir dele não responde ao problema.");
      $("#q3-read-run").innerHTML = "";
    } else {
      const g = fn.g(a, b), n = Math.hypot(g[0], g[1]);
      let s = '<div class="math">' + L.texHTML(N + "=" + L.texNum(fn.f(a, b), 4) + ",\\quad \\nabla " + N + "=(" + L.texNum(g[0], 3) + ",\\," + L.texNum(g[1], 3) + ")") + "</div>";
      if (n < TOL) {
        s += state.fn === "P"
          ? L.why("ok", "Ponto crítico: máximo local", "det H = 8 > 0 e P<sub>xx</sub> = −2 < 0. Comparado com a fronteira (máx 12), é também o máximo absoluto.")
          : L.why("fail", "Ponto crítico que não é extremo: sela", "det H = −8 < 0. Na direção x, Q desce; na direção y, sobe. ∇Q = 0 não basta para concluir máximo.");
      } else if (onBorder(a, b)) {
        s += L.why("warn", "Não é ponto crítico, mas está na fronteira", "∇" + N + " ≠ 0 só garante que não há extremo no interior. Na fronteira não se pode andar em todas as direções, então um extremo absoluto pode estar aqui mesmo com gradiente não nulo (é o caso de (0, 5) e (6, 5) em P).");
      } else {
        s += L.why("ok", "Não é ponto crítico", "∇" + N + " ≠ 0: andar na direção de ∇" + N + " aumenta " + N + ", então este ponto interior não pode ser máximo local.");
      }
      $("#q3-read-point").innerHTML = s;

      const e = run.pts[run.pts.length - 1], fe = fn.f(e[0], e[1]), ept = "(" + L.fmt(e[0], 4) + "; " + L.fmt(e[1], 4) + ")";
      let r;
      if (!run.ok) {
        const fy = state.fn === "P" ? 1 - 4 * state.alpha : 1 + 4 * state.alpha;
        r = L.why("fail", "Não convergiu em " + NMAX + " iterações", "com α = " + L.fmt(state.alpha, 2) + ", o erro em y é multiplicado por 1 − 4α = " + L.fmt(fy, 2) +
          " a cada passo; como |1 − 4α| ≥ 1, ele não diminui e a trajetória oscila entre os lados do domínio. Converge só com 0 < α < 1/2.");
      } else {
        const atSaddle = state.fn === "Q" && Math.hypot(e[0] - 3, e[1] - 2) < 1e-3;
        const onB = onBorder(e[0], e[1]);
        if (atSaddle) r = L.why("warn", "Parou em " + run.k + " iterações, numa sela", ept + ", Q = " + L.fmt(fe, 4) + ". O critério |∇Q| < ε foi atingido, mas o ponto não é máximo: começar exatamente em y = 2 manteve a trajetória sobre a direção em que Q desce até a sela.");
        else if (onB) r = L.why("ok", "Parou em " + run.k + " iterações, na fronteira", ept + ", " + N + " = " + L.fmt(fe, 4) + ". Aqui o gradiente não é nulo: ele aponta para fora do domínio, e a componente que sobra ao longo da fronteira ficou menor que ε.");
        else r = L.why("ok", "Parou em " + run.k + " iterações: |∇" + N + "| < " + ({ 2: "10⁻²", 4: "10⁻⁴", 6: "10⁻⁶" })[state.eps], ept + ", " + N + " = " + L.fmt(fe, 6) + ". Analítico: (3, 2), 20. Erro em posição " + L.fmt(Math.hypot(e[0] - 3, e[1] - 2), 8) + ".");
        if (state.fn === "P" && state.alpha > 0.25 && state.alpha < 0.5) r += "<br>" + L.why("warn", "Converge oscilando", "1 − 4α = " + L.fmt(1 - 4 * state.alpha, 2) + " < 0: em y, cada passo ultrapassa o máximo e volta.");
      }
      $("#q3-read-run").innerHTML = r;
    }
    const d = data(state.fn), same = (v, w) => Math.abs(v - w) < 1e-9;
    $("#q3-read-abs").innerHTML = "Busca em grade 601×501: máx <b>" + L.fmt(d.best[0], 4) + "</b> em (" + L.fmt(d.best[1], 2) + "; " + L.fmt(d.best[2], 2) + ")" +
      (same(d.best[0], fn.maxA.v) ? ", igual ao analítico" : "") + " (" + fn.maxA.where + "); mín <b>" + L.fmt(d.worst[0], 4) + "</b> em (" + L.fmt(d.worst[1], 2) + "; " + L.fmt(d.worst[2], 2) + ")" +
      (same(d.worst[0], fn.minA.v) ? ", igual ao analítico, " + L.fmt(fn.minA.v, 0) + " em " + fn.minA.at : "") + " (" + fn.minA.where + ").";
  }

  const LEG = {
    surface: '<span class="sw"><i style="border-color:' + L.BLUE + '"></i>trajetória da subida</span><span class="sw"><i style="border-color:' + C.ink + '"></i>fronteira</span>',
    level: '<span class="sw"><i style="border-color:' + L.BLUE + '"></i>trajetória (quadrado: onde parou)</span><span class="sw"><i style="border-color:' + C.ink + '"></i>fronteira</span><span>clique para mudar o início</span>',
    border: '<span class="sw"><i style="border-color:' + C.ink + '"></i>valores na fronteira</span><span class="sw"><i class="dash" style="border-color:' + (state.fn === "P" ? C.ok : C.fail) + '"></i>valor no ponto crítico</span>',
    conv: '<span class="sw"><i style="border-color:' + L.BLUE + '"></i>|gradiente| a cada iteração</span><span class="sw"><i class="dash"></i>tolerância ε</span>',
  };
  const VIEWS = ["surface", "level", "border", "conv"];
  function render() {
    VIEWS.forEach((k) => { $("#q3-p-" + k).hidden = k !== state.view; });
    $$("#q3-view button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === state.view)));
    $$("#q3-fn button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.fn === state.fn)));
    $$("#q3-eps button").forEach((b) => b.setAttribute("aria-selected", String(+b.dataset.eps === state.eps)));
    L.tex($("#q3-formula"), F().tex);
    LEG.border = '<span class="sw"><i style="border-color:' + C.ink + '"></i>valores na fronteira</span><span class="sw"><i class="dash' + (state.fn === "P" ? "" : " fail") + '"></i>valor no ponto crítico</span><span class="sw"><i class="fail"></i>mínimo</span>';
    $("#q3-legend").innerHTML = LEG[state.view];
    const run = inDom(state.a, state.b) ? ascent() : null;
    reads(run);
    ({ surface: drawSurface, level: drawLevel, border: drawBorder, conv: drawConv })[state.view](run);
    L.resizeSoon($("#q3-p-" + state.view));
    $("#q3-a").value = +state.a.toFixed(3); $("#q3-b").value = +state.b.toFixed(3);
    $("#q3-alpha").value = state.alpha; $("#q3-alpha-out").textContent = L.fmt(state.alpha, 2);
  }
  function apply(o) {
    if (o.fn && FN[o.fn]) state.fn = o.fn;
    if (o.view) state.view = o.view;
    if (o.a !== undefined) state.a = parseFloat(o.a);
    if (o.b !== undefined) state.b = parseFloat(o.b);
    if (o.alpha !== undefined) state.alpha = parseFloat(o.alpha);
    if (o.eps !== undefined) state.eps = parseInt(o.eps, 10);
    render();
  }
  const clear = L.linkSelect($("#q3 .narr"), apply);
  $$("#q3-fn button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ fn: b.dataset.fn }); }));
  $$("#q3-view button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ view: b.dataset.view }); }));
  $$("#q3-eps button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ eps: b.dataset.eps }); }));
  ["a", "b"].forEach((k) => $("#q3-" + k).addEventListener("change", (e) => { clear(); state[k] = L.readNum(e.target, state[k]); render(); }));
  $("#q3-alpha").addEventListener("input", (e) => { state.alpha = parseFloat(e.target.value); render(); });
  L.presets($("#q3-pt-presets"), [
    { label: "(0,5; 4,5)", v: { a: 0.5, b: 4.5 } }, { label: "(6, 0)", v: { a: 6, b: 0 } }, { label: "(3, 2)", v: { a: 3, b: 2 } },
    { label: "(0, 5)", v: { a: 0, b: 5 } }, { label: "(7, 1)", v: { a: 7, b: 1 } },
  ], (v) => { clear(); apply(v); });
  L.bindPick($("#q3-p-level"), (x, y) => {
    if (state.view !== "level") return;
    clear(); state.a = Math.round(x * 20) / 20; state.b = Math.round(y * 20) / 20; render();
  });
  L.observeResize($("#q3 .stage-plot"), VIEWS.map((k) => $("#q3-p-" + k)));
  render();
})();
