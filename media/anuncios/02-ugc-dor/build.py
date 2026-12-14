"""Gera o index.html: vídeo UGC + telas do app + cartela final. Rode: python build.py
A legenda do vídeo original vem gravada na imagem; nos trechos de tela ela é reescrita aqui."""
import shutil
import subprocess
from pathlib import Path

DUR = 27.7
ORIGINAL = Path("assets/video/original.mp4")
LIMPO = Path("assets/video/base.mp4")
# quadros (30 fps) em que duas legendas aparecem empilhadas: repete o primeiro quadro limpo depois
FALHAS = [(72, 75, 76), (636, 638, 639), (715, 718, 719)]

if not LIMPO.exists():
    n = len(FALHAS)
    filtro = f"[0:v]split={n + 1}[v0]" + "".join(f"[r{i}]" for i in range(n)) + ";"
    for i, (a, b, c) in enumerate(FALHAS):
        filtro += f"[v{i}][r{i}]freezeframes=first={a}:last={b}:replace={c}[v{i + 1}];"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ORIGINAL), "-filter_complex", filtro.rstrip(";"),
                    "-map", f"[v{n}]", "-map", "0:a", "-c:v", "libx264", "-crf", "16", "-g", "30",
                    "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(LIMPO)], check=True)

MARCA = ('<div class="marca"><img src="assets/brand/logo-despert-256.png" alt="">'
         '<div><b>Despert</b><span data-layout-ignore>MONITOR DE PRAZOS · DJEN</span></div></div>')


def recorte(tela, x, y, w, h, s, left, top, ident="", classe="card"):
    i = f' id="{ident}"' if ident else ""
    return (f'<div{i} class="crop {classe}" style="left:{left}px;top:{top}px;width:{w*s:.0f}px;height:{h*s:.0f}px">'
            f'<img src="assets/telas/{tela}-mobile.png" alt="" style="width:{1170*s:.0f}px;left:{-x*s:.0f}px;top:{-y*s:.0f}px"></div>')


def cabeca(kicker, titulo):
    return (f'{MARCA}<div class="exemplo">Dados de exemplo</div>'
            f'<div class="cabeca"><div class="kicker">{kicker}</div><h1>{titulo}</h1></div>')


palavras = []  # (id, início) para o destaque palavra a palavra


def legenda(cena, blocos):
    """blocos: [[(palavra, instante), ...], ...] — um bloco na tela por vez."""
    html = ""
    for b, bloco in enumerate(blocos):
        ident = f"{cena}-l{b}"
        spans = []
        for p, (texto, t) in enumerate(bloco):
            spans.append(f'<span id="{ident}-{p}">{texto}</span>')
            palavras.append((f"{ident}-{p}", t))
        fim = blocos[b + 1][0][1] if b + 1 < len(blocos) else None
        html += f'<p class="legenda" data-de="{bloco[0][1]}" data-ate="{fim or ""}">{" ".join(spans)}</p>'
    return html


cards = [(48, 655), (605, 655), (48, 991), (605, 991), (48, 1327)]
posicoes = [(170, 620), (548, 620), (170, 844), (548, 844), (359, 1068)]
lista = cabeca("CAPTURA NO DIÁRIO", "O Despert lê o DJEN <em>em dia útil.</em>")
for (x, y), (l, t) in zip(cards, posicoes):
    lista += recorte("prazos", x, y, 516, 292, 0.7, l, t, classe="card ind")
lista += legenda("lista", [[("O", 7.8), ("Despert", 8.8), ("lê", 9.4), ("o", 9.7)],
                           [("Diário", 9.8), ("todo", 10.2), ("dia", 10.6), ("útil,", 11.0)]])

contagem = cabeca("CONTAGEM", "O vencimento vem em <em>dias úteis.</em>")
contagem += recorte("prazo-detalhe", 36, 1160, 600, 692, 1.05, 225, 590, "datas")
contagem += '<div id="destaque"></div>'
contagem += legenda("contagem", [[("calcula", 11.6), ("o", 12.2), ("vencimento", 12.4), ("já", 13.0)],
                                 [("descontando", 13.2), ("fim", 14.0), ("de", 14.2), ("semana,", 14.4)],
                                 [("feriado", 15.2), ("e", 15.8), ("recesso...", 16.0)]])

email = cabeca("RESUMO DIÁRIO", "Às 7h, direto no seu <em>e-mail.</em>")
email += recorte("email", 0, 770, 1112, 990, 0.74, 128, 590, "mail")
email += legenda("email", [[("e", 17.0), ("às", 17.2), ("sete", 17.4), ("da", 17.6)],
                           [("manhã", 17.8), ("a", 18.2), ("lista", 18.4), ("chega", 18.6)],
                           [("no", 19.0), ("seu", 19.2), ("e-mail.", 19.4)]])

final = '''<img id="selo-final" src="assets/brand/logo-despert-256.png" alt="">
<div id="nome">Despert</div><div id="assinatura">MONITOR DE PRAZOS · DJEN</div>
<div id="lema">O Diário publica.<br>O Despert conta o prazo.</div>
<div id="teste">Teste grátis de 7 dias, sem cartão</div>
<div id="arroba">Toque em Saiba mais</div>
<div id="ressalva">Vencimentos estimados. A conferência no processo continua com o advogado.</div>'''


def secao(nome, inicio, fim, html, z, faixa):
    return (f'<section id="{nome}" class="clip cena" data-layout-allow-occlusion data-start="{inicio}" '
            f'data-duration="{fim - inicio:.2f}" data-track-index="{faixa}" style="z-index:{z}">{html}</section>\n')


video = ('<video id="ugc" class="clip" src="assets/video/base.mp4" muted playsinline data-start="0" '
         'data-duration="24.5" data-track-index="0"></video>\n'
         '<audio id="voz" class="clip" src="assets/video/base.mp4" data-start="0" data-duration="24.5" '
         'data-track-index="9" data-volume="0.71"></audio>\n')
secoes = (video
          + secao("lista", 7.75, 11.75, lista, 2, 1)
          + secao("contagem", 11.5, 17.15, contagem, 3, 2)
          + secao("email", 16.9, 19.85, email, 4, 1)
          + secao("final", 24.3, DUR, final, 5, 2))

SONS = [("papel-deslizar-01", 7.7, 0.8), ("papel-virar-01", 11.45, 0.6), ("papel-virar-02", 16.85, 0.6),
        ("whoosh-suave-01", 19.45, 0.65), ("carimbo-cera-01", 24.65, 0.8)]
Path("assets/sfx").mkdir(parents=True, exist_ok=True)
audios = ""
for n, (som, t, d) in enumerate(SONS):
    shutil.copy(f"../../_audio/sfx/procedural/{som}.wav", f"assets/sfx/{som}.wav")
    audios += (f'<audio id="sfx{n}" class="clip" src="assets/sfx/{som}.wav" data-start="{t}" '
               f'data-duration="{d}" data-track-index="{10 + n}" data-volume="0.3"></audio>\n')

modelo = Path("modelo.tpl").read_text(encoding="utf-8")
Path("index.html").write_text(
    modelo.replace("__DUR__", str(DUR)).replace("__CENAS__", secoes).replace("__AUDIOS__", audios)
    .replace("__PALAVRAS__", str([list(p) for p in palavras])), encoding="utf-8")
print("index.html gerado")
