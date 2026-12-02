"""Renderiza HTML do Despert em JPEGs para o Instagram (carrossel ou post único).

Uso:
    python carrosseis/render_html.py carrosseis/01-como-contar-prazo      # carrossel
    python carrosseis/render_html.py postagens/01-inicio-do-prazo         # post de uma imagem

A pasta precisa ter `carrossel.html` (carrossel) ou `post.html` (post único), com seções
`<section class="slide" id="sNN">`. Gera em `<pasta>/out/`:
  - carrossel: slide-NN.jpg, contact-sheet.png e cover-grid.png
  - post: post.jpg (ou post-NN.jpg se o arquivo tiver mais de uma cartela) e cover-grid.png

Formato: 4:5 (1080x1350) é o padrão. Para 1:1 (1080x1080) ou 9:16 (1080x1920), use
`<body class="f-1x1">` ou `<body class="f-9x16">` no HTML; o script lê a classe.

Requer Chrome, Chromium ou Edge e Pillow. As fontes vêm de _brand/fontes (offline).
Variável CHROME_PATH força um navegador específico.
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

LARGURA = 1080
ALTURAS = {"4x5": 1350, "1x1": 1080, "9x16": 1920}
# Em Linux como root (VPS, container) o Chrome exige --no-sandbox.
SEM_SANDBOX = ["--no-sandbox"] if hasattr(os, "geteuid") and os.geteuid() == 0 else []
NAVEGADORES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]
NOMES_PATH = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "msedge"]


def achar_navegador():
    env = os.environ.get("CHROME_PATH")
    if env and os.path.exists(env):
        return env
    for caminho in NAVEGADORES:
        if os.path.exists(caminho):
            return caminho
    for nome in NOMES_PATH:
        achado = shutil.which(nome)
        if achado:
            return achado
    sys.exit("Chrome, Chromium ou Edge não encontrado. Instale um ou defina CHROME_PATH.")


def detectar_formato(texto):
    corpo = re.search(r"<body[^>]*class=\"([^\"]*)\"", texto)
    classes = corpo.group(1).split() if corpo else []
    for chave in ("1x1", "9x16"):
        if f"f-{chave}" in classes:
            return chave
    return "4x5"


def capturar(navegador, url, destino_png, altura):
    perfil = tempfile.mkdtemp(prefix="despert-chrome-")
    try:
        subprocess.run(
            [
                navegador,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                *SEM_SANDBOX,
                f"--user-data-dir={perfil}",
                "--virtual-time-budget=10000",
                f"--window-size={LARGURA},{altura}",
                f"--screenshot={destino_png}",
                url,
            ],
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=120,
        )
    finally:
        shutil.rmtree(perfil, ignore_errors=True)


def montar_folha(arquivos, destino, altura, colunas=4, largura_mini=360):
    altura_mini = round(largura_mini * altura / LARGURA)
    linhas = (len(arquivos) + colunas - 1) // colunas
    folha = Image.new("RGB", (colunas * (largura_mini + 16) + 16, linhas * (altura_mini + 16) + 16), "#dcdcdc")
    for i, arq in enumerate(arquivos):
        mini = Image.open(arq).convert("RGB").resize((largura_mini, altura_mini), Image.LANCZOS)
        x = 16 + (i % colunas) * (largura_mini + 16)
        y = 16 + (i // colunas) * (altura_mini + 16)
        folha.paste(mini, (x, y))
    folha.save(destino)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    pasta = Path(sys.argv[1]).resolve()
    if (pasta / "carrossel.html").exists():
        html, prefixo, eh_post = pasta / "carrossel.html", "slide", False
    elif (pasta / "post.html").exists():
        html, prefixo, eh_post = pasta / "post.html", "post", True
    else:
        sys.exit(f"Não achei carrossel.html nem post.html em {pasta}")

    texto = html.read_text(encoding="utf-8")
    numeros = [int(n) for n in re.findall(r'<section class="slide" id="s(\d+)"', texto)]
    if not numeros:
        sys.exit("Nenhuma seção de slide encontrada.")
    formato = detectar_formato(texto)
    altura = ALTURAS[formato]

    saida = pasta / "out"
    saida.mkdir(exist_ok=True)
    navegador = achar_navegador()
    jpgs = []
    avisos = []

    for n in numeros:
        png = Path(tempfile.gettempdir()) / f"despert-slide-{os.getpid()}-{n:02d}.png"
        url = html.as_uri() + f"?solo={n}"
        capturar(navegador, url, str(png), altura)
        if not png.exists():
            sys.exit(f"Falha ao capturar o slide {n}.")
        img = Image.open(png).convert("RGB")
        if img.size != (LARGURA, altura):
            avisos.append(f"slide {n}: tamanho {img.size}, ajustado para {LARGURA}x{altura}")
            canvas = Image.new("RGB", (LARGURA, altura), "#f8f5ef")
            canvas.paste(img.crop((0, 0, min(img.width, LARGURA), min(img.height, altura))), (0, 0))
            img = canvas
        if eh_post and len(numeros) == 1:
            jpg = saida / "post.jpg"
        else:
            jpg = saida / f"{prefixo}-{n:02d}.jpg"
        img.save(jpg, "JPEG", quality=93, subsampling=0, optimize=True)
        png.unlink(missing_ok=True)
        jpgs.append(jpg)
        print(f"{jpg.name}: {jpg.stat().st_size // 1024} KB")

    if len(jpgs) > 1:
        montar_folha(jpgs, saida / "contact-sheet.png", altura)

    # prévia no grid do perfil (3:4, corta as laterais). Só faz sentido em 4:5.
    if formato == "4x5":
        capa = Image.open(jpgs[0])
        largura_grid = round(altura * 3 / 4)
        corte = (LARGURA - largura_grid) // 2
        capa.crop((corte, 0, corte + largura_grid, altura)).save(saida / "cover-grid.png")

    for aviso in avisos:
        print("aviso: " + aviso)
    print(f"{len(jpgs)} imagem(ns) {LARGURA}x{altura} ({formato.replace('x', ':')}) em {saida}")


if __name__ == "__main__":
    main()
