"""Gera o index.html do reel. Edite aqui textos, tempos e sons; rode: python build.py
Datas do exemplo conferidas com web/src/domain/dias.ts (recesso ligado, sem feriado local)."""
import shutil
from datetime import date, timedelta
from pathlib import Path

DUR = 26.0
ENTRADA = 0.45

MARCA = ('<div class="marca"><img src="assets/brand/logo-despert-256.png" alt="">'
         '<div><b>Despert</b><span data-layout-ignore>MONITOR DE PRAZOS · DJEN</span></div></div>')


def cabeca(kicker, titulo, apoio="", classe=""):
    p = f'<p class="apoio">{apoio}</p>' if apoio else ""
    return f'{MARCA}<div class="cabeca {classe}"><div class="kicker">{kicker}</div><h1>{titulo}</h1>{p}</div>'


gancho = f'''{cabeca("RECESSO FORENSE", "O seu prazo para<br>ou <em>volta do zero?</em>", classe="gancho")}
<div class="escritorio" data-layout-ignore><img src="assets/brand/bg-login-mobile.webp" alt=""></div>
<div id="datas-hook" class="faixa"><b>20/12</b><i>a</i><b>20/01</b></div>'''

regra = cabeca("CPC, ART. 220 · PRAZOS CÍVEIS", "De 20/12 a 20/01,<br>o prazo <em>fica suspenso.</em>")
regra += '''<div id="quadro"><div id="pausa"><s></s><s></s></div>
<div class="faixa clara"><b>20/12</b><i>a</i><b>20/01</b></div><p>Os dois dias entram na suspensão.</p></div>'''

# calendário: número do dia útil contado em cada data
CONTADOS = ["2026-12-11", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18",
            "2027-01-21", "2027-01-22", "2027-01-25", "2027-01-26", "2027-01-27", "2027-01-28",
            "2027-01-29", "2027-02-01", "2027-02-02"]


def semana(domingo, top):
    celulas = ""
    for i in range(7):
        d = domingo + timedelta(days=i)
        iso = d.isoformat()
        classes, extra = ["dia"], ""
        if i in (0, 6):
            classes.append("fds")
        if "2026-12-20" <= iso <= "2027-01-20":
            classes.append("susp")
        if iso in CONTADOS:
            n = CONTADOS.index(iso) + 1
            extra = f'<u class="n n{1 if n <= 6 else 2}{" ultimo" if n == 15 else ""}">{n}º</u>'
        elif iso == "2026-12-09":
            extra = '<small>DJEN</small>'
            classes.append("djen")
        rotulo = f"{d.day:02d}/{d.month:02d}"
        celulas += f'<div class="{" ".join(classes)}" style="left:{i * 120}px">{rotulo}{extra}</div>'
    return f'<div class="semana" style="top:{top}px">{celulas}</div>'


contagem = cabeca("EXEMPLO: 15 DIAS ÚTEIS", "Suspender <em>não é zerar.</em>",
                  "Disponibilizado no DJEN em 09/12/2026.", "curta")
contagem += '<div id="semanas">' + "".join(
    f'<b style="left:{i * 120}px">{n}</b>' for i, n in enumerate("DOM SEG TER QUA QUI SEX SÁB".split())) + "</div>"
contagem += semana(date(2026, 12, 6), 640) + semana(date(2026, 12, 13), 756)
contagem += '<div id="barra">20/12 a 20/01 · prazo suspenso</div>'
contagem += (semana(date(2027, 1, 17), 1008) + semana(date(2027, 1, 24), 1124)
             + semana(date(2027, 1, 31), 1240))
contagem += '''<div class="placar" id="p1">Contou 6 dias e parou</div>
<div class="placar" id="p2">Em 21/01, continua no 7º</div>
<div class="placar" id="p3">Vencimento: 02/02/2027</div>
<div class="exemplo">Exemplo ilustrativo</div>'''

app = cabeca("NO DESPERT", "O recesso <em>já entra na conta.</em>",
             "Vem ligado por padrão nas configurações do escritório.")
app += ('<div id="opcao"><div class="recorte"><img src="assets/telas/configuracoes-desktop.png" alt=""></div></div>'
        '<p id="locais">Feriados da sua comarca você cadastra, e eles entram nos próximos cálculos.</p>'
        '<div class="exemplo">Dados de exemplo</div>')

final = '''<img id="selo-final" src="assets/brand/logo-despert-256.png" alt="">
<div id="nome">Despert</div><div id="assinatura">MONITOR DE PRAZOS · DJEN</div>
<div id="lema">O Diário publica.<br>O Despert conta o prazo.</div>
<div id="teste">Teste grátis de 7 dias, sem cartão</div>
<div id="arroba">@despert.adv</div>
<div id="ressalva">Exemplo cível, sem feriado local. Processo penal tem regra própria. Confira no processo.</div>'''

CENAS = [("gancho", 0, gancho), ("regra", 3.4, regra), ("contagem", 7.2, contagem),
         ("app", 17.2, app), ("final", 20.9, final)]

SONS = [("papel-deslizar-01", 0.55),
        ("papel-virar-01", 3.35), ("pasta-fechar-01", 4.3),
        ("papel-virar-02", 7.15),
        *[(f"clique-suave-0{1 + i % 3}", 8.35 + i * 0.22) for i in range(6)],
        ("toque-madeira-01", 9.9),
        *[(f"clique-suave-0{1 + i % 3}", 11.85 + i * 0.22) for i in range(9)],
        ("caneta-assinatura-01", 13.95),
        ("whoosh-suave-01", 17.15), ("clique-suave-02", 18.5),
        ("papel-virar-02", 20.85), ("carimbo-cera-01", 21.35)]
DURACAO_SOM = {"papel-virar": 0.6, "papel-deslizar": 0.8, "whoosh-suave": 0.65, "clique-suave": 0.2,
               "toque-madeira": 0.7, "caneta-assinatura": 1.2, "carimbo-cera": 0.8, "pasta-fechar": 1.1}

secoes = ""
for n, (nome, inicio, html) in enumerate(CENAS):
    fim = CENAS[n + 1][1] + ENTRADA if n + 1 < len(CENAS) else DUR
    secoes += (f'<section id="{nome}" class="clip cena" data-layout-allow-occlusion data-start="{inicio}" '
               f'data-duration="{fim - inicio:.2f}" data-track-index="{n % 2}" style="z-index:{n + 1}">{html}</section>\n')

# os .wav ficam fora do Git: recria a cópia a partir do kit (python ../../_audio/sfx/gerar_sfx.py)
Path("assets/sfx").mkdir(parents=True, exist_ok=True)
audios, livre = "", []
for n, (som, t) in enumerate(SONS):
    shutil.copy(f"../../_audio/sfx/procedural/{som}.wav", f"assets/sfx/{som}.wav")
    d = DURACAO_SOM[som[:-3]]
    faixa = next((i for i, f in enumerate(livre) if f <= t), len(livre))
    if faixa == len(livre):
        livre.append(0)
    livre[faixa] = t + d
    audios += (f'<audio id="sfx{n}" class="clip" src="assets/sfx/{som}.wav" data-start="{t:.2f}" '
               f'data-duration="{d}" data-track-index="{10 + faixa}" data-volume="0.8"></audio>\n')

modelo = Path("modelo.tpl").read_text(encoding="utf-8")
Path("index.html").write_text(
    modelo.replace("__DUR__", str(DUR)).replace("__CENAS__", secoes).replace("__AUDIOS__", audios)
    .replace("__ENTRADAS__", str([[n, t] for n, t, _ in CENAS[1:]])).replace("__ENTRADA__", str(ENTRADA)),
    encoding="utf-8")
print("index.html gerado")
