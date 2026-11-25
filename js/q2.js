/* Questão 2 — Derivada direcional da latência L(x,y) = x² + xy + 2y² + 10 em [0,5]². */
(function () {
  "use strict";
  const L = window.Lab, C = L.C;
  const root = document.getElementById("q2");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  const DEG = Math.PI / 180, TOL = 1e-9, MAX = 5;

  const f = (x, y) => x * x + x * y + 2 * y * y + 10;
  const grad = (x, y) => [2 * x + y, x + 4 * y];
  const inDom = (x, y) => x >= -1e-12 && x <= MAX + 1e-12 && y >= -1e-12 && y <= MAX + 1e-12;
  const m = L.grid(f, [0, MAX], [0, MAX], 51);

  const state = { view: "map", a: 1, b: 2, v1: Math.SQRT1_2, v2: Math.SQRT1_2, gradFail: false };

  const vlen = () => Math.hypot(state.v1, state.v2);
  const unit = () => { const n = vlen(); return n < TOL ? null : [state.v1 / n, state.v2 / n]; };
  const theta = () => { const u = unit(); return u ? ((Math.atan2(u[1], u[0]) / DEG) + 360) % 360 : 0; };

  // Intervalo de t em que (a,b) + t·u fica no domínio.
  function tRange(u) {
    let lo = -Infinity, hi = Infinity;
    [[state.a, u[0]], [state.b, u[1]]].forEach(([p, d]) => {
      if (Math.abs(d) < 1e-12) return;
      const t1 = (0 - p) / d, t2 = (MAX - p) / d;
      lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
    });
    return [lo, hi];
  }

  function mapLayout(extra) {
    const ax = (t, r) => ({ title: { text: t }, range: r, dtick: 1, gridcolor: "rgba(20,35,59,.06)", zeroline: false, tickfont: { size: 11 }, fixedrange: true });
    return L.base2D(Object.assign({
      xaxis: Object.assign(ax("x (tamanho do lote)", [-0.6, 5.6]), { constrain: "domain" }),
      yaxis: Object.assign(ax("y (chamadas externas)", [-0.6, 5.6]), { scaleanchor: "x", scaleratio: 1, constrain: "domain" }),
      plot_bgcolor: "#fbfcfc",
    }, extra));
  }

  function drawMap() {
    const ok = inDom(state.a, state.b), u = unit(), g = grad(state.a, state.b), n = Math.hypot(g[0], g[1]), c0 = f(state.a, state.b);
    const tr = [
      { type: "contour", x: m.x, y: m.y, z: m.z, showscale: false, hoverinfo: "skip", colorscale: [[0, L.hexA(C.ink2, 0.7)], [1, L.hexA(C.ink2, 0.7)]],
        contours: { coloring: "lines", start: 12, end: 110, size: 6, showlabels: true, labelfont: { size: 10, color: C.ink2 } }, line: { width: 1 } },
      { type: "scatter", mode: "lines", x: [0, MAX, MAX, 0, 0], y: [0, 0, MAX, MAX, 0], line: { color: C.ink, width: 1.5 }, hoverinfo: "skip" },
    ];
    const ann = [];
    if (ok) {
      // curva de nível que passa pelo ponto
      tr.push({ type: "contour", x: m.x, y: m.y, z: m.z, showscale: false, hoverinfo: "skip", colorscale: [[0, C.ink], [1, C.ink]],
        contours: { coloring: "lines", start: c0, end: c0 + 1e-6, size: 1 }, line: { width: 2.2, dash: "dot" } });
      if (u) {
        const [lo, hi] = tRange(u), T = 8;
        tr.push({ type: "scatter", mode: "lines", x: [state.a - T * u[0], state.a + T * u[0]], y: [state.b - T * u[1], state.b + T * u[1]], line: { color: L.hexA(L.BLUE, 0.35), width: 2, dash: "dot" }, hoverinfo: "skip" });
        tr.push({ type: "scatter", mode: "lines", x: [state.a + lo * u[0], state.a + hi * u[0]], y: [state.b + lo * u[1], state.b + hi * u[1]], line: { color: L.BLUE, width: 2.5 }, hoverinfo: "skip" });
        tr.push.apply(tr, L.quiver([[state.a, state.b, 1.2 * u[0], 1.2 * u[1]]], L.BLUE, 3.5, 13));
        ann.push({ x: state.a + 1.2 * u[0], y: state.b + 1.2 * u[1], text: "u", showarrow: false, xshift: 12, yshift: 8, font: { size: 15, color: L.BLUE } });
      }
      if (n > TOL) {
        tr.push.apply(tr, L.quiver([[state.a, state.b, 1.2 * g[0] / n, 1.2 * g[1] / n]], L.AMBER, 3, 12));
        ann.push({ x: state.a + 1.2 * g[0] / n, y: state.b + 1.2 * g[1] / n, text: "∇L", showarrow: false, xshift: -14, yshift: 8, font: { size: 14, color: L.AMBER } });
      }
    }
    tr.push({ type: "scatter", mode: "markers", x: [state.a], y: [state.b], hoverinfo: "skip",
      marker: ok ? { size: 13, color: C.ink, line: { color: "#fff", width: 2.5 } } : { size: 15, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2.5 } } });
    Plotly.react($("#q2-p-map"), tr, mapLayout({ annotations: ann }), L.cfg2D);
  }

  function emptyMsg(div, msg) {
    Plotly.react(div, [], L.base2D({ xaxis: { visible: false }, yaxis: { visible: false },
      annotations: [{ x: 0.5, y: 0.5, xref: "paper", yref: "paper", showarrow: false, text: msg, font: { size: 14, color: C.fail } }] }), L.cfg2D);
  }

  function drawCut() {
    const u = unit(), div = $("#q2-p-cut");
    if (!inDom(state.a, state.b)) return emptyMsg(div, "Ponto fora do domínio: não há corte a mostrar.");
    if (!u) return emptyMsg(div, "v = (0, 0) não define uma reta de deslocamento.");
    const g = grad(state.a, state.b), D = g[0] * u[0] + g[1] * u[1], c0 = f(state.a, state.b), [lo, hi] = tRange(u);
    const W = 3, gt = (t) => f(state.a + t * u[0], state.b + t * u[1]);
    const tsIn = L.linspace(Math.max(lo, -W), Math.min(hi, W), 160), tsAll = L.linspace(-W, W, 241);
    const tr = [
      { type: "scatter", mode: "lines", x: tsAll, y: tsAll.map(gt), line: { color: L.hexA(C.ink2, 0.45), width: 2, dash: "dot" }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: tsIn, y: tsIn.map(gt), line: { color: C.ink, width: 3.5 }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: [-1.2, 1.2], y: [c0 - 1.2 * D, c0 + 1.2 * D], line: { color: L.AMBER, width: 3, dash: "dash" }, hoverinfo: "skip" },
      { type: "scatter", mode: "markers", x: [0], y: [c0], marker: { size: 12, color: C.ink, line: { color: "#fff", width: 2.5 } }, hoverinfo: "skip" },
    ];
    const ys = tsIn.map(gt).concat([c0 - 1.2 * D, c0 + 1.2 * D]), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), pad = 0.12 * (y1 - y0 || 1);
    const shapes = [];
    if (lo > -W) shapes.push({ type: "rect", xref: "x", yref: "paper", x0: -W, x1: lo, y0: 0, y1: 1, fillcolor: C.outBg, line: { width: 0 }, layer: "below" });
    if (hi < W) shapes.push({ type: "rect", xref: "x", yref: "paper", x0: hi, x1: W, y0: 0, y1: 1, fillcolor: C.outBg, line: { width: 0 }, layer: "below" });
    Plotly.react(div, tr, L.base2D({
      shapes,
      xaxis: { title: { text: "t (deslocamento ao longo de u)" }, range: [-W, W], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      yaxis: { title: { text: "g(t) = L((a,b) + t·u)" }, range: [y0 - pad, y1 + pad], gridcolor: "rgba(20,35,59,.08)", zeroline: false, fixedrange: true },
      annotations: [{ x: 1.2, y: c0 + 1.2 * D, text: "inclinação " + L.fmt(D, 3), showarrow: false, xanchor: "left", xshift: 6, font: { size: 13, color: L.AMBER } }]
        .concat(lo > -W || hi < W ? [{ x: 0.99, y: 0.02, xref: "paper", yref: "paper", text: "faixa rosada: fora do domínio", showarrow: false, xanchor: "right", yanchor: "bottom", font: { size: 11, color: C.ink2 } }] : []),
    }), L.cfg2D);
  }

  function drawSurface() {
    const ok = inDom(state.a, state.b), u = unit();
    const tr = [{ type: "surface", x: m.x, y: m.y, z: m.z, colorscale: L.CS, cmin: 10, cmax: 110, showscale: false, opacity: 0.88,
      contours: { z: { show: true, start: 12, end: 110, size: 6, color: "rgba(255,255,255,.4)" } },
      lighting: { ambient: 0.8, diffuse: 0.5, specular: 0.08, roughness: 0.8 }, hoverinfo: "skip" }];
    if (ok) {
      const c0 = f(state.a, state.b);
      if (u) {
        const g = grad(state.a, state.b), D = g[0] * u[0] + g[1] * u[1], [lo, hi] = tRange(u), ts = L.linspace(lo, hi, 120);
        tr.push({ type: "scatter3d", mode: "lines", x: ts.map((t) => state.a + t * u[0]), y: ts.map((t) => state.b + t * u[1]), z: ts.map((t) => f(state.a + t * u[0], state.b + t * u[1]) + 0.3), line: { color: L.BLUE, width: 7 }, hoverinfo: "skip" });
        tr.push({ type: "scatter3d", mode: "lines", x: ts.map((t) => state.a + t * u[0]), y: ts.map((t) => state.b + t * u[1]), z: ts.map(() => 10), line: { color: L.BLUE, width: 4, dash: "dash" }, hoverinfo: "skip" });
        const tt = [-1.3, 1.3];
        tr.push({ type: "scatter3d", mode: "lines", x: tt.map((t) => state.a + t * u[0]), y: tt.map((t) => state.b + t * u[1]), z: tt.map((t) => c0 + D * t), line: { color: L.AMBER, width: 8 }, hoverinfo: "skip" });
      }
      tr.push({ type: "scatter3d", mode: "markers", x: [state.a], y: [state.b], z: [c0], marker: { size: 6, color: C.ink, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    }
    Plotly.react($("#q2-p-surface"), tr, {
      margin: { l: 0, r: 0, t: 0, b: 0 }, paper_bgcolor: "rgba(0,0,0,0)", font: L.font, showlegend: false, uirevision: "q2",
      scene: { xaxis: L.ax3("x", [0, 5]), yaxis: L.ax3("y", [0, 5]), zaxis: L.ax3("L", [10, 110]), aspectmode: "manual",
               aspectratio: { x: 1, y: 1, z: 0.75 }, camera: { eye: { x: -1.25, y: -1.35, z: 0.75 } } },
    }, L.cfg3D);
  }

  function drawDirs() {
    const div = $("#q2-p-dirs");
    if (!inDom(state.a, state.b)) return emptyMsg(div, "Ponto fora do domínio.");
    const g = grad(state.a, state.b), n = Math.hypot(g[0], g[1]), th = L.linspace(0, 360, 361);
    const D = (a) => g[0] * Math.cos(a * DEG) + g[1] * Math.sin(a * DEG);
    const tr = [
      { type: "scatter", mode: "lines", x: th, y: th.map((a) => Math.max(0, D(a))), fill: "tozeroy", fillcolor: L.hexA(L.AMBER, 0.12), line: { width: 0 }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: th, y: th.map((a) => Math.min(0, D(a))), fill: "tozeroy", fillcolor: L.hexA(C.ok, 0.14), line: { width: 0 }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: th, y: th.map(D), line: { color: C.ink, width: 3 }, hoverinfo: "skip" },
      { type: "scatter", mode: "lines", x: [0, 360, null, 0, 360], y: [n, n, null, -n, -n], line: { color: C.ink2, width: 1.2, dash: "dash" }, hoverinfo: "skip" },
    ];
    const ann = [];
    const mk = (a, label, color) => {
      tr.push({ type: "scatter", mode: "markers", x: [a], y: [D(a)], marker: { size: 10, color, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
      ann.push({ x: a, y: D(a), text: label, showarrow: false, yshift: D(a) >= 0 ? 15 : -15, font: { size: 12, color } });
    };
    mk(0, "e₁", C.ink2); mk(90, "e₂", C.ink2);
    if (n > TOL) {
      const ag = ((Math.atan2(g[1], g[0]) / DEG) + 360) % 360;
      mk(ag, "∇L", L.AMBER); mk((ag + 180) % 360, "−∇L", C.ok); mk((ag + 90) % 360, "⊥", C.ink2); mk((ag + 270) % 360, "⊥", C.ink2);
    }
    if (unit()) {
      const a = theta();
      tr.push({ type: "scatter", mode: "markers", x: [a], y: [D(a)], marker: { size: 14, color: L.BLUE, symbol: "circle-open", line: { color: L.BLUE, width: 3 } }, hoverinfo: "skip" });
    }
    const R = Math.max(n, 1) * 1.2;
    Plotly.react(div, tr, L.base2D({
      xaxis: { title: { text: "direção θ de u = (cos θ, sen θ), em graus" }, range: [0, 360], tickvals: [0, 45, 90, 135, 180, 225, 270, 315, 360], gridcolor: "rgba(20,35,59,.08)", fixedrange: true },
      yaxis: { title: { text: "D<sub>u</sub>L(a, b)" }, range: [-R, R], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      annotations: ann.concat([{ x: 358, y: n, text: "|∇L|", showarrow: false, xanchor: "right", yanchor: "bottom", font: { size: 11, color: C.ink2 } }]),
    }), L.cfg2D);
  }

  function reads() {
    const a = state.a, b = state.b, g = grad(a, b), n = Math.hypot(g[0], g[1]), u = unit(), len = vlen();
    const pt = "(" + L.fmt(a, 2) + "; " + L.fmt(b, 2) + ")", out = [];
    if (!inDom(a, b)) {
      const bad = a < 0 || a > MAX ? "a = " + L.fmt(a, 2) : "b = " + L.fmt(b, 2);
      $("#q2-read-dir").innerHTML = L.why("fail", "Ponto fora do domínio", bad + " está fora de [0, 5]. Lote ou número de chamadas negativos, ou acima do limite do modelo, não são configurações válidas.");
      $("#q2-read-cmp").innerHTML = "";
      return;
    }
    const head = ('<div class="math">' + L.texHTML("L" + pt.replace(";", ",") + "=" + L.texNum(f(a, b), 3) + ",\\quad \\nabla L=(" + L.texNum(g[0], 3) + ",\\," + L.texNum(g[1], 3) + "),\\quad |\\nabla L|=" + L.texNum(n, 3)) + "</div>");
    if (state.gradFail) out.push(L.why("fail", "A direção do gradiente não existe aqui", "∇L" + pt + " = (0, 0): ∇L/|∇L| seria 0/0. Mantivemos o vetor anterior."));
    if (!u) {
      out.push(L.why("fail", "v = (0, 0) não define direção", "u = v/|v| exigiria dividir por |v| = 0. Sem direção, não existe reta de deslocamento nem derivada direcional."));
    } else {
      const D = g[0] * u[0] + g[1] * u[1];
      if (Math.abs(len - 1) > 1e-6) {
        out.push(L.why("warn", "v não é unitário: |v| = " + L.fmt(len, 3), "normalizamos para u = v/|v| = (" + L.fmt(u[0], 3) + "; " + L.fmt(u[1], 3) + "). Sem isso, ∇L·v = " + L.fmt(g[0] * state.v1 + g[1] * state.v2, 3) +
          " mediria a variação por unidade de t com passos de " + L.fmt(len, 3) + " unidades no plano, e não por unidade de deslocamento."));
      }
      let kind = "ok", title, why;
      if (n < TOL) { kind = "warn"; title = "D<sub>u</sub>L = 0 em toda direção"; why = "∇L = 0 neste ponto (o único ponto crítico, canto do domínio): nenhuma direção aumenta a latência em primeira ordem. Aqui L tem seu mínimo, 10."; }
      else if (Math.abs(D) < 1e-9 * Math.max(1, n)) { title = "D<sub>u</sub>L = 0"; why = "u é perpendicular a ∇L, tangente à curva de nível pontilhada: a latência não muda em primeira ordem."; }
      else if (D > 0) { title = "D<sub>u</sub>L = " + L.fmt(D, 4) + " > 0"; why = "a latência aumenta cerca de " + L.fmt(D, 3) + " ms por unidade de deslocamento (ângulo de " + L.fmt(Math.acos(L.clamp(D / n, -1, 1)) / DEG, 1) + "° com ∇L)."; }
      else { title = "D<sub>u</sub>L = " + L.fmt(D, 4) + " < 0"; why = "a latência diminui cerca de " + L.fmt(-D, 3) + " ms por unidade de deslocamento (ângulo de " + L.fmt(Math.acos(L.clamp(D / n, -1, 1)) / DEG, 1) + "° com ∇L)."; }
      out.push(L.why(kind, title, why));
      const [lo, hi] = tRange(u);
      if (hi < 1e-9 || lo > -1e-9) {
        const side = hi < 1e-9 ? "para a frente (t > 0)" : "para trás (t < 0)";
        out.push(L.why("warn", "Na fronteira, a reta sai do domínio " + side, "a derivada direcional é um limite com t → 0 pelos dois lados; aqui só um lado tem configurações válidas. O número ∇L·u vem do polinômio, definido fora; no modelo, ele só descreve o lado de dentro."));
      }
    }
    $("#q2-read-dir").innerHTML = head + out.join("<br>");
    $("#q2-read-cmp").hidden = state.view !== "dirs";

    // Comparação das direções pedidas no requisito 3.
    const rows = [["e₁ = (1, 0)", g[0]], ["e₂ = (0, 1)", g[1]]];
    if (n > TOL) rows.push(["∇L/|∇L|", n], ["−∇L/|∇L|", -n], ["ortogonal a ∇L", 0]);
    else rows.push(["∇L/|∇L|", null], ["−∇L/|∇L|", null], ["ortogonal a ∇L", null]);
    if (u) rows.push(["u escolhido", g[0] * u[0] + g[1] * u[1]]);
    $("#q2-read-cmp").innerHTML = '<table class="ex live"><thead><tr><th>direção</th><th class="n">D<sub>u</sub>L' + pt + "</th></tr></thead><tbody>" +
      rows.map((r) => "<tr><td>" + r[0] + '</td><td class="n">' + (r[1] === null ? '<span class="mk mk-fail">indefinida (∇L = 0)</span>' : L.fmt(r[1], 4)) + "</td></tr>").join("") + "</tbody></table>";
  }

  const LEG = {
    map: '<span class="sw"><i style="border-color:' + L.BLUE + '"></i>u e reta de deslocamento</span><span class="sw"><i style="border-color:' + L.AMBER + '"></i>∇L</span><span class="sw"><i class="dash" style="border-color:' + C.ink + '"></i>curva de nível pelo ponto</span>',
    cut: '<span class="sw"><i style="border-color:' + C.ink + '"></i>g(t) dentro do domínio</span><span class="sw"><i class="dash" style="border-color:' + L.AMBER + '"></i>tangente em t = 0 (inclinação D<sub>u</sub>L)</span>',
    surface: '<span class="sw"><i style="border-color:' + L.BLUE + '"></i>L ao longo da reta</span><span class="sw"><i style="border-color:' + L.AMBER + '"></i>reta tangente, inclinação D<sub>u</sub>L</span>',
    dirs: '<span class="sw"><i style="border-color:' + C.ink + '"></i>D<sub>u</sub>L por direção</span><span class="sw"><i class="area" style="background:' + L.hexA(L.AMBER, 0.2) + ';outline-color:' + L.AMBER + '"></i>aumenta</span><span class="sw"><i class="area"></i>diminui</span><span class="sw"><i style="border-color:' + L.BLUE + '"></i>u atual (círculo)</span>',
  };
  const VIEWS = ["map", "cut", "surface", "dirs"];
  function render() {
    VIEWS.forEach((k) => { $("#q2-p-" + k).hidden = k !== state.view; });
    $$("#q2-view button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === state.view)));
    L.tex($("#q2-formula"), "L(x,y)=x^2+xy+2y^2+10,\\qquad D_uL=\\nabla L\\cdot u=(2a+b)\\,u_1+(a+4b)\\,u_2");
    $("#q2-legend").innerHTML = LEG[state.view];
    reads();
    ({ map: drawMap, cut: drawCut, surface: drawSurface, dirs: drawDirs })[state.view]();
    L.resizeSoon($("#q2-p-" + state.view));
    $("#q2-a").value = +state.a.toFixed(3); $("#q2-b").value = +state.b.toFixed(3);
    $("#q2-v1").value = +state.v1.toFixed(3); $("#q2-v2").value = +state.v2.toFixed(3);
    const th = Math.round(theta());
    $("#q2-th").value = th; $("#q2-th-out").textContent = unit() ? th + "°" : "—";
  }
  function apply(o) {
    state.gradFail = false;
    if (o.view) state.view = o.view;
    if (o.a !== undefined) state.a = parseFloat(o.a);
    if (o.b !== undefined) state.b = parseFloat(o.b);
    if (o.v1 !== undefined) state.v1 = parseFloat(o.v1);
    if (o.v2 !== undefined) state.v2 = parseFloat(o.v2);
    render();
  }
  const clear = L.linkSelect($("#q2 .narr"), apply);
  $$("#q2-view button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ view: b.dataset.view }); }));
  ["a", "b", "v1", "v2"].forEach((k) => $("#q2-" + k).addEventListener("change", (e) => { clear(); state.gradFail = false; state[k] = L.readNum(e.target, state[k]); render(); }));
  $("#q2-th").addEventListener("input", (e) => {
    const t = parseInt(e.target.value, 10) * DEG; state.gradFail = false;
    state.v1 = Math.cos(t); state.v2 = Math.sin(t); render();
  });
  L.presets($("#q2-pt-presets"), [
    { label: "(1, 2)", v: { a: 1, b: 2 } }, { label: "(3, 1)", v: { a: 3, b: 1 } }, { label: "(0, 0)", v: { a: 0, b: 0 } }, { label: "(6, 1)", v: { a: 6, b: 1 } },
  ], (v) => { clear(); apply(v); });
  const G = (sign, rot) => () => {
    const g = grad(state.a, state.b), n = Math.hypot(g[0], g[1]);
    if (n < TOL) { state.gradFail = true; return null; }
    return rot ? { v1: -g[1] / n, v2: g[0] / n } : { v1: sign * g[0] / n, v2: sign * g[1] / n };
  };
  L.presets($("#q2-dir-presets"), [
    { label: "e₁", v: () => ({ v1: 1, v2: 0 }) }, { label: "e₂", v: () => ({ v1: 0, v2: 1 }) },
    { label: "∇L", v: G(1) }, { label: "−∇L", v: G(-1) }, { label: "⊥", v: G(1, true) }, { label: "(3, 4)", v: () => ({ v1: 3, v2: 4 }) },
  ], (fn) => { clear(); const v = fn(); if (v) apply(v); else render(); });
  L.bindPick($("#q2-p-map"), (x, y) => {
    if (state.view !== "map") return;
    clear(); state.gradFail = false; state.a = Math.round(x * 20) / 20; state.b = Math.round(y * 20) / 20; render();
  });
  L.observeResize($("#q2 .stage-plot"), VIEWS.map((k) => $("#q2-p-" + k)));
  render();
})();
