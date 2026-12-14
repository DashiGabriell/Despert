"""Gera o index.html do reel. Edite aqui os textos, tempos e recortes; rode: python build.py"""
import shutil
from pathlib import Path

DUR = 25.5
ENTRADA = 0.45  # cada cena sobe como uma folha por cima da anterior


def recorte(tela, x, y, w, h, s, left, top, ident="", classe="card"):
    """Pedaço de uma captura real do app (largura original 1170 px), ampliado por `s`."""
    i = f' id="{ident}"' if ident else ""
    return (f'<div{i} class="crop {classe}" style="left:{left}px;top:{top}px;width:{w*s:.0f}px;height:{h*s:.0f}px">'
            f'<img src="assets/telas/{tela}-mobile.png" alt="" style="width:{1170*s:.0f}px;left:{-x*s:.0f}px;top:{-y*s:.0f}px"></div>')


MARCA = ('<div class="marca"><img src="assets/brand/logo-despert-256.png" alt="">'
         '<div><b>Despert</b><span data-layout-ignore>MONITOR DE PRAZOS · DJEN</span></div></div>')
EXEMPLO = '<div class="exemplo">Dados de exemplo</div>'


def cabeca(kicker, titulo, apoio=""):
    p = f'<p class="apoio">{apoio}</p>' if apoio else ""
    return f'{MARCA}<div class="cabeca"><div class="kicker">{kicker}</div><h1>{titulo}</h1>{p}</div>'


hook = f'''{MARCA}
<div class="escritorio" data-layout-ignore><img src="assets/brand/bg-login-mobile.webp" alt=""></div>
<div class="cabeca hook"><div class="kicker">PUBLICAÇÃO NO DJEN</div>
<h1>O Diário publicou.<br>Quando vence<br>o <em>seu prazo?</em></h1></div>
<div id="folha"><div class="kicker">PUBLICAÇÃO DE EXEMPLO</div><h2>Intimação</h2>
<p>Fica a parte autora intimada para, no <mark id="marca-texto">prazo de 15 (quinze) dias</mark>, apresentar contrarrazões.</p></div>'''

cards = [(48, 655), (605, 655), (48, 991), (605, 991), (48, 1327)]
posicoes = [(120, 700), (558, 700), (120, 950), (558, 950), (339, 1200)]
lista = cabeca("CAPTURA NO DIÁRIO", "O Despert lê o DJEN <em>por você.</em>",
               "Pela sua OAB ou pelo número do processo, em dia útil.")
for (x, y), (l, t) in zip(cards, posicoes):
    lista += recorte("prazos", x, y, 516, 292, 0.78, l, t, classe="card ind")
lista += EXEMPLO

contagem = cabeca("CONTAGEM", "O vencimento vem em <em>dias úteis.</em>")
contagem += recorte("prazo-detalhe", 36, 1160, 600, 692, 1.3, 150, 620, "datas")
contagem += '<div id="destaque"></div><div id="selo-hoje">Vence hoje</div>' + EXEMPLO

conferir = cabeca("QUANDO HÁ DÚVIDA", "O texto não deu segurança? <em>Ele avisa.</em>")
conferir += recorte("prazo-conferir", 58, 546, 1054, 282, 0.88, 76, 760, "aviso", "solto")
conferir += '<p id="voce">Você confere a publicação antes de confiar na data.</p>' + EXEMPLO

agenda = cabeca("NO SEU DIA", "Agenda do mês e <em>resumo por e-mail.</em>")
agenda += recorte("agenda", 48, 655, 1074, 1476, 0.78, 121, 640, "calendario")
agenda += recorte("email", 0, 770, 1112, 990, 0.82, 84, 780, "email") + EXEMPLO

final = '''<img id="selo-final" src="assets/brand/logo-despert-256.png" alt="">
<div id="nome">Despert</div><div id="assinatura">MONITOR DE PRAZOS · DJEN</div>
<div id="lema">O Diário publica.<br>O Despert conta o prazo.</div>
<div id="teste">Teste grátis de 7 dias, sem cartão</div>
<div id="arroba">@despert.adv</div>
<div id="ressalva">Vencimentos estimados. A conferência no processo continua com o advogado.</div>'''

CENAS = [("hook", 0, hook), ("lista", 3.8, lista), ("contagem", 8.2, contagem),
         ("conferir", 13.4, conferir), ("agenda", 16.8, agenda), ("final", 21.0, final)]

SONS = [("papel-deslizar-01", 0.5), ("caneta-assinatura-01", 1.7),
        ("papel-virar-01", 3.75),
        *[(f"clique-suave-0{1 + i % 3}", 4.75 + i * 0.16) for i in range(5)],
        ("papel-virar-02", 8.15), ("toque-madeira-01", 10.6),
        ("whoosh-suave-01", 13.35), ("papel-deslizar-02", 14.1),
        ("papel-virar-01", 16.75), ("papel-deslizar-01", 18.5),
        ("papel-virar-02", 20.95), ("carimbo-cera-01", 21.45)]
DURACAO_SOM = {"papel-virar": 0.6, "papel-deslizar": 0.8, "whoosh-suave": 0.75, "clique-suave": 0.2,
               "toque-madeira": 0.7, "caneta-assinatura": 1.2, "carimbo-cera": 0.8}

secoes = ""
for n, (nome, inicio, html) in enumerate(CENAS):
    fim = CENAS[n + 1][1] + ENTRADA if n + 1 < len(CENAS) else DUR
    secoes += (f'<section id="{nome}" class="clip cena" data-layout-allow-occlusion data-start="{inicio}" data-duration="{fim - inicio:.2f}" '
               f'data-track-index="{n % 2}" style="z-index:{n + 1}">{html}</section>\n')

audios, livre = "", []  # uma trilha por som simultâneo
for n, (som, t) in enumerate(SONS):
    d = DURACAO_SOM[som[:-3]]
    faixa = next((i for i, f in enumerate(livre) if f <= t), len(livre))
    if faixa == len(livre):
        livre.append(0)
    livre[faixa] = t + d
    audios += (f'<audio id="sfx{n}" class="clip" src="assets/sfx/{som}.wav" data-start="{t:.2f}" '
               f'data-duration="{d}" data-track-index="{10 + faixa}" data-volume="0.8"></audio>\n')

# os .wav ficam fora do Git: recria a cópia a partir do kit (python ../../_audio/sfx/gerar_sfx.py)
Path("assets/sfx").mkdir(parents=True, exist_ok=True)
for som, _ in SONS:
    shutil.copy(f"../../_audio/sfx/procedural/{som}.wav", f"assets/sfx/{som}.wav")

entradas = [[nome, inicio] for nome, inicio, _ in CENAS[1:]]

modelo = Path("modelo.tpl").read_text(encoding="utf-8")
Path("index.html").write_text(
    modelo.replace("__DUR__", str(DUR)).replace("__CENAS__", secoes).replace("__AUDIOS__", audios)
    .replace("__ENTRADAS__", str(entradas)).replace("__ENTRADA__", str(ENTRADA)),
    encoding="utf-8")
print("index.html gerado")
