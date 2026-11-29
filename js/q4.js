/* Questão 4 — Lagrange: minimizar E(x,y) = x² + 2y² com x + y = S, x ≥ 0, y ≥ 0 (S = 12 no enunciado). */
(function () {
  "use strict";
  const L = window.Lab, C = L.C;
  const root = document.getElementById("q4");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  const TOL = 1e-9, SMAX = 24;

  const E = (x, y) => x * x + 2 * y * y;
  const state = { view: "surface", S: 12, N: 1201, a: 4, b: 8 };
  const opt = () => ({ x: (2 * state.S) / 3, y: state.S / 3, lam: (4 * state.S) / 3, E: (2 * state.S * state.S) / 3 });
  const phi = (x) => E(x, state.S - x);

  function gridSearch() {
    const S = state.S, N = state.N;
    let best = [Infinity, 0];
    for (let i = 0; i < N; i++) { const x = (S * i) / (N - 1), v = phi(x); if (v < best[0]) best = [v, x]; }
    return best;
  }
  function golden() {
    let a = 0, b = state.S;
    const r = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 60; i++) { const c = b - r * (b - a), d = a + r * (b - a); if (phi(c) < phi(d)) b = d; else a = c; }
    return (a + b) / 2;
  }

  const R = () => Math.max(state.S, 2) * 1.08 + 0.5;
  function emptyMsg(div, msg) {
    Plotly.react(div, [], L.base2D({ xaxis: { visible: false }, yaxis: { visible: false },
      annotations: [{ x: 0.5, y: 0.5, xref: "paper", yref: "paper", showarrow: false, text: msg, font: { size: 14, color: C.fail } }] }), L.cfg2D);
  }
  const ptOK = () => Math.abs(state.a + state.b - state.S) < 1e-9 && state.a >= -1e-12 && state.b >= -1e-12;

  function drawSurface() {
    const div = $("#q4-p-surface");
    if (state.S <= 0) return emptyMsg(div, "S ≤ 0: não há alocação admissível a mostrar.");
    const S = state.S, Rr = R(), zmax = 2 * S * S * 1.05, o = opt();
    // Superfície parametrizada pelas curvas de nível (x = √c cos t, y = √(c/2) sen t, z = c), no 1º quadrante:
    // a borda superior fica lisa, no nível z = zmax.
    const cs = L.linspace(0, 1, 36).map((u) => zmax * u * u), ts = L.linspace(0, Math.PI / 2, 46);
    const sx = cs.map((c) => ts.map((t) => Math.sqrt(c) * Math.cos(t))), sy = cs.map((c) => ts.map((t) => Math.sqrt(c / 2) * Math.sin(t))), sz = cs.map((c) => ts.map(() => c));
    const tr = [
      { type: "surface", x: sx, y: sy, z: sz, colorscale: L.CS, cmin: 0, cmax: zmax, showscale: false, opacity: 0.82,
        lighting: { ambient: 0.8, diffuse: 0.5, specular: 0.08, roughness: 0.8 }, hoverinfo: "skip" },
      { type: "surface", x: [[0, S], [0, S]], y: [[S, 0], [S, 0]], z: [[0, 0], [zmax, zmax]], colorscale: [[0, C.ok], [1, C.ok]], showscale: false, opacity: 0.18, hoverinfo: "skip" },
    ];
    const xs = L.linspace(0, S, 121);
    tr.push({ type: "scatter3d", mode: "lines", x: xs, y: xs.map((x) => S - x), z: xs.map((x) => phi(x)), line: { color: C.ink, width: 7 }, hoverinfo: "skip" });
    tr.push({ type: "scatter3d", mode: "lines", x: [0, S], y: [S, 0], z: [0, 0], line: { color: C.ok, width: 5 }, hoverinfo: "skip" });
    tr.push({ type: "scatter3d", mode: "lines", x: [o.x, o.x], y: [o.y, o.y], z: [0, o.E], line: { color: C.ok, width: 3, dash: "dot" }, hoverinfo: "skip" });
    tr.push({ type: "scatter3d", mode: "markers", x: [o.x], y: [o.y], z: [o.E], marker: { size: 8, color: C.ok, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    tr.push({ type: "scatter3d", mode: "markers", x: [0, S], y: [S, 0], z: [2 * S * S, S * S], marker: { size: 5, color: C.ink, symbol: "square" }, hoverinfo: "skip" });
    tr.push({ type: "scatter3d", mode: "markers", x: [0], y: [0], z: [0], marker: { size: 7, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    if (ptOK()) tr.push({ type: "scatter3d", mode: "markers", x: [state.a], y: [state.b], z: [E(state.a, state.b)], marker: { size: 6, color: L.BLUE, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    Plotly.react(div, tr, {
      margin: { l: 0, r: 0, t: 0, b: 0 }, paper_bgcolor: "rgba(0,0,0,0)", font: L.font, showlegend: false, uirevision: "q4",
      scene: { xaxis: L.ax3("x (módulo A)", [0, Rr]), yaxis: L.ax3("y (módulo B)", [0, Rr]), zaxis: L.ax3("E", [0, zmax]), aspectmode: "manual",
               aspectratio: { x: 1, y: 1, z: 0.8 }, camera: { eye: { x: 1.85, y: 0.45, z: 0.75 } } },
    }, L.cfg3D);
  }

  function drawPlane() {
    const div = $("#q4-p-plane"), S = state.S, Rr = R(), lo = -0.12 * Rr;
    const m = L.grid(E, [lo, Rr], [lo, Rr], 81), o = opt(), ann = [];
    const tr = [{ type: "contour", x: m.x, y: m.y, z: m.z, showscale: false, hoverinfo: "skip", colorscale: [[0, L.hexA(C.ink2, 0.55)], [1, L.hexA(C.ink2, 0.55)]],
      contours: { coloring: "lines", start: 0, end: 3 * Rr * Rr, size: Math.max(4, Math.round(Rr * Rr / 12)) }, line: { width: 1 } }];
    const ell = (c, color, w, dash) => { const t = L.linspace(0, 2 * Math.PI, 181); tr.push({ type: "scatter", mode: "lines", x: t.map((v) => Math.sqrt(c) * Math.cos(v)), y: t.map((v) => Math.sqrt(c / 2) * Math.sin(v)), line: { color, width: w, dash }, hoverinfo: "skip" }); };
    if (S > 0) {
      tr.push({ type: "scatter", mode: "lines", x: [lo, S - lo], y: [S - lo, lo], line: { color: L.hexA(C.ok, 0.45), width: 2, dash: "dot" }, hoverinfo: "skip" });
      tr.push({ type: "scatter", mode: "lines", x: [0, S], y: [S, 0], line: { color: C.ok, width: 4 }, hoverinfo: "skip" });
      ell(o.E, C.ok, 2.5);
      const s = 0.13 * Rr, gE = [2 * o.x, 4 * o.y], nE = Math.hypot(gE[0], gE[1]);
      tr.push.apply(tr, L.quiver([[o.x, o.y, s * gE[0] / nE, s * gE[1] / nE]], L.AMBER, 3, 12));
      tr.push.apply(tr, L.quiver([[o.x, o.y, (0.75 * s) / Math.SQRT2, (0.75 * s) / Math.SQRT2]], C.ink, 2.5, 10));
      tr.push({ type: "scatter", mode: "markers", x: [o.x], y: [o.y], marker: { size: 13, color: C.ok, line: { color: "#fff", width: 2.5 } }, hoverinfo: "skip" });
      ann.push({ x: o.x, y: o.y, text: "ótimo", showarrow: false, xshift: -26, yshift: -12, font: { size: 12, color: C.okInk || "#0a6466" } });
    }
    tr.push({ type: "scatter", mode: "markers", x: [0], y: [0], marker: { size: 13, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2.5 } }, hoverinfo: "skip" });
    ann.push({ x: 0, y: 0, text: "mín. livre", showarrow: false, xanchor: "left", xshift: 10, yshift: -10, font: { size: 12, color: C.fail } });
    // ponto escolhido
    const a = state.a, b = state.b, ok = ptOK();
    if (E(a, b) > 1e-12) ell(E(a, b), L.BLUE, 1.5, "dash");
    if (ok && S > 0) {
      const s = 0.13 * Rr, gE = [2 * a, 4 * b], nE = Math.hypot(gE[0], gE[1]);
      if (nE > TOL) tr.push.apply(tr, L.quiver([[a, b, s * gE[0] / nE, s * gE[1] / nE]], L.AMBER, 2.5, 10));
      tr.push.apply(tr, L.quiver([[a, b, (0.75 * s) / Math.SQRT2, (0.75 * s) / Math.SQRT2]], C.ink, 2, 9));
    }
    tr.push({ type: "scatter", mode: "markers", x: [a], y: [b], hoverinfo: "skip",
      marker: ok ? { size: 12, color: L.BLUE, line: { color: "#fff", width: 2.5 } } : { size: 14, color: C.fail, symbol: "x", line: { color: "#fff", width: 1 } } });
    const ax = (t) => ({ title: { text: t }, range: [lo, Rr], gridcolor: "rgba(20,35,59,.06)", zerolinecolor: C.ink2, tickfont: { size: 11 }, fixedrange: true });
    Plotly.react(div, tr, L.base2D({
      plot_bgcolor: "#fbfcfc", annotations: ann,
      xaxis: Object.assign(ax("x (módulo A)"), { constrain: "domain" }),
      yaxis: Object.assign(ax("y (módulo B)"), { scaleanchor: "x", scaleratio: 1, constrain: "domain" }),
    }), L.cfg2D);
  }

  function drawLine() {
    const div = $("#q4-p-line"), S = state.S;
    if (S <= 0) return emptyMsg(div, "S ≤ 0: o segmento admissível é vazio (ou só a origem).");
    const o = opt(), best = gridSearch(), w = 0.15 * S, xsAll = L.linspace(-w, S + w, 241), xsIn = L.linspace(0, S, 241);
    const N = state.N, samples = Array.from({ length: Math.min(N, 61) }, (_, i) => (S * i) / (Math.min(N, 61) - 1));
    const tr = [
      { type: "scatter", mode: "lines", x: xsAll, y: xsAll.map(phi), line: { color: L.hexA(C.ink2, 0.45), width: 2, dash: "dot" }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: xsIn, y: xsIn.map(phi), line: { color: C.ink, width: 3.5 }, hoverinfo: "skip" },
      { type: "scatter", mode: "markers", x: samples, y: samples.map(phi), marker: { size: N <= 61 ? 8 : 4, color: L.hexA(L.BLUE, N <= 61 ? 0.9 : 0.5) }, hoverinfo: "skip" },
      { type: "scatter", mode: "markers", x: [0, S], y: [phi(0), phi(S)], marker: { size: 11, color: C.ink, symbol: "square", line: { color: "#fff", width: 2 } }, hoverinfo: "skip" },
      { type: "scatter", mode: "markers", x: [best[1]], y: [best[0]], marker: { size: 16, color: L.BLUE, symbol: "circle-open", line: { color: L.BLUE, width: 3 } }, hoverinfo: "skip" },
      { type: "scatter", mode: "markers", x: [o.x], y: [o.E], marker: { size: 12, color: C.ok, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" },
    ];
    const shapes = [
      { type: "rect", xref: "x", yref: "paper", x0: -w, x1: 0, y0: 0, y1: 1, fillcolor: C.outBg, line: { width: 0 }, layer: "below" },
      { type: "rect", xref: "x", yref: "paper", x0: S, x1: S + w, y0: 0, y1: 1, fillcolor: C.outBg, line: { width: 0 }, layer: "below" },
    ];
    Plotly.react(div, tr, L.base2D({
      shapes,
      xaxis: { title: { text: "x (unidades para A); y = S − x" }, range: [-w, S + w], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      yaxis: { title: { text: "φ(x) = E(x, S − x)" }, range: [0, Math.max(phi(-w), phi(S + w)) * 1.02], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      annotations: [
        { x: 0, y: phi(0), text: "x = 0: " + L.fmt(phi(0), 2), showarrow: false, xanchor: "left", xshift: 10, font: { size: 12, color: C.ink } },
        { x: S, y: phi(S), text: "y = 0: " + L.fmt(phi(S), 2), showarrow: false, xanchor: "right", xshift: -10, yshift: 12, font: { size: 12, color: C.ink } },
        { x: o.x, y: o.E, text: "Lagrange: " + L.fmt(o.E, 2), showarrow: false, yshift: -18, font: { size: 12, color: C.okInk || "#0a6466" } },
        { x: 0.5, y: 0.98, xref: "paper", yref: "paper", text: "faixas rosadas: x < 0 ou y < 0 (inadmissível)", showarrow: false, yanchor: "top", font: { size: 11, color: C.ink2 } },
      ],
    }), L.cfg2D);
  }

  function drawTotal() {
    const div = $("#q4-p-total"), Ss = L.linspace(0, SMAX, 121), S = state.S;
    const tr = [{ type: "scatter", mode: "lines", x: Ss, y: Ss.map((s) => (2 * s * s) / 3), line: { color: C.ink, width: 3.5 }, hoverinfo: "skip" }];
    const ann = [];
    if (S > 0) {
      const o = opt(), d = 3;
      tr.push({ type: "scatter", mode: "lines", x: [S - d, S + d], y: [o.E - o.lam * d, o.E + o.lam * d], line: { color: L.AMBER, width: 3, dash: "dash" }, hoverinfo: "skip" });
      tr.push({ type: "scatter", mode: "markers", x: [S], y: [o.E], marker: { size: 13, color: C.ok, line: { color: "#fff", width: 2.5 } }, hoverinfo: "skip" });
      ann.push({ x: S + d, y: o.E + o.lam * d, text: "inclinação λ = " + L.fmt(o.lam, 2), showarrow: false, xanchor: "left", xshift: 6, font: { size: 13, color: L.AMBER } });
    } else {
      ann.push({ x: 0.5, y: 0.6, xref: "paper", yref: "paper", text: S < 0 ? "S = " + L.fmt(S, 1) + " < 0: conjunto admissível vazio" : "S = 0: só a alocação (0, 0)", showarrow: false, font: { size: 14, color: C.fail } });
    }
    Plotly.react(div, tr, L.base2D({
      xaxis: { title: { text: "capacidade total S" }, range: [Math.min(0, S) - 0.5, SMAX], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      yaxis: { title: { text: "custo mínimo E*(S) = 2S²/3" }, range: [0, (2 * SMAX * SMAX) / 3 * 1.05], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      annotations: ann,
    }), L.cfg2D);
  }

  function reads() {
    const S = state.S, o = opt();
    let s;
    if (S < 0) s = L.why("fail", "Total negativo: nenhuma alocação admissível", "x + y = " + L.fmt(S, 1) + " com x ≥ 0 e y ≥ 0 é impossível, pois a soma de não negativos é ≥ 0. O sistema de Lagrange ainda tem solução numérica (" + L.fmt(o.x, 2) + "; " + L.fmt(o.y, 2) + "), mas ela tem coordenadas negativas e deve ser descartada.");
    else if (S === 0) s = L.why("warn", "S = 0: só existe a alocação (0, 0)", "o segmento admissível se reduz a um ponto; não há o que otimizar. E = 0.");
    else s = '<div class="math">' + L.texHTML("x^*=\\tfrac{2S}{3}=" + L.texNum(o.x, 3) + ",\\; y^*=\\tfrac{S}{3}=" + L.texNum(o.y, 3) + ",\\; \\lambda=" + L.texNum(o.lam, 3) + ",\\; E^*=" + L.texNum(o.E, 3)) + "</div>" +
      L.why("ok", "Mínimo restrito em (" + L.fmt(o.x, 3) + "; " + L.fmt(o.y, 3) + ")", "extremos: E(" + L.fmt(S, 1) + ", 0) = " + L.fmt(S * S, 2) + " e E(0, " + L.fmt(S, 1) + ") = " + L.fmt(2 * S * S, 2) + ", ambos maiores. O mínimo livre (0, 0) tem g = −" + L.fmt(S, 1) + " ≠ 0: inadmissível.");
    $("#q4-read-sol").innerHTML = s;

    const a = state.a, b = state.b, g = a + b - S, pt = "(" + L.fmt(a, 3) + "; " + L.fmt(b, 3) + ")";
    let p;
    if (Math.abs(g) > 1e-9) {
      p = L.why("fail", "Ponto " + pt + " fora da restrição", "g = a + b − S = " + L.fmt(g, 3) + " ≠ 0: a alocação " + (g < 0 ? "deixa " + L.fmt(-g, 3) + " unidades sem uso" : "usa " + L.fmt(g, 3) + " unidades a mais do que existem") +
        ". Comparar E = " + L.fmt(E(a, b), 3) + " com o ótimo não vale: fora da reta, E pode ser menor (em (0, 0) é 0) sem ser uma solução.");
    } else if (a < -1e-12 || b < -1e-12) {
      p = L.why("fail", "Ponto " + pt + " inadmissível", (a < 0 ? "x" : "y") + " < 0: um módulo não pode receber capacidade negativa. Está na reta x + y = S, mas fora do segmento.");
    } else {
      const gE = [2 * a, 4 * b], tang = (-gE[0] + gE[1]) / Math.SQRT2;
      const ang = Math.hypot(gE[0], gE[1]) > TOL ? Math.acos(L.clamp((gE[0] + gE[1]) / (Math.hypot(gE[0], gE[1]) * Math.SQRT2), -1, 1)) * 180 / Math.PI : 0;
      if (Math.abs(tang) < 1e-9) p = L.why("ok", "∇E ∥ ∇g em " + pt, "∇E = (" + L.fmt(gE[0], 3) + "; " + L.fmt(gE[1], 3) + ") = " + L.fmt(gE[0], 3) + "·(1, 1): a curva de nível tangencia a reta. Este é o ponto de Lagrange.");
      else {
        const onEnd = Math.abs(a) < 1e-9 || Math.abs(b) < 1e-9;
        p = L.why(onEnd ? "warn" : "ok", "∇E não é paralelo a ∇g em " + pt + " (ângulo de " + L.fmt(ang, 1) + "°)", "∇E = (" + L.fmt(gE[0], 3) + "; " + L.fmt(gE[1], 3) + "). Ao longo da reta, na direção (−1, 1)/√2 (passar capacidade de A para B), E varia à taxa " + L.fmt(tang, 3) +
          ": " + (tang > 0 ? "passar capacidade de B para A reduz o custo." : "passar capacidade de A para B reduz o custo.") + (onEnd ? " Extremo do segmento: um candidato que Lagrange não fornece e que precisa ser testado à parte." : ""));
      }
    }
    $("#q4-read-pt").innerHTML = p;

    if (S <= 0) { $("#q4-read-num").innerHTML = ""; return; }
    const best = gridSearch(), gx = golden();
    $("#q4-read-num").innerHTML = "Busca em grade com N = " + state.N + " pontos de [0, " + L.fmt(S, 1) + "]: mín <b>" + L.fmt(best[0], 4) + "</b> em x = " + L.fmt(best[1], 4) +
      " (erro " + L.fmt(Math.abs(best[1] - o.x), 4) + " em x, " + L.fmt(best[0] - o.E, 4) + " em E). Seção áurea: x = " + L.fmt(gx, 6) + "." +
      (state.N <= 13 && Math.abs(best[1] - o.x) > 1e-9 ? "<br>" + L.why("warn", "Grade grossa", "o ótimo x* = " + L.fmt(o.x, 3) + " não é um nó da grade (espaçamento " + L.fmt(S / (state.N - 1), 3) + "); a busca devolve o melhor nó, não o mínimo.") : "");
  }

  const LEG = {
    surface: '<span class="sw"><i class="area"></i>plano x + y = S</span><span class="sw"><i style="border-color:' + C.ink + '"></i>curva de interseção</span><span class="sw"><i class="fail" style="border:0"></i><span class="mk mk-fail">mínimo livre (0, 0)</span></span>',
    plane: '<span class="sw"><i></i>restrição (sólida: admissível)</span><span class="sw"><i style="border-color:' + L.AMBER + '"></i>∇E</span><span class="sw"><i style="border-color:' + C.ink + '"></i>∇g</span><span class="sw"><i class="dash" style="border-color:' + L.BLUE + '"></i>nível pelo ponto</span>',
    line: '<span class="sw"><i style="border-color:' + C.ink + '"></i>φ no segmento</span><span class="sw"><i style="border-color:' + L.BLUE + '"></i>nós da busca (círculo: melhor)</span><span class="sw"><i></i>Lagrange</span>',
    total: '<span class="sw"><i style="border-color:' + C.ink + '"></i>E*(S)</span><span class="sw"><i class="dash" style="border-color:' + L.AMBER + '"></i>tangente: dE*/dS = λ</span>',
  };
  const VIEWS = ["surface", "plane", "line", "total"];
  function render() {
    VIEWS.forEach((k) => { $("#q4-p-" + k).hidden = k !== state.view; });
    $$("#q4-view button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === state.view)));
    $$("#q4-N button").forEach((b) => b.setAttribute("aria-selected", String(+b.dataset.n === state.N)));
    L.tex($("#q4-formula"), "\\min\\;E=x^2+2y^2\\quad\\text{s.a.}\\quad g=x+y" + (state.S < 0 ? "+" + L.texNum(-state.S, 1) : "-" + L.texNum(state.S, 1)) + "=0,\\;\\;x,y\\ge0");
    $("#q4-legend").innerHTML = LEG[state.view];
    reads();
    ({ surface: drawSurface, plane: drawPlane, line: drawLine, total: drawTotal })[state.view]();
    L.resizeSoon($("#q4-p-" + state.view));
    $("#q4-S").value = state.S; $("#q4-S-out").textContent = L.fmt(state.S, 1);
    $("#q4-a").value = +state.a.toFixed(3); $("#q4-b").value = +state.b.toFixed(3);
  }
  function apply(o) {
    if (o.view) state.view = o.view;
    if (o.S !== undefined) state.S = parseFloat(o.S);
    if (o.N !== undefined) state.N = parseInt(o.N, 10);
    if (o.a !== undefined) state.a = parseFloat(o.a);
    if (o.b !== undefined) state.b = parseFloat(o.b);
    render();
  }
  const clear = L.linkSelect($("#q4 .narr"), apply);
  $$("#q4-view button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ view: b.dataset.view }); }));
  $$("#q4-N button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ N: b.dataset.n }); }));
  $("#q4-S").addEventListener("input", (e) => {
    // mantém o ponto na restrição, na mesma proporção, quando o total muda
    const old = state.S, S = parseFloat(e.target.value), k = old > 0 ? S / old : 0;
    if (Math.abs(state.a + state.b - old) < 1e-9 && S > 0 && old > 0) { state.a *= k; state.b *= k; }
    state.S = S; render();
  });
  ["a", "b"].forEach((k) => $("#q4-" + k).addEventListener("change", (e) => { clear(); state[k] = L.readNum(e.target, state[k]); render(); }));
  L.presets($("#q4-pt-presets"), [
    { label: "ótimo", v: () => { const o = opt(); return { a: o.x, b: o.y }; } },
    { label: "(S, 0)", v: () => ({ a: state.S, b: 0 }) }, { label: "(0, S)", v: () => ({ a: 0, b: state.S }) },
    { label: "(0, 0)", v: () => ({ a: 0, b: 0 }) },
    { label: "projetar na reta", v: () => { const g = (state.a + state.b - state.S) / 2; return { a: state.a - g, b: state.b - g }; } },
  ], (fn) => { clear(); apply(fn()); });
  L.bindPick($("#q4-p-plane"), (x, y) => {
    if (state.view !== "plane") return;
    clear(); state.a = Math.round(x * 4) / 4; state.b = Math.round(y * 4) / 4; render();
  });
  L.observeResize($("#q4 .stage-plot"), VIEWS.map((k) => $("#q4-p-" + k)));
  render();
})();
