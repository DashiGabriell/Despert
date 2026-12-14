"""Captura as telas do app Despert com dados de exemplo (a "vitrine" em web/vitrine/).

As telas são as do próprio app (mesmos componentes e CSS), renderizadas com dados fictícios
e relógio fixo em 16/11/2026, 10:24 — por isso saem idênticas a cada execução.

Uso (da raiz do repositório):
    cd web && npm run vitrine:build && cd ..
    python media/_capturas-app/capturar_telas.py              # todas
    python media/_capturas-app/capturar_telas.py agenda email # só algumas
    python media/_capturas-app/capturar_telas.py --selo       # com a etiqueta "Dados de exemplo"

Saída: media/_capturas-app/telas/<nome>-desktop.png (1440x900 @2x) e <nome>-mobile.png
(390x844 @3x). Requer Chrome, Chromium ou Edge (CHROME_PATH força um específico).
"""
import functools
import http.server
import os
import subprocess
import sys
import threading
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "carrosseis"))
from render_html import SEM_SANDBOX, achar_navegador  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
DIST = RAIZ / "web" / "dist-vitrine"
SAIDA = Path(__file__).resolve().parent / "telas"

DESKTOP = (1440, 900, 2)
MOBILE = (390, 844, 3)
TELAS = {
    "prazos": ("tela=/prazos", [DESKTOP, MOBILE]),
    "prazo-detalhe": ("tela=/prazos&abrir=p1", [DESKTOP, MOBILE]),
    "prazo-conferir": ("tela=/prazos&abrir=p6", [DESKTOP, MOBILE]),
    "agenda": ("tela=/agenda", [DESKTOP, MOBILE]),
    "monitoramento": ("tela=/monitoramento", [DESKTOP, MOBILE]),
    "historico": ("tela=/historico", [DESKTOP, MOBILE]),
    "configuracoes": ("tela=/configuracoes", [DESKTOP]),
    "email": ("tela=email", [DESKTOP, MOBILE]),
}


class Silencioso(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def servir():
    manipulador = functools.partial(Silencioso, directory=str(DIST))
    servidor = http.server.ThreadingHTTPServer(("127.0.0.1", 0), manipulador)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    return servidor


def capturar(chrome, base, consulta, destino, largura, altura, escala):
    # O Chrome headless não abre janela mais estreita que ~500 px (no Windows a tela de
    # celular sairia cortada): a tela estreita vai num iframe do tamanho certo e é recortada.
    estreita = largura < 600
    url = f"{base}/?{consulta}"
    janela = (largura, altura)
    if estreita:
        moldura = DIST / "moldura.html"
        moldura.write_text(
            f'<!doctype html><body style="margin:0"><iframe src="/?{consulta.replace("&", "&amp;")}" '
            f'style="display:block;border:0;width:{largura}px;height:{altura}px"></iframe>',
            encoding="utf-8",
        )
        url = f"{base}/moldura.html"
        janela = (600, altura + 160)
    comando = [
        chrome, "--headless=new", *SEM_SANDBOX, "--hide-scrollbars", "--lang=pt-BR",
        f"--window-size={janela[0]},{janela[1]}", f"--force-device-scale-factor={escala}",
        "--virtual-time-budget=5000", f"--screenshot={destino}", url,
    ]
    env = {**os.environ, "TZ": "America/Sao_Paulo", "LANG": "pt_BR.UTF-8"}
    subprocess.run(comando, check=True, capture_output=True, env=env, timeout=90)
    if estreita:
        with Image.open(destino) as imagem:
            recorte = imagem.crop((0, 0, largura * escala, altura * escala))
        recorte.save(destino)


def main():
    argumentos = [a for a in sys.argv[1:] if not a.startswith("--")]
    selo = "1" if "--selo" in sys.argv else "0"
    if not (DIST / "index.html").exists():
        sys.exit("Falta o build da vitrine. Rode antes: cd web && npm run vitrine:build")
    desconhecidas = set(argumentos) - set(TELAS)
    if desconhecidas:
        sys.exit(f"Telas desconhecidas: {', '.join(sorted(desconhecidas))}. Opções: {', '.join(TELAS)}")

    chrome = achar_navegador()
    servidor = servir()
    porta = servidor.server_address[1]
    SAIDA.mkdir(parents=True, exist_ok=True)
    try:
        for nome, (consulta, tamanhos) in TELAS.items():
            if argumentos and nome not in argumentos:
                continue
            for largura, altura, escala in tamanhos:
                sufixo = "desktop" if largura > 800 else "mobile"
                destino = SAIDA / f"{nome}-{sufixo}.png"
                capturar(chrome, f"http://127.0.0.1:{porta}", f"{consulta}&selo={selo}", destino, largura, altura, escala)
                print(f"ok  {destino.relative_to(RAIZ)}")
    finally:
        servidor.shutdown()


if __name__ == "__main__":
    main()
