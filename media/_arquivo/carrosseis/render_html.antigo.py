"""Renderiza um carrossel HTML do Despert em JPEGs 1080x1350 (Instagram).

Uso:
    python carrosseis/render_html.py carrosseis/01-como-contar-prazo

A pasta precisa ter `carrossel.html` com seções `<section class="slide" id="sNN">`.
Gera em `<pasta>/out/`: slide-NN.jpg, contact-sheet.png e cover-grid.png.
Requer Chrome ou Edge e Pillow. Usa a rede para carregar as fontes do Google Fonts.
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

LARGURA, ALTURA = 1080, 1350
NAVEGADORES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]


def achar_navegador():
    for caminho in NAVEGADORES:
        if os.path.exists(caminho):
            return caminho
    sys.exit("Chrome ou Edge não encontrado.")


def capturar(navegador, url, destino_png):
    perfil = tempfile.mkdtemp(prefix="despert-chrome-")
    try:
        subprocess.run(
            [
                navegador,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                f"--user-data-dir={perfil}",
                "--virtual-time-budget=10000",
                f"--window-size={LARGURA},{ALTURA}",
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


def montar_folha(arquivos, destino, colunas=4, largura_mini=360):
    altura_mini = round(largura_mini * ALTURA / LARGURA)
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
    html = pasta / "carrossel.html"
    if not html.exists():
        sys.exit(f"Não achei {html}")

    texto = html.read_text(encoding="utf-8")
    numeros = [int(n) for n in re.findall(r'<section class="slide" id="s(\d+)"', texto)]
    if not numeros:
        sys.exit("Nenhuma seção de slide encontrada.")

    saida = pasta / "out"
    saida.mkdir(exist_ok=True)
    navegador = achar_navegador()
    jpgs = []
    avisos = []

    for n in numeros:
        png = Path(tempfile.gettempdir()) / f"despert-slide-{os.getpid()}-{n:02d}.png"
        url = html.as_uri() + f"?solo={n}"
        capturar(navegador, url, str(png))
        if not png.exists():
            sys.exit(f"Falha ao capturar o slide {n}.")
        img = Image.open(png).convert("RGB")
        if img.size != (LARGURA, ALTURA):
            avisos.append(f"slide {n}: tamanho {img.size}, ajustado para {LARGURA}x{ALTURA}")
            canvas = Image.new("RGB", (LARGURA, ALTURA), "#f8f5ef")
            canvas.paste(img.crop((0, 0, min(img.width, LARGURA), min(img.height, ALTURA))), (0, 0))
            img = canvas
        jpg = saida / f"slide-{n:02d}.jpg"
        img.save(jpg, "JPEG", quality=93, subsampling=0, optimize=True)
        png.unlink(missing_ok=True)
        jpgs.append(jpg)
        print(f"slide {n:02d}: {jpg.stat().st_size // 1024} KB")

    montar_folha(jpgs, saida / "contact-sheet.png")

    # prévia da capa no grid do perfil (3:4, corta as laterais)
    capa = Image.open(jpgs[0])
    largura_grid = round(ALTURA * 3 / 4)
    corte = (LARGURA - largura_grid) // 2
    capa.crop((corte, 0, corte + largura_grid, ALTURA)).save(saida / "cover-grid.png")

    for aviso in avisos:
        print("aviso: " + aviso)
    print(f"{len(jpgs)} slides em {saida}")


if __name__ == "__main__":
    main()
