/* Questão 1 — Vetor gradiente do custo C(x,y) = (x−2)² + 2(y−3)² + 5 em [0,6]². */
(function () {
  "use strict";
  const L = window.Lab, C = L.C;
  const root = document.getElementById("q1");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  const DEG = Math.PI / 180, TOL = 1e-9;

  const f = (x, y) => (x - 2) ** 2 + 2 * (y - 3) ** 2 + 5;
  const grad = (x, y) => [2 * (x - 2), 4 * (y - 3)];
  const inDom = (x, y) => x >= -1e-12 && x <= 6 + 1e-12 && y >= -1e-12 && y <= 6 + 1e-12;
  const m = L.grid(f, [0, 6], [0, 6], 61);

  const state = { view: "field", a: 5, b: 1, dir: "down", h: 0.1, phi: 90 };

  // Direção unitária do passo, ou null quando ela não existe (gradiente nulo).
  function stepDir() {
    if (state.dir === "free") return [Math.cos(state.phi * DEG), Math.sin(state.phi * DEG)];
    const g = grad(state.a, state.b), n = Math.hypot(g[0], g[1]);
    if (n < TOL) return null;
    const s = state.dir === "down" ? -1 : 1;
    return [s * g[0] / n, s * g[1] / n];
  }

  const domainBox = { type: "scatter", mode: "lines", x: [0, 6, 6, 0, 0], y: [0, 0, 6, 6, 0], line: { color: C.ink, width: 1.5 }, hoverinfo: "skip" };
  const minMark = { type: "scatter", mode: "markers", x: [2], y: [3], marker: { size: 11, color: C.ok, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" };
  function pointMark(ok) {
    return { type: "scatter", mode: "markers", x: [state.a], y: [state.b], hoverinfo: "skip",
      marker: ok ? { size: 13, color: C.ink, line: { color: "#fff", width: 2.5 } } : { size: 15, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2.5 } } };
  }
  function mapLayout(extra) {
    const ax = (t, r) => ({ title: { text: t }, range: r, dtick: 1, gridcolor: "rgba(20,35,59,.06)", zeroline: false, tickfont: { size: 11 }, fixedrange: true });
    return L.base2D(Object.assign({
      xaxis: Object.assign(ax("x (paralelismo)", [-0.4, 7.4]), { constrain: "domain" }),
      yaxis: Object.assign(ax("y (cache)", [-0.4, 6.4]), { scaleanchor: "x", scaleratio: 1, constrain: "domain" }),
      plot_bgcolor: "#fbfcfc",
    }, extra));
  }
  const contour = { type: "contour", x: m.x, y: m.y, z: m.z, showscale: false, hoverinfo: "skip",
    contours: { coloring: "lines", start: 6, end: 39, size: 3, showlabels: true, labelfont: { size: 10, color: C.ink2 } },
    colorscale: [[0, L.hexA(C.ink2, 0.75)], [1, L.hexA(C.ink2, 0.75)]], line: { width: 1 } };

  // Campo de gradientes numa malha de passo 0,5 (escala única, para comparar tamanhos).
  const SC = 0.04, field = [];
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
    const x = i * 0.5, y = j * 0.5, g = grad(x, y);
    field.push([x, y, SC * g[0], SC * g[1]]);
  }
  const fieldTr = L.quiver(field, L.hexA(C.AMBER || L.AMBER, 0.75), 1.4, 6);

  function drawField() {
    const ok = inDom(state.a, state.b), g = grad(state.a, state.b), n = Math.hypot(g[0], g[1]);
    const tr = [contour, domainBox].concat(fieldTr, [minMark]);
    const ann = [];
    if (ok && n > TOL) {
      const s = 1.1 / n; // seta do ponto escolhido: comprimento fixo 1,1 para ser visível
      tr.push.apply(tr, L.quiver([[state.a, state.b, s * g[0], s * g[1]]], L.AMBER, 3.5, 13));
      tr.push.apply(tr, L.quiver([[state.a, state.b, -s * g[0], -s * g[1]]], C.ok, 3.5, 13));
      ann.push({ x: state.a + s * g[0], y: state.b + s * g[1], text: "∇C", showarrow: false, xshift: 14 * Math.sign(g[0] || 1), font: { size: 13, color: L.AMBER } });
      ann.push({ x: state.a - s * g[0], y: state.b - s * g[1], text: "−∇C", showarrow: false, xshift: -16 * Math.sign(g[0] || 1), font: { size: 13, color: C.ok } });
    }
    tr.push(pointMark(ok));
    Plotly.react($("#q1-p-field"), tr, mapLayout({ annotations: ann }), L.cfg2D);
  }

  function drawSurface() {
    const ok = inDom(state.a, state.b), g = grad(state.a, state.b), n = Math.hypot(g[0], g[1]);
    const tr = [{ type: "surface", x: m.x, y: m.y, z: m.z, colorscale: L.CS, cmin: 5, cmax: 39, showscale: false, opacity: 0.9,
      contours: { z: { show: true, start: 6, end: 39, size: 3, color: "rgba(255,255,255,.45)" } },
      lighting: { ambient: 0.8, diffuse: 0.5, specular: 0.08, roughness: 0.8 }, hoverinfo: "skip" }];
    // domínio no chão
    tr.push({ type: "scatter3d", mode: "lines", x: [0, 6, 6, 0, 0], y: [0, 0, 6, 6, 0], z: [0, 0, 0, 0, 0], line: { color: C.ink, width: 3 }, hoverinfo: "skip" });
    if (ok) {
      const z = f(state.a, state.b);
      tr.push({ type: "scatter3d", mode: "lines", x: [state.a, state.a], y: [state.b, state.b], z: [0, z], line: { color: C.ink2, width: 3, dash: "dot" }, hoverinfo: "skip" });
      if (n > TOL) {
        const u = [g[0] / n, g[1] / n], s = 2.2;
        tr.push.apply(tr, L.arrow3([state.a, state.b, 0], [s * u[0], s * u[1], 0], L.AMBER));
        tr.push.apply(tr, L.arrow3([state.a, state.b, 0], [-s * u[0], -s * u[1], 0], C.ok));
        // subida mais íngreme sobre a superfície: (u, |∇C|) — inclinação |∇C| por unidade horizontal
        tr.push.apply(tr, L.arrow3([state.a, state.b, z], [1.2 * u[0], 1.2 * u[1], 1.2 * n], C.ink, 8));
      }
      tr.push({ type: "scatter3d", mode: "markers", x: [state.a], y: [state.b], z: [z], marker: { size: 6, color: C.ink, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    } else {
      tr.push({ type: "scatter3d", mode: "markers", x: [L.clamp(state.a, -1, 8)], y: [L.clamp(state.b, -1, 8)], z: [0], marker: { size: 7, color: C.fail, symbol: "diamond", line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    }
    tr.push({ type: "scatter3d", mode: "markers", x: [2], y: [3], z: [5], marker: { size: 6, color: C.ok, line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    Plotly.react($("#q1-p-surface"), tr, {
      margin: { l: 0, r: 0, t: 0, b: 0 }, paper_bgcolor: "rgba(0,0,0,0)", font: L.font, showlegend: false, uirevision: "q1",
      scene: { xaxis: L.ax3("x", [-0.5, 7]), yaxis: L.ax3("y", [-0.5, 7]), zaxis: L.ax3("C", [0, 40]), aspectmode: "manual",
               aspectratio: { x: 1, y: 1, z: 0.75 }, camera: { eye: { x: 1.2, y: -1.25, z: 0.7 } } },
    }, L.cfg3D);
  }

  function drawStep() {
    const d = stepDir(), g = grad(state.a, state.b), tr = [];
    if (d) {
      const D = g[0] * d[0] + g[1] * d[1], q = d[0] * d[0] + 2 * d[1] * d[1], hs = L.linspace(0, 1, 101);
      tr.push({ type: "scatter", mode: "lines", x: hs, y: hs.map((h) => D * h), line: { color: L.AMBER, width: 3, dash: "dash" }, hoverinfo: "skip" });
      tr.push({ type: "scatter", mode: "lines", x: hs, y: hs.map((h) => D * h + q * h * h), line: { color: C.ink, width: 3.5 }, hoverinfo: "skip" });
      tr.push({ type: "scatter", mode: "lines", x: [state.h, state.h], y: [D * state.h, D * state.h + q * state.h * state.h], line: { color: C.fail, width: 3 }, hoverinfo: "skip" });
      tr.push({ type: "scatter", mode: "markers", x: [state.h, state.h], y: [D * state.h, D * state.h + q * state.h * state.h],
        marker: { size: [9, 11], color: [L.AMBER, C.ink], line: { color: "#fff", width: 2 } }, hoverinfo: "skip" });
    }
    Plotly.react($("#q1-p-step"), tr, L.base2D({
      xaxis: { title: { text: "tamanho do passo h" }, range: [0, 1.02], gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      yaxis: { title: { text: "variação do custo ΔC" }, gridcolor: "rgba(20,35,59,.08)", zerolinecolor: C.ink2, fixedrange: true },
      annotations: d ? [] : [{ x: 0.5, y: 0.5, xref: "paper", yref: "paper", showarrow: false, text: "Sem direção do gradiente neste ponto: escolha “ângulo φ”.", font: { size: 14, color: C.fail } }],
    }), L.cfg2D);
  }

  const n4 = (v) => L.fmt(v, 4), t3 = (v) => L.texNum(v, 3);
  function reads() {
    const a = state.a, b = state.b, g = grad(a, b), n = Math.hypot(g[0], g[1]);
    const pt = "(" + L.fmt(a, 2) + "; " + L.fmt(b, 2) + ")";
    let html;
    if (!inDom(a, b)) {
      const bad = a < 0 || a > 6 ? "a = " + L.fmt(a, 2) : "b = " + L.fmt(b, 2);
      html = L.why("fail", "Ponto fora do domínio", bad + " está fora de [0, 6]. O domínio representa as configurações que o hardware permite; a fórmula até produz um número ali, mas ele não descreve o sistema, então o gradiente não é calculado.");
    } else if (n < TOL) {
      html = L.why("fail", "Não é possível normalizar ∇C", "∇C" + pt + " = (0, 0) e |∇C| = 0: u = ∇C/|∇C| seria 0/0, e não existe vetor unitário paralelo ao vetor nulo. Aqui D<sub>u</sub>C = 0 em toda direção.") +
        "<br>" + L.why("ok", "Mínimo absoluto, C = 5", "A Hessiana diag(2, 4) é definida positiva e C − 5 = (x−2)² + 2(y−3)² ≥ 0.");
    } else {
      html = '<div class="math">' + L.texHTML("C" + "=" + t3(f(a, b)) + ",\\quad \\nabla C=(" + t3(g[0]) + ",\\," + t3(g[1]) + "),\\quad |\\nabla C|=" + t3(n)) + "</div>" +
        L.why("ok", "Maior crescimento: u = ∇C/|∇C| = (" + L.fmt(g[0] / n, 3) + "; " + L.fmt(g[1] / n, 3) + ")", "taxa " + L.fmt(n, 3) + " por unidade. A direção −u tem a maior queda, " + L.fmt(-n, 3) + ".");
    }
    $("#q1-read-point").innerHTML = html;

    const d = stepDir();
    let s;
    if (!inDom(a, b)) s = "";
    else if (!d) s = L.why("fail", "Passo pelo gradiente indisponível", "com ∇C = 0 as direções ±∇C não existem. Escolha “ângulo φ”: qualquer passo aumenta o custo, pois ΔC = Δx² + 2Δy² > 0.");
    else {
      const dx = state.h * d[0], dy = state.h * d[1], prev = g[0] * dx + g[1] * dy, real = f(a + dx, b + dy) - f(a, b), err = real - prev;
      const rel = Math.abs(prev) >= 0.02 * state.h * Math.hypot(g[0], g[1]) ? " (" + L.fmt(100 * Math.abs(err / prev), 1) + "% da previsão)" : "";
      s = "Passo h = " + L.fmt(state.h, 2) + ", Δ = (" + L.fmt(dx, 4) + "; " + L.fmt(dy, 4) + "): previsto ∇C·Δ = <b>" + n4(prev) + "</b>, real ΔC = <b>" + n4(real) +
        "</b>, erro Δx² + 2Δy² = " + n4(err) + rel + ".";
      if (!inDom(a + dx, b + dy)) s += "<br>" + L.why("warn", "O passo sai do domínio", "o ponto (" + L.fmt(a + dx, 3) + "; " + L.fmt(b + dy, 3) + ") não é uma configuração válida; o valor real é só da fórmula.");
      else if (Math.abs(prev) < 0.02 * state.h * Math.hypot(g[0], g[1])) s += "<br>" + L.why("warn", "Previsão quase nula", "o passo é perpendicular ao gradiente (tangente à curva de nível); a variação real vem toda do termo de 2ª ordem.");
    }
    $("#q1-read-step").innerHTML = s;
    $("#q1-read-step").hidden = state.view !== "step";
  }

  const LEG = {
    field: '<span class="sw"><i style="border-color:' + L.AMBER + '"></i>∇C (aponta para custo maior)</span><span class="sw"><i></i>−∇C no ponto</span><span class="sw"><i style="border-color:' + C.ink2 + ';border-top-width:1px"></i>curvas de nível</span>',
    surface: '<span class="sw"><i style="border-color:' + L.AMBER + '"></i>∇C no chão</span><span class="sw"><i></i>−∇C no chão</span><span class="sw"><i style="border-color:' + C.ink + '"></i>subida mais íngreme na superfície</span>',
    step: '<span class="sw"><i class="dash" style="border-color:' + L.AMBER + '"></i>previsão ∇C·Δ</span><span class="sw"><i style="border-color:' + C.ink + '"></i>variação real ΔC</span><span class="sw"><i class="fail"></i>erro no passo atual</span>',
  };
  const VIEWS = ["field", "surface", "step"];
  function render() {
    VIEWS.forEach((k) => { $("#q1-p-" + k).hidden = k !== state.view; });
    $$("#q1-view button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === state.view)));
    $$("#q1-dir button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.dir === state.dir)));
    L.tex($("#q1-formula"), "C(x,y)=(x-2)^2+2(y-3)^2+5,\\qquad \\nabla C=\\big(2(x-2),\\,4(y-3)\\big)");
    $("#q1-legend").innerHTML = LEG[state.view];
    reads();
    ({ field: drawField, surface: drawSurface, step: drawStep })[state.view]();
    L.resizeSoon($("#q1-p-" + state.view));
    $("#q1-a").value = +state.a.toFixed(3); $("#q1-b").value = +state.b.toFixed(3);
    $("#q1-h").value = state.h; $("#q1-h-out").textContent = L.fmt(state.h, 2);
    $("#q1-phi").value = Math.round(state.phi); $("#q1-phi-out").textContent = L.fmt(state.phi, 1) + "°";
    $("#q1-phi-row").style.opacity = state.dir === "free" ? 1 : 0.45;
  }
  function apply(o) {
    if (o.view) state.view = o.view;
    if (o.a !== undefined) state.a = parseFloat(o.a);
    if (o.b !== undefined) state.b = parseFloat(o.b);
    if (o.dir) state.dir = o.dir;
    if (o.h !== undefined) state.h = parseFloat(o.h);
    if (o.phi !== undefined) state.phi = parseFloat(o.phi);
    render();
  }
  const clear = L.linkSelect($("#q1 .narr"), apply);
  $$("#q1-view button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ view: b.dataset.view }); }));
  $$("#q1-dir button").forEach((b) => b.addEventListener("click", () => { clear(); apply({ dir: b.dataset.dir }); }));
  ["a", "b"].forEach((k) => $("#q1-" + k).addEventListener("change", (e) => { clear(); state[k] = L.readNum(e.target, state[k]); render(); }));
  $("#q1-h").addEventListener("input", (e) => { state.h = parseFloat(e.target.value); render(); });
  $("#q1-phi").addEventListener("input", (e) => { state.phi = parseInt(e.target.value, 10); if (state.dir !== "free") state.dir = "free"; render(); });
  L.presets($("#q1-pt-presets"), [
    { label: "(5, 1)", v: { a: 5, b: 1 } }, { label: "(0, 0)", v: { a: 0, b: 0 } }, { label: "(4, 5)", v: { a: 4, b: 5 } },
    { label: "(2, 3)", v: { a: 2, b: 3 } }, { label: "(7, 2)", v: { a: 7, b: 2 } },
  ], (v) => { clear(); apply(v); });
  L.bindPick($("#q1-p-field"), (x, y) => {
    if (state.view !== "field") return;
    clear(); state.a = Math.round(x * 20) / 20; state.b = Math.round(y * 20) / 20; render();
  });
  L.observeResize($("#q1 .stage-plot"), VIEWS.map((k) => $("#q1-p-" + k)));
  render();
})();
