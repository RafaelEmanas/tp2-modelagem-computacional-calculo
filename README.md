# Cálculo II — Gradiente e otimização

Trabalho de Cálculo II (UFAM, Engenharia de Software): vetor gradiente, derivada direcional, máximos e mínimos,
multiplicadores de Lagrange. O site mostra os modelos interativos e as respostas escritas, inclusive os casos em
que cada procedimento não pode ser aplicado; `verify.py` confere a matemática com SymPy.

## Dados da equipe

Integrantes: Rafael Emanuel, Luiz Nery, Antonio Lucas,
Breno Augusto, Caio Martins, Victor Kossmann e Vitor Hugo. Estão na abertura de `index.html` e no topo de
`relatorio/relatorio.html` (`id="meta-integrantes"`). Se mudar algo, altere os dois e gere o PDF de novo.

## Como abrir o trabalho (passo a passo, sem precisar saber programar)

Você só precisa de um computador com internet para **baixar** os arquivos e de um navegador (Chrome, Edge
ou Firefox). Depois de baixado, o trabalho funciona **sem internet** e não exige instalar nada.

> **Importante:** o trabalho é formado por várias pastas e arquivos que dependem uns dos outros.
> É preciso baixar **o repositório inteiro** e só depois abrir o `index.html`. Se você abrir só o
> `index.html` solto, ou de dentro do arquivo ZIP, a página aparece sem cores, sem formatação e sem gráficos.

**1. Baixar tudo.**
Na página do repositório no GitHub, clique no botão verde **Code** e depois em **Download ZIP**.
Um arquivo ZIP com o nome do repositório será salvo, normalmente na pasta *Downloads*.

**2. Extrair o ZIP.**
- **Windows:** clique com o botão direito no arquivo ZIP e escolha **Extrair tudo…** e depois **Extrair**.
  (Não basta dar dois cliques no ZIP: isso apenas "espia" o conteúdo e a página não funcionará.)
- **Mac:** dê dois cliques no ZIP. Uma pasta com o mesmo nome aparece ao lado dele.
- **Linux:** clique com o botão direito e escolha **Extrair aqui**.

**3. Abrir a pasta extraída.**
Entre na pasta nova. Dentro dela você verá `index.html`, `Relatorio_Calculo_II.pdf`, `README.md` e as pastas `css`, `js`, `vendor` e `relatorio`.
**Não mova nem apague nada.** Todos esses itens precisam ficar juntos.

**4. Abrir o trabalho.**
Dê dois cliques em **`index.html`**. O trabalho abre no navegador, na primeira tela ("Para onde o custo desce").
Se abrir em outro programa, clique com o botão direito em `index.html`, escolha **Abrir com** e depois **Chrome**,
**Edge** ou **Firefox**.

**5. Navegar.**
- Use o menu no topo (**Questão 1, 2, 3, 4** e **Resumo**) ou role a página.
- Cada questão tem, à esquerda ou acima, uma **bancada** com o gráfico e os controles (botões, campos de número
  e barras deslizantes) e, ao lado, as respostas escritas.
- Os gráficos 3D podem ser girados arrastando com o mouse. Nos mapas 2D, clicar escolhe o ponto.
- Clicar em um trecho destacado do texto, ou em **Ver no gráfico**, mostra aquele caso na bancada.

**6. Ler o relatório em PDF (opcional).**
Na pasta extraída, ao lado do `index.html`, dê dois cliques em `Relatorio_Calculo_II.pdf`.

### Se algo não funcionar

| O que você vê | O que fazer |
|---|---|
| A página abre sem cores, com texto simples e sem gráficos | Os arquivos não foram extraídos, ou o `index.html` foi tirado da pasta. Refaça os passos 2 a 4 e abra o `index.html` que está **dentro da pasta extraída**. |
| Os gráficos não aparecem ou a página fica em branco | Abra o mesmo `index.html` em outro navegador (Chrome ou Edge) e confirme que o JavaScript não está bloqueado. |
| O botão **Download ZIP** não aparece | Confirme que está na página inicial do repositório (não em um arquivo dentro dele) e clique no botão verde **Code**. |

## Para quem é da área (opcional)

**Servidor local.** Se algum navegador bloquear arquivos locais, rode `python3 -m http.server` na pasta do
projeto e abra `http://localhost:8000`. Os scripts são clássicos (sem módulos ES) e Plotly, KaTeX e as fontes
estão em `vendor/`, então normalmente isso não é necessário.

**Verificação matemática.** Confere, com SymPy, as conclusões escritas no site e reproduz as rotinas numéricas
(busca em grade, subida do gradiente, busca na restrição e seção áurea). Não é preciso para ver o trabalho:

```bash
python3 -m venv .venv
.venv/bin/pip install sympy
.venv/bin/python verify.py
```

Cada linha PASS corresponde a uma afirmação do relatório. O script termina com código 0 quando tudo passa
(68 verificações).

## Como usar o site

- Cada questão tem uma bancada (gráfico e controles) e as respostas ao lado.
- **Clique em um trecho de resposta** (ou em "Ver no gráfico") para mostrá-lo na bancada. Rolar a página não muda o gráfico.
- Cor tem sentido fixo: **verde-azulado** = o procedimento vale; **magenta** = falha ou é inválido;
  **contorno escuro** = advertência (o cálculo roda, com uma ressalva). Toda mensagem traz a justificativa matemática.

| Questão | Controles principais | Falhas que o programa explica |
|---|---|---|
| 1 | vistas (campo gradiente, superfície, passo curto), ponto (a, b) clicável, direção e tamanho do passo | ponto fora do domínio, ∇C = 0 (não normaliza) |
| 2 | vistas (mapa, corte na direção, superfície, todas as direções), ponto (a, b), vetor v ou ângulo θ | v não unitário (normaliza), v = 0, ∇L = 0, reta que sai do domínio |
| 3 | função P ou Q extra, vistas (superfície, curvas de nível, fronteira, convergência), início (x₀, y₀), passo α, tolerância ε | α ≥ 1/2 (não converge), parada numa sela, extremo só na fronteira |
| 4 | vistas (superfície e plano, plano xy, ao longo da restrição, total S), total S, pontos da busca N, ponto (a, b) | ponto fora da restrição, coordenada negativa, S < 0, grade grossa |

## Estrutura

```
index.html        página única (texto das respostas + bancadas)
Relatorio_Calculo_II.pdf  relatório em PDF
css/style.css     visual
js/core.js        utilidades (cores, KaTeX, seleção de trechos, setas, chips de status)
js/hero.js        abertura (descida pelo gradiente)
js/q1.js … q4.js  um modelo por questão
verify.py         conferência simbólica e numérica (SymPy)
relatorio/        página-fonte do relatório e as figuras
vendor/           Plotly, KaTeX e fontes locais
```

## Relatório (PDF)

`Relatorio_Calculo_II.pdf`, na raiz, é o relatório curto (6 páginas): cálculos analíticos, interpretação, testes e
capturas dos modelos de cada questão. Ele é gerado a partir de `relatorio/relatorio.html`, que usa as figuras de
`relatorio/img/` (capturas do site em estados escolhidos: campo gradiente, passo curto, corte na direção,
derivada por direção, subida que converge e que oscila, fronteira, sela, plano da restrição, tangência e busca).

Para atualizar: edite `relatorio/relatorio.html`, abra o arquivo no navegador e use Imprimir → Salvar como PDF
(papel A4, margens padrão, "Gráficos de segundo plano" ligado para manter as cores), salvando por cima de
`Relatorio_Calculo_II.pdf` na raiz do projeto.
