#!/usr/bin/env python3
"""
Confere, com SymPy, as conclusões matemáticas escritas no site (index.html).

Cada linha PASS/FAIL corresponde a uma afirmação do relatório. Este script não gera
gráficos: ele existe para que as respostas não dependam só de "ver que parece certo".
As rotinas numéricas do site (busca em grade, subida do gradiente, busca na restrição)
são reproduzidas aqui em Python puro e comparadas com as respostas analíticas.

Uso:
    python3 -m venv .venv && .venv/bin/pip install sympy
    .venv/bin/python verify.py
"""
import math
import sys

import sympy as sp

x, y, h, k, lam, S = sp.symbols("x y h k lambda S", real=True)
th = sp.symbols("theta", real=True)
Sp = sp.symbols("S", positive=True)

results = []


def check(label, ok):
    results.append(bool(ok))
    print(("PASS  " if ok else "FAIL  ") + label)


def section(title):
    print("\n" + title + "\n" + "-" * len(title))


def grad(f):
    return sp.Matrix([sp.diff(f, x), sp.diff(f, y)])


def hessian(f):
    return sp.hessian(f, (x, y))


def zero(e):
    return sp.simplify(e) == 0


# ======================================================================
section("Questão 1 — vetor gradiente do custo C")
# ======================================================================
C = (x - 2) ** 2 + 2 * (y - 3) ** 2 + 5
gC = grad(C)
check("∇C = (2(x−2), 4(y−3))", zero(gC[0] - 2 * (x - 2)) and zero(gC[1] - 4 * (y - 3)))
crit = sp.solve(list(gC), [x, y], dict=True)
check("∇C = 0 só em (2, 3)", crit == [{x: 2, y: 3}])
check("C(2,3) = 5", C.subs({x: 2, y: 3}) == 5)
HC = hessian(C)
check("Hessiana de C = diag(2, 4), definida positiva", HC == sp.diag(2, 4) and HC.is_positive_definite)
check("(2,3) é mínimo absoluto em [0,6]²: C − 5 = (x−2)² + 2(y−3)² ≥ 0", sp.expand(C - 5 - (x - 2) ** 2 - 2 * (y - 3) ** 2) == 0)
check("∇C(5,1) = (6, −8), |∇C| = 10", list(gC.subs({x: 5, y: 1})) == [6, -8] and gC.subs({x: 5, y: 1}).norm() == 10)
check("∇C(0,0) = (−4, −12)", list(gC.subs({x: 0, y: 0})) == [-4, -12])

# Variação real × previsão linear: como C é quadrático, a diferença é exata.
dC = sp.expand(C.subs({x: x + h, y: y + k}) - C)
lin = gC[0] * h + gC[1] * k
check("ΔC − ∇C·(h,k) = h² + 2k²  (erro de 2ª ordem, sempre ≥ 0)", sp.expand(dC - lin - h**2 - 2 * k**2) == 0)
# tabela do requisito 4: passo de tamanho 0,1 na direção −∇C/|∇C|
for (a, b) in [(5, 1), (0, 0), (4, 5), (2.5, 3)]:
    g = [float(gC[0].subs({x: a, y: b})), float(gC[1].subs({x: a, y: b}))]
    n = math.hypot(*g)
    hh, kk = -0.1 * g[0] / n, -0.1 * g[1] / n
    real = float(C.subs({x: a + hh, y: b + kk}) - C.subs({x: a, y: b}))
    prev = -0.1 * n
    check(f"passo 0,1 em −∇C a partir de ({a},{b}): real {real:.4f}, previsto {prev:.4f}, erro = h²+2k²",
          abs((real - prev) - (hh**2 + 2 * kk**2)) < 1e-12)
check("passo 0,1 a partir de (5,1): previsto −1, real −0,9836",
      abs(float(C.subs({x: 5 - 0.06, y: 1 + 0.08}) - C.subs({x: 5, y: 1})) - (-0.9836)) < 1e-12)

u1, u2 = sp.cos(th), sp.sin(th)
Du = gC[0] * u1 + gC[1] * u2
check("D_u C = |∇C| cos θ entre ∇C e u (desigualdade de Cauchy–Schwarz: |D_u C| ≤ |∇C|)",
      zero(sp.maximum(Du.subs({x: 5, y: 1}), th, sp.Interval(0, 2 * sp.pi)) - 10)
      and zero(sp.minimum(Du.subs({x: 5, y: 1}), th, sp.Interval(0, 2 * sp.pi)) + 10))
check("em (2,3) toda derivada direcional é 0", zero(Du.subs({x: 2, y: 3})))
check("curva de nível C = c: elipse (x−2)²/(c−5) + (y−3)²/((c−5)/2) = 1, semieixos √(c−5) e √((c−5)/2)",
      sp.expand((C - 5) / (sp.Symbol("c") - 5)) == sp.expand((x - 2) ** 2 / (sp.Symbol("c") - 5) + 2 * (y - 3) ** 2 / (sp.Symbol("c") - 5)))
check("máximo de C em [0,6]²: 39, nos cantos (6,0) e (6,6)",
      C.subs({x: 6, y: 0}) == 39 and C.subs({x: 6, y: 6}) == 39 and max(C.subs({x: a, y: b}) for a in (0, 6) for b in (0, 6)) == 39)

# ======================================================================
section("Questão 2 — derivada direcional da latência L")
# ======================================================================
L = x**2 + x * y + 2 * y**2 + 10
gL = grad(L)
check("∇L = (2x + y, x + 4y)", zero(gL[0] - (2 * x + y)) and zero(gL[1] - (x + 4 * y)))
g12 = gL.subs({x: 1, y: 2})
check("∇L(1,2) = (4, 9), |∇L| = √97 ≈ 9,849", list(g12) == [4, 9] and zero(g12.norm() - sp.sqrt(97)))
r2 = sp.sqrt(2)
table = [
    ("e1 = (1,0)", (1, 0), 4),
    ("e2 = (0,1)", (0, 1), 9),
    ("∇L/|∇L|", (4 / sp.sqrt(97), 9 / sp.sqrt(97)), sp.sqrt(97)),
    ("−∇L/|∇L|", (-4 / sp.sqrt(97), -9 / sp.sqrt(97)), -sp.sqrt(97)),
    ("(−9,4)/√97 (ortogonal)", (-9 / sp.sqrt(97), 4 / sp.sqrt(97)), 0),
    ("(1,1)/√2", (1 / r2, 1 / r2), 13 / r2),
    ("(1,−1)/√2", (1 / r2, -1 / r2), -5 / r2),
]
for name, (a, b), expected in table:
    check(f"D_u L(1,2) com u = {name}: {sp.N(expected, 4)}", zero(g12[0] * a + g12[1] * b - expected))
check("v = (3,4) não unitário: ∇L·v = 48 = 5 × 9,6; normalizado dá 9,6",
      g12.dot(sp.Matrix([3, 4])) == 48 and g12.dot(sp.Matrix([3, 4]) / 5) == sp.Rational(48, 5))
t = sp.symbols("t", real=True)
gline = L.subs({x: 1 + 3 * t / 5, y: 2 + 4 * t / 5})
check("inclinação de t ↦ L((1,2) + t u) em t = 0 é D_u L (regra da cadeia)", zero(sp.diff(gline, t).subs(t, 0) - sp.Rational(48, 5)))
check("D_θ L(1,2) = 4 cos θ + 9 sen θ tem máx √97 e mín −√97",
      zero(sp.maximum(4 * sp.cos(th) + 9 * sp.sin(th), th, sp.Interval(0, 2 * sp.pi)) - sp.sqrt(97)))
check("D_u L = 0 em exatamente duas direções opostas (perpendiculares a ∇L)",
      len(sp.solveset(4 * sp.cos(th) + 9 * sp.sin(th), th, sp.Interval.Ropen(0, 2 * sp.pi))) == 2)
check("∇L(0,0) = 0: único ponto crítico, e é o canto do domínio", sp.solve(list(gL), [x, y], dict=True) == [{x: 0, y: 0}])
HL = hessian(L)
check("Hessiana de L = [[2,1],[1,4]], det 7 > 0: L é convexa", HL == sp.Matrix([[2, 1], [1, 4]]) and HL.det() == 7 and HL.is_positive_definite)
check("termo xy: ∂²L/∂x∂y = 1 ≠ 0 (os parâmetros interagem)", sp.diff(L, x, y) == 1)
check("∇L(3,1) = (7, 7)", list(gL.subs({x: 3, y: 1})) == [7, 7])

# ======================================================================
section("Questão 3 — máximos e mínimos do desempenho P")
# ======================================================================
P = 20 - (x - 3) ** 2 - 2 * (y - 2) ** 2
gP = grad(P)
check("∇P = (−2(x−3), −4(y−2))", zero(gP[0] + 2 * (x - 3)) and zero(gP[1] + 4 * (y - 2)))
check("único ponto crítico: (3, 2)", sp.solve(list(gP), [x, y], dict=True) == [{x: 3, y: 2}])
HP = hessian(P)
check("Hessiana = diag(−2, −4); det = 8 > 0 e P_xx = −2 < 0 ⇒ máximo local", HP == sp.diag(-2, -4) and HP.det() == 8 and HP[0, 0] < 0)
check("P(3,2) = 20", P.subs({x: 3, y: 2}) == 20)
edges = {
    "x = 0": (P.subs(x, 0), y, 0, 5), "x = 6": (P.subs(x, 6), y, 0, 5),
    "y = 0": (P.subs(y, 0), x, 0, 6), "y = 5": (P.subs(y, 5), x, 0, 6),
}
expect = {"x = 0": (11, -7), "x = 6": (11, -7), "y = 0": (12, 3), "y = 5": (2, -7)}
for name, (e, v, lo, hi) in edges.items():
    mx = sp.maximum(e, v, sp.Interval(lo, hi))
    mn = sp.minimum(e, v, sp.Interval(lo, hi))
    check(f"fronteira {name}: máx {expect[name][0]}, mín {expect[name][1]}", (mx, mn) == expect[name])
corners = {(0, 0): 3, (6, 0): 3, (0, 5): -7, (6, 5): -7}
check("cantos: P(0,0) = P(6,0) = 3, P(0,5) = P(6,5) = −7", all(P.subs({x: a, y: b}) == v for (a, b), v in corners.items()))
check("máximo absoluto 20 em (3,2) (interior); mínimo absoluto −7 em (0,5) e (6,5) (fronteira)",
      max(max(v[0] for v in expect.values()), 20) == 20 and min(v[1] for v in expect.values()) == -7)

Pf = sp.lambdify((x, y), P)
best = max(((Pf(i * 0.01, j * 0.01), i * 0.01, j * 0.01) for i in range(601) for j in range(501)))
check(f"busca em grade 601×501 (passo 0,01): máx {best[0]:.4f} em ({best[1]:.2f}, {best[2]:.2f})",
      abs(best[0] - 20) < 1e-12 and abs(best[1] - 3) < 1e-9 and abs(best[2] - 2) < 1e-9)
worst = min(((Pf(i * 0.01, j * 0.01), i, j) for i in range(601) for j in range(501)))
check("a mesma grade acha o mínimo −7 num canto da fronteira", abs(worst[0] + 7) < 1e-12 and worst[2] == 500 and worst[1] in (0, 600))


def ascent(f_grad, x0, y0, alpha, eps=1e-6, nmax=500, box=(0, 6, 0, 5)):
    """Subida do gradiente projetada no retângulo; para quando |gradiente projetado| < eps."""
    X, Y = x0, y0
    for n in range(nmax + 1):
        gx, gy = f_grad(X, Y)
        # componente que empurra para fora da caixa num lado ativo não conta
        if (X <= box[0] and gx < 0) or (X >= box[1] and gx > 0):
            gx = 0.0
        if (Y <= box[2] and gy < 0) or (Y >= box[3] and gy > 0):
            gy = 0.0
        if math.hypot(gx, gy) < eps:
            return X, Y, n, True
        X = min(box[1], max(box[0], X + alpha * gx))
        Y = min(box[3], max(box[2], Y + alpha * gy))
    return X, Y, nmax, False


gPf = sp.lambdify((x, y), list(gP))
X, Y, n, ok = ascent(gPf, 0.5, 4.5, 0.1)
check(f"subida, α = 0,1, de (0,5; 4,5): para em {n} iterações perto de (3,2)", ok and abs(X - 3) < 1e-5 and abs(Y - 2) < 1e-5)
X, Y, n, ok = ascent(gPf, 0.5, 4.5, 0.25)
check(f"subida, α = 0,25: y acerta em 1 passo (fator 1 − 4α = 0); para em {n} iterações", ok and abs(Y - 2) < 1e-12)
X, Y, n, ok = ascent(gPf, 0.5, 4.5, 0.5)
check("subida, α = 0,5: y oscila entre 4,5 e −0,5 → projetado (fator 1 − 4α = −1), não converge", not ok)
check("fatores de contração: x_{k+1} − 3 = (1 − 2α)(x_k − 3), y_{k+1} − 2 = (1 − 4α)(y_k − 2); converge sse 0 < α < 1/2",
      zero((x + sp.Symbol("a") * gP[0] - 3) - (1 - 2 * sp.Symbol("a")) * (x - 3))
      and zero((y + sp.Symbol("a") * gP[1] - 2) - (1 - 4 * sp.Symbol("a")) * (y - 2)))

# Exemplo extra (fora do enunciado): ponto de sela.
Q = 20 - (x - 3) ** 2 + 2 * (y - 2) ** 2
HQ = hessian(Q)
check("extra Q: (3,2) é crítico, det H = −8 < 0 ⇒ ponto de sela", sp.solve(list(grad(Q)), [x, y], dict=True) == [{x: 3, y: 2}] and HQ.det() == -8)
check("extra Q: máximo absoluto 38 em (3,5), na fronteira", sp.maximum(Q.subs(y, 5), x, sp.Interval(0, 6)) == 38
      and Q.subs({x: 3, y: 5}) == 38 and Q.subs({x: 3, y: 0}) == 28)
gQf = sp.lambdify((x, y), list(grad(Q)))
X, Y, n, ok = ascent(gQf, 0.5, 2.0, 0.1)
check("extra Q: subida a partir de y = 2 fica presa na sela (3,2) — gradiente zera sem ser máximo", ok and abs(X - 3) < 1e-5 and Y == 2.0)
X, Y, n, ok = ascent(gQf, 0.5, 2.3, 0.1)
check("extra Q: a partir de (0,5; 2,3) vai para a fronteira y = 5 e para em (3,5)", ok and abs(X - 3) < 1e-5 and Y == 5)

# ======================================================================
section("Questão 4 — multiplicadores de Lagrange para E")
# ======================================================================
E = x**2 + 2 * y**2
g = x + y - 12
sol = sp.solve([sp.diff(E, x) - lam * sp.diff(g, x), sp.diff(E, y) - lam * sp.diff(g, y), g], [x, y, lam], dict=True)
check("∇E = λ∇g, g = 0 ⇒ x = 8, y = 4, λ = 16", sol == [{x: 8, y: 4, lam: 16}])
check("E(8,4) = 96", E.subs({x: 8, y: 4}) == 96)
phi = E.subs(y, 12 - x)
check("na restrição, φ(x) = E(x, 12 − x) = 3x² − 48x + 288", sp.expand(phi - (3 * x**2 - 48 * x + 288)) == 0)
check("φ'(x) = 6x − 48 = 0 ⇒ x = 8; φ'' = 6 > 0 (mínimo)", sp.solve(sp.diff(phi, x), x) == [8] and sp.diff(phi, x, 2) == 6)
check("extremos admissíveis: E(0,12) = 288 e E(12,0) = 144 (maiores que 96)", E.subs({x: 0, y: 12}) == 288 and E.subs({x: 12, y: 0}) == 144)
check("mínimo sem restrição: (0,0), E = 0, mas g(0,0) = −12 ≠ 0 (inadmissível)", sp.solve(list(grad(E)), [x, y], dict=True) == [{x: 0, y: 0}] and g.subs({x: 0, y: 0}) == -12)
check("no ótimo ∇E(8,4) = (16,16) = 16·∇g: curva de nível tangente à reta", list(grad(E).subs({x: 8, y: 4})) == [16, 16])
check("curva de nível E = 96 encosta na reta só em (8,4) (raiz dupla)",
      sp.solve(sp.Eq(E.subs(y, 12 - x), 96), x) == [8])

gS = x + y - Sp
solS = sp.solve([2 * x - lam, 4 * y - lam, gS], [x, y, lam], dict=True)[0]
check("total S: x* = 2S/3, y* = S/3, λ = 4S/3", zero(solS[x] - 2 * Sp / 3) and zero(solS[y] - Sp / 3) and zero(solS[lam] - 4 * Sp / 3))
Estar = sp.simplify(E.subs({x: solS[x], y: solS[y]}))
check("custo mínimo E*(S) = 2S²/3", zero(Estar - 2 * Sp**2 / 3))
check("dE*/dS = 4S/3 = λ (custo marginal de uma unidade a mais)", zero(sp.diff(Estar, Sp) - solS[lam]))
check("S = 18: x* = 12, y* = 6, E* = 216", Estar.subs(Sp, 18) == 216 and solS[x].subs(Sp, 18) == 12)

Ef = lambda X: X**2 + 2 * (12 - X) ** 2
N = 1201
bestE = min((Ef(12 * i / (N - 1)), 12 * i / (N - 1)) for i in range(N))
check(f"busca em grade na restrição (N = {N}): mín {bestE[0]:.4f} em x = {bestE[1]:.3f}", abs(bestE[0] - 96) < 1e-9 and abs(bestE[1] - 8) < 1e-9)
a_, b_ = 0.0, 12.0
rho = (math.sqrt(5) - 1) / 2
for _ in range(60):
    c_, d_ = b_ - rho * (b_ - a_), a_ + rho * (b_ - a_)
    if Ef(c_) < Ef(d_):
        b_ = d_
    else:
        a_ = c_
# perto do mínimo φ é plana: diferenças de 3·dx² somem no arredondamento, então a precisão útil é ~1e-6
check("seção áurea em [0,12] converge para x = 8", abs((a_ + b_) / 2 - 8) < 1e-6)

# ----------------------------------------------------------------------
print("\n" + "=" * 40)
print(f"{sum(results)} de {len(results)} verificações passaram")
sys.exit(0 if all(results) else 1)
