"""Gera o kit de efeitos sonoros do Despert: foley sintetizado, sem timbres de "bip" eletrônico.

Cada som nasce de ruído filtrado e ressonâncias físicas (papel, madeira, cera, grafite), com
variação aleatória controlada e uma ambiência curta de sala. Três variações por som, para não
repetir o mesmo arquivo em cortes seguidos.

Uso:  python media/_audio/sfx/gerar_sfx.py            (gera em media/_audio/sfx/procedural/)
Requer: numpy, scipy. Com ffmpeg no PATH, grava WAV 48 kHz / 24 bits; sem ele, 32 bits float.
"""
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48_000
SAIDA = Path(__file__).resolve().parent / "procedural"
VARIACOES = 3


# ---------- blocos ----------
def ruido(rng, s):
    return rng.standard_normal(int(s * SR))


def rosa(rng, s):
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, ruido(rng, s)) * 8


def banda(x, f1, f2, ordem=2):
    f2 = min(f2, SR / 2 * 0.95)
    sos = signal.butter(ordem, [f1, f2], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def passa(x, f, tipo="low", ordem=2):
    return signal.sosfilt(signal.butter(ordem, f, btype=tipo, fs=SR, output="sos"), x)


def env(n, ataque, queda, forma=1.0):
    t = np.arange(n) / SR
    a = np.clip(t / max(ataque, 1e-4), 0, 1)
    d = np.exp(-np.maximum(t - ataque, 0) / max(queda, 1e-4))
    return (a * d) ** forma


def ressonador(x, f, q):
    """Modo físico: filtro passa-banda estreito que 'toca' quando excitado."""
    w = f / (SR / 2)
    b, a = signal.iirpeak(w, q)
    return signal.lfilter(b, a, x)


def sala(x, rng, tempo=0.35, mistura=0.12, brilho=5000):
    """Ambiência pequena (escritório), em estéreo: uma resposta de sala diferente por canal.
    O som seco fica no centro, então a soma em mono não cria filtro-pente."""
    n = int(tempo * SR)
    cauda = int(len(x) * 0.2)
    x = x.copy()
    x[-cauda:] *= np.cos(np.linspace(0, np.pi / 2, cauda)) ** 2  # nada termina "cortado"
    seco = np.pad(x, (0, n))
    canais = []
    for _ in range(2):
        ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (tempo / 6.9))
        ir = passa(ir, brilho)
        ir[: int(rng.uniform(0.003, 0.007) * SR)] = 0  # pré-delay curto
        ir /= np.sqrt(np.sum(ir ** 2))
        molhado = signal.fftconvolve(x, ir)[: len(seco)]
        canais.append(seco + mistura * np.pad(molhado, (0, len(seco) - len(molhado))))
    return np.stack(canais, axis=1)


def posicionar(x, pan=0.0):
    """Pan de potência constante (-1 esquerda, 0 centro, 1 direita)."""
    g_l, g_r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return x * np.array([g_l, g_r]) * np.sqrt(2)


def acabar(x, alvo_db=-18.0, pico_db=-1.0):
    """Normaliza por RMS (aprox. de loudness) sem passar do pico; fades de 5 ms."""
    x = x - np.mean(x, axis=0)
    f = int(0.005 * SR)
    rampa = np.linspace(0, 1, f)[:, None]
    x[:f] *= rampa
    x[-f:] *= rampa[::-1]
    janela = int(0.05 * SR)
    energia = np.convolve(np.mean(x ** 2, axis=1), np.ones(janela) / janela, "same")
    rms = np.sqrt(np.percentile(energia[energia > energia.max() * 1e-3], 90))
    x *= 10 ** (alvo_db / 20) / max(rms, 1e-9)
    pico = np.max(np.abs(x))
    teto = 10 ** (pico_db / 20)
    if pico > teto:
        x *= teto / pico
    # aparar silêncio final
    vivo = np.where(np.max(np.abs(x), axis=1) > 10 ** (-70 / 20))[0]
    return x[: (vivo[-1] + int(0.02 * SR)) if len(vivo) else len(x)]


# ---------- sons ----------
def papel_virar(rng):
    """Virar uma folha: sopro de ar + estalos finos do papel dobrando."""
    d = rng.uniform(0.42, 0.55)
    n = int(d * SR)
    t = np.arange(n) / SR
    corpo = banda(rosa(rng, d), 300, 5500) * env(n, d * 0.45, d * 0.18, 1.4)
    estalos = np.zeros(n)
    for _ in range(rng.integers(18, 30)):
        i = int(rng.beta(2.2, 2.0) * n * 0.9)
        k = int(rng.uniform(0.002, 0.006) * SR)
        estalos[i:i + k] += rng.standard_normal(min(k, n - i)) * np.hanning(min(k, n - i)) * rng.uniform(0.3, 1)
    estalos = banda(estalos, 1800, 11000)
    final = banda(ruido(rng, d), 200, 2500) * np.exp(-np.abs(t - d * 0.82) / 0.012) * 1.5  # folha assentando
    return sala(corpo * 0.8 + estalos * 0.9 + final, rng, 0.3, 0.1)


def papel_deslizar(rng):
    """Folha deslizando sobre a mesa."""
    d = rng.uniform(0.6, 0.8)
    n = int(d * SR)
    t = np.arange(n) / SR
    atrito = banda(rosa(rng, d), 400, 4000) * (1 + 0.35 * np.sin(2 * np.pi * rng.uniform(9, 14) * t + rng.uniform(0, 6)))
    return sala(atrito * env(n, d * 0.3, d * 0.25, 1.2), rng, 0.3, 0.1)


def carimbo_cera(rng):
    """Selo de cera sendo pressionado: baque abafado de madeira/mão + leve 'tchk' da cera."""
    d = 0.9
    n = int(d * SR)
    t = np.arange(n) / SR
    f0 = rng.uniform(62, 78)
    queda_f = f0 * (1 + 0.6 * np.exp(-t / 0.03))
    baque = np.sin(2 * np.pi * np.cumsum(queda_f) / SR) * env(n, 0.002, 0.11)
    mesa = sum(ressonador(env(n, 0.0005, 0.004) * ruido(rng, d), f, q) * g
               for f, q, g in [(rng.uniform(180, 220), 12, 1.0), (rng.uniform(410, 470), 18, 0.5), (rng.uniform(900, 1050), 25, 0.25)])
    mesa = mesa / np.max(np.abs(mesa)) * env(n, 0.001, 0.09)
    cera = banda(ruido(rng, d), 1500, 6000) * env(n, 0.001, 0.012) * 0.35
    pressao = banda(rosa(rng, d), 150, 900) * np.exp(-np.abs(t - 0.06) / 0.05) * 0.25
    return sala(1.2 * baque + 0.7 * mesa + cera + pressao, rng, 0.45, 0.14, 3500)


def clique_suave(rng):
    """Toque de interface com corpo de madeira (tecla de piano abafada, não bip)."""
    d = 0.25
    n = int(d * SR)
    exc = ruido(rng, d) * env(n, 0.0003, 0.0025)
    f = rng.uniform(1150, 1350)
    corpo = ressonador(exc, f, 30) + 0.5 * ressonador(exc, f * 2.76, 40) + 0.25 * ressonador(exc, f * 0.5, 15)
    corpo = corpo / np.max(np.abs(corpo)) * env(n, 0.0005, 0.035)
    tick = banda(exc, 2500, 9000) * 0.4
    return sala(corpo + tick, rng, 0.2, 0.08)


def caneta_assinatura(rng):
    """Caneta tinteiro assinando: traços com atrito de papel e pequenas pausas."""
    d = rng.uniform(1.1, 1.4)
    n = int(d * SR)
    t = np.arange(n) / SR
    tracos = np.zeros(n)
    pos = 0.03
    while pos < d - 0.12:
        dur = rng.uniform(0.07, 0.24)
        i, k = int(pos * SR), int(dur * SR)
        k = min(k, n - i)
        vel = 0.6 + 0.4 * np.sin(np.linspace(0, np.pi * rng.integers(1, 4), k)) ** 2
        tracos[i:i + k] = np.hanning(k) ** 0.5 * vel * rng.uniform(0.6, 1)
        pos += dur + rng.uniform(0.01, 0.09)
    atrito = banda(ruido(rng, d), 2500, 7000) * 0.45 + banda(rosa(rng, d), 500, 2000) * 0.6
    grao = np.clip(passa(np.abs(ruido(rng, d)), 40) * 2.2, 0.15, 2.0)  # fibras do papel: atrito irregular
    return sala(atrito * tracos * grao, rng, 0.25, 0.08)


def whoosh_suave(rng):
    """Transição de ar (pano/papel passando rápido), sem varredura eletrônica."""
    d = rng.uniform(0.55, 0.7)
    n = int(d * SR)
    t = np.arange(n) / SR
    meio = d * rng.uniform(0.5, 0.6)
    forma = np.exp(-((t - meio) / (d * 0.2)) ** 2)
    x = rosa(rng, d)
    # filtro com centro que sobe e desce junto da intensidade (efeito doppler suave)
    blocos = 64
    saida = np.zeros(n)
    zi = None
    for j in range(0, n, blocos):
        fc = 350 + 2600 * forma[j]
        sos = signal.butter(2, [fc * 0.55, fc * 1.6], btype="band", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        saida[j:j + blocos], zi = signal.sosfilt(sos, x[j:j + blocos], zi=zi)
    return sala(saida * forma, rng, 0.35, 0.1)


def toque_madeira(rng):
    """Aviso/notificação: nota de marimba (madeira), quente, sem senoide pura."""
    d = 1.2
    n = int(d * SR)
    f = rng.choice([523.25, 587.33, 659.25]) * rng.uniform(0.997, 1.003)  # Dó5/Ré5/Mi5
    exc = ruido(rng, d) * env(n, 0.0004, 0.002)
    tom = sum(ressonador(exc, f * r, q) * g for r, q, g in [(1, 260, 1.0), (3.93, 140, 0.32), (9.2, 90, 0.1)])
    tom = tom / np.max(np.abs(tom)) * env(n, 0.001, 0.32)
    batida = banda(exc, 800, 5000) * 0.25
    return sala(tom + batida, rng, 0.6, 0.16, 6000)


def gaveta_pasta(rng):
    """Pasta de processo fechando sobre a mesa: abafado, com papel."""
    d = 0.7
    n = int(d * SR)
    t = np.arange(n) / SR
    ar = banda(rosa(rng, d), 150, 1500) * env(n, 0.06, 0.03, 1.5)
    impacto = passa(ruido(rng, d), 600) * np.exp(-np.maximum(t - 0.08, 0) / 0.05) * (t > 0.08) * 2
    papel = banda(ruido(rng, d), 2000, 8000) * np.exp(-np.maximum(t - 0.08, 0) / 0.02) * (t > 0.08) * 0.4
    return sala(ar + impacto + papel, rng, 0.4, 0.12, 4000)


SONS = {
    "papel-virar": papel_virar,
    "papel-deslizar": papel_deslizar,
    "carimbo-cera": carimbo_cera,
    "clique-suave": clique_suave,
    "caneta-assinatura": caneta_assinatura,
    "whoosh-suave": whoosh_suave,
    "toque-madeira": toque_madeira,
    "pasta-fechar": gaveta_pasta,
}


def gravar(caminho, x):
    tmp = caminho.with_suffix(".f32.wav")
    wavfile.write(tmp, SR, x.astype(np.float32))
    if shutil.which("ffmpeg"):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-c:a", "pcm_s24le", str(caminho)], check=True)
        tmp.unlink()
    else:
        tmp.replace(caminho)


def main():
    escolhidos = sys.argv[1:] or list(SONS)
    SAIDA.mkdir(parents=True, exist_ok=True)
    for nome in escolhidos:
        func = SONS[nome]
        for v in range(1, VARIACOES + 1):
            rng = np.random.default_rng(sum(map(ord, nome)) * 10 + v)  # mesma semente = mesmo arquivo
            x = posicionar(func(rng), pan=0.0)
            destino = SAIDA / f"{nome}-{v:02d}.wav"
            gravar(destino, acabar(x))
            print(f"ok  {destino.name}")


if __name__ == "__main__":
    main()
