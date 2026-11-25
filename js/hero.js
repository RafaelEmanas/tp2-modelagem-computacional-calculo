/* Abertura: curvas de nível do custo C(x,y) = (x−2)² + 2(y−3)² + 5 e uma descida pelo gradiente.
   Um único movimento ao carregar: a trajetória é desenhada passo a passo até o mínimo (2, 3).
   Com "reduzir movimento" ativo, a trajetória aparece pronta. */
(function () {
  "use strict";
  const L = window.Lab, C = L.C;
  const div = document.getElementById("hero-plot");
  if (!div || !window.Plotly) return;

  const f = (x, y) => (x - 2) ** 2 + 2 * (y - 3) ** 2 + 5;
  const grad = (x, y) => [2 * (x - 2), 4 * (y - 3)];
  const m = L.grid(f, [0, 6], [0, 6], 121);

  // Descida com passo fixo α = 0,09 a partir de (5,6; 0,5): fatores 0,82 em x e 0,64 em y.
  const path = [[5.6, 0.5]];
  for (let i = 0; i < 40; i++) {
    const p = path[path.length - 1], g = grad(p[0], p[1]);
    if (Math.hypot(g[0], g[1]) < 1e-3) break;
    path.push([p[0] - 0.09 * g[0], p[1] - 0.09 * g[1]]);
  }

  const levels = { start: 5.5, end: 40, size: 2.5 };
  const base = [
    { type: "contour", x: m.x, y: m.y, z: m.z, contours: Object.assign({ coloring: "fill" }, levels), showscale: false, hoverinfo: "skip",
      colorscale: [[0, "#d3ebeb"], [0.35, "#eef4f5"], [1, "#fbfcfc"]], line: { color: L.hexA(C.ink, 0.28), width: 1 } },
  ];
  function pathTraces(n) {
    const pts = path.slice(0, n), last = pts[pts.length - 1], done = n >= path.length;
    const tr = [
      { type: "scatter", mode: "lines+markers", x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), hoverinfo: "skip",
        line: { color: C.ink, width: 2.5 }, marker: { size: 5, color: C.ink } },
      { type: "scatter", mode: "markers", x: [done ? 2 : last[0]], y: [done ? 3 : last[1]], hoverinfo: "skip",
        marker: { size: done ? 15 : 11, color: done ? C.ok : C.ink, line: { color: "#fff", width: 2.5 } } },
    ];
    return tr;
  }
  function arrowFor(n) {
    if (n >= path.length) return [{ x: 2, y: 3, xref: "x", yref: "y", text: "∇C = 0", showarrow: false, xanchor: "left", yanchor: "bottom",
      xshift: 12, yshift: 6, font: { family: '"Bricolage Grotesque", sans-serif', size: 15, color: C.okInk || "#0a6466" } }];
    const p = path[n - 1], g = grad(p[0], p[1]), s = 0.9 / Math.max(1, Math.hypot(g[0], g[1]) / 4);
    return [L.arrow(p[0], p[1], p[0] - s * g[0] / 4, p[1] - s * g[1] / 4, C.ok, 3, 2)];
  }

  const ax = (t) => ({ title: { text: t }, range: [0, 6], dtick: 1, gridcolor: "rgba(20,35,59,.06)", zeroline: false, tickfont: { size: 11 }, fixedrange: true });
  const layout = (n) => ({
    margin: { l: 40, r: 10, t: 6, b: 38 }, paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "#fbfcfc", font: L.font, showlegend: false,
    dragmode: false, hovermode: false, xaxis: Object.assign(ax("x  (paralelismo)"), { constrain: "domain" }),
    yaxis: Object.assign(ax("y  (cache)"), { scaleanchor: "x", scaleratio: 1, constrain: "domain" }), annotations: arrowFor(n),
  });

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = null;
  function draw(n) { Plotly.react(div, base.concat(pathTraces(n)), layout(n), L.cfg2D); }
  function play() {
    clearTimeout(timer);
    if (reduce) { draw(path.length); return; }
    let n = 1;
    draw(n);
    const tick = () => { n++; draw(n); if (n < path.length) timer = setTimeout(tick, n < 4 ? 520 : 260); };
    timer = setTimeout(tick, 700);
  }
  play();
  const btn = document.getElementById("hero-replay");
  if (btn) btn.addEventListener("click", play);
})();
