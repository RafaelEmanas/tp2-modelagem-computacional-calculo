# Cálculo II — Gradiente e otimização

Trabalho de Cálculo II (UFAM, Engenharia de Software) sobre vetor gradiente, derivada direcional, máximos e
mínimos e multiplicadores de Lagrange. O site reúne os modelos interativos e as respostas escritas de cada
questão, inclusive os casos em que o procedimento não pode ser aplicado.

**Integrantes:** Rafael Emanuel, Luiz Nery, Antonio Lucas, Breno Augusto, Caio Martins, Victor Kossmann e Vitor Hugo.

## Como executar

O trabalho roda no navegador (Chrome, Edge ou Firefox), sem instalação e sem internet.

1. **Baixe o repositório.** No GitHub, clique em **Code** → **Download ZIP**.
2. **Extraia o ZIP.**
   - Windows: botão direito no arquivo → **Extrair tudo…** → **Extrair**.
   - Mac: dois cliques no arquivo.
   - Linux: botão direito → **Extrair aqui**.
3. **Abra `index.html`** na pasta extraída. Se ele abrir em outro programa, use botão direito → **Abrir com** →
   navegador.

O `index.html` depende das pastas `css`, `js` e `vendor`. Por isso, abra-o a partir da pasta extraída, e não de
dentro do ZIP.

O relatório está em `Relatorio_Calculo_II.pdf`, na mesma pasta.

### Problemas comuns

| Sintoma | Solução |
|---|---|
| Página sem cores e sem gráficos | O `index.html` foi aberto de dentro do ZIP ou fora da pasta. Extraia o ZIP e abra o arquivo na pasta extraída. |
| Gráficos não aparecem | Abra em outro navegador e verifique se o JavaScript está habilitado. |

## Como usar o site

- O menu no topo leva a cada questão e ao resumo.
- Cada questão tem uma bancada, com gráfico e controles, e as respostas escritas ao lado.
- Clicar em um trecho destacado da resposta, ou em **Ver no gráfico**, mostra aquele caso na bancada.
- Os gráficos 3D giram ao arrastar com o mouse. Nos mapas 2D, um clique escolhe o ponto.
- As cores têm sentido fixo: **verde-azulado**, o procedimento vale; **magenta**, falha ou é inválido;
  **contorno escuro**, advertência. Toda mensagem traz a justificativa matemática.

| Questão | Controles | Falhas explicadas |
|---|---|---|
| 1 | vistas (campo gradiente, superfície, passo curto), ponto (a, b), direção e tamanho do passo | ponto fora do domínio, ∇C = 0 (não normaliza) |
| 2 | vistas (mapa, corte na direção, superfície, todas as direções), ponto (a, b), vetor v ou ângulo θ | v não unitário (normaliza), v = 0, ∇L = 0, reta que sai do domínio |
| 3 | função P ou Q extra, vistas (superfície, curvas de nível, fronteira, convergência), início (x₀, y₀), passo α, tolerância ε | α ≥ 1/2 (não converge), parada numa sela, extremo só na fronteira |
| 4 | vistas (superfície e plano, plano xy, ao longo da restrição, total S), total S, pontos da busca N, ponto (a, b) | ponto fora da restrição, coordenada negativa, S < 0, grade grossa |

## Estrutura

```
index.html                 página do trabalho (respostas e bancadas)
Relatorio_Calculo_II.pdf   relatório
css/, js/                  estilo e modelos interativos (um arquivo por questão em js/)
vendor/                    Plotly, KaTeX e fontes, incluídos para funcionar sem internet
relatorio/                 fonte do relatório (relatorio.html) e figuras
verify.py                  conferência simbólica e numérica com SymPy
```

## Verificação com SymPy (opcional)

`verify.py` confere as conclusões do trabalho e reproduz as rotinas numéricas (busca em grade, subida do
gradiente e busca na restrição). Não é necessário para ver o trabalho.

```bash
python3 -m venv .venv
.venv/bin/pip install sympy
.venv/bin/python verify.py
```

## Atualizar o relatório

Edite `relatorio/relatorio.html`, abra-o no navegador e use **Imprimir → Salvar como PDF** (A4, margens padrão,
"Gráficos de segundo plano" ligado), salvando por cima de `Relatorio_Calculo_II.pdf`. Os nomes dos integrantes
aparecem em `index.html` e em `relatorio/relatorio.html` (`id="meta-integrantes"`); ao alterar, mude nos dois.
