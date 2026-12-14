"""Gera locução com o Fish Audio a partir de um roteiro em texto.

Uso (da raiz do repositório):
    python media/_audio/voz/gerar_voz.py roteiro.txt                  # gera roteiro.wav ao lado
    python media/_audio/voz/gerar_voz.py roteiro.txt --saida reels/03/voz.wav
    python media/_audio/voz/gerar_voz.py --texto "Prazo conferido."   # teste rápido

A chave vem da variável de ambiente FISH_API_KEY (nunca coloque a chave em arquivo do repo).
A voz vem de --voz ou da variável FISH_VOICE_ID (o "Model Id" da voz no Fish Audio).
Ao lado do áudio fica um .json com os parâmetros usados, para refazer a mesma locução.

Sem dependências além do Python 3.9+. Docs: https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech
"""
import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

URL = "https://api.fish.audio/v1/tts"


def main():
    p = argparse.ArgumentParser(description="Locução Despert via Fish Audio")
    p.add_argument("roteiro", nargs="?", help="arquivo .txt com o texto (UTF-8)")
    p.add_argument("--texto", help="texto direto, em vez de arquivo")
    p.add_argument("--saida", help="arquivo de saída (.wav, .mp3 ou .opus)")
    p.add_argument("--voz", default=os.environ.get("FISH_VOICE_ID"), help="Model Id da voz (padrão: FISH_VOICE_ID)")
    p.add_argument("--modelo", default="s3-pro", help="s3-pro (padrão), s3-pro-free para testes, s2.1-pro, drama-3")
    p.add_argument("--velocidade", type=float, default=1.0, help="0.5 a 2.0 (padrão 1.0)")
    p.add_argument("--temperatura", type=float, default=0.7, help="0 a 1: mais alto = mais variação de entonação")
    p.add_argument("--top-p", type=float, default=0.7)
    args = p.parse_args()

    chave = os.environ.get("FISH_API_KEY")
    if not chave:
        sys.exit("Defina FISH_API_KEY (veja media/_audio/voz/voz.md, passo 3).")
    if not args.voz:
        sys.exit("Informe a voz: --voz <Model Id> ou a variável FISH_VOICE_ID (voz.md, passo 4).")
    if bool(args.roteiro) == bool(args.texto):
        sys.exit("Passe um arquivo de roteiro OU --texto.")

    texto = args.texto or Path(args.roteiro).read_text(encoding="utf-8").strip()
    if args.saida:
        saida = Path(args.saida)
    elif args.roteiro:
        saida = Path(args.roteiro).with_suffix(".wav")
    else:
        saida = Path(f"voz-{datetime.now():%Y%m%d-%H%M%S}.wav")
    formato = {".mp3": "mp3", ".opus": "opus"}.get(saida.suffix.lower(), "wav")

    corpo = {
        "text": texto,
        "reference_id": args.voz,
        "format": formato,
        "sample_rate": 48000 if formato == "opus" else 44100,
        "temperature": args.temperatura,
        "top_p": args.top_p,
        "prosody": {"speed": args.velocidade, "volume": 0},
        "normalize": True,
        "language": "pt",
        "latency": "normal",
    }
    if formato == "mp3":
        corpo["mp3_bitrate"] = 192

    requisicao = urllib.request.Request(
        URL,
        data=json.dumps(corpo).encode("utf-8"),
        headers={"Authorization": f"Bearer {chave}", "Content-Type": "application/json", "model": args.modelo},
        method="POST",
    )
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(requisicao, timeout=180) as r:
                audio = r.read()
            break
        except urllib.error.HTTPError as e:
            detalhe = e.read().decode("utf-8", "replace")[:500]
            if e.code in (429, 503) and tentativa < 3:
                espera = 2 ** (tentativa + 1)
                print(f"Fish Audio ocupado ({e.code}); nova tentativa em {espera}s…")
                time.sleep(espera)
                continue
            dicas = {401: "chave inválida ou expirada", 402: "sem crédito na conta da API"}
            sys.exit(f"Erro {e.code} ({dicas.get(e.code, 'ver mensagem')}): {detalhe}")
        except urllib.error.URLError as e:
            sys.exit(f"Sem conexão com api.fish.audio: {e.reason}")

    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_bytes(audio)
    registro = {k: v for k, v in corpo.items() if k != "text"}
    registro.update(modelo=args.modelo, texto=texto, gerado_em=datetime.now(timezone.utc).isoformat(), bytes=len(audio))
    saida.with_suffix(".json").write_text(json.dumps(registro, ensure_ascii=False, indent=2), encoding="utf-8")
    custo = len(texto.encode("utf-8")) / 1e6 * 15
    print(f"ok  {saida}  ({len(texto)} caracteres, ~US$ {custo:.4f} no s3-pro)")


if __name__ == "__main__":
    main()
