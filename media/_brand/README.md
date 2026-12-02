# _brand — fonte única da marca para todo conteúdo

Versão oficial da marca para todo conteúdo. Carrosséis e postagens apontam para cá; o projeto de vídeo mantém cópia em `assets/` porque o HyperFrames só serve arquivos de dentro do projeto.

- `logos/` — selo:
  - `logo-despert.png` / `logo-despert-256.png` — original fotorrealista (fonte).
  - `logo-despert.svg` — vetor com volume (gradientes). Camadas com id para animar: `cera`, `aneis` (`vale`, `borda-1`, `borda-2`, `sulco-interno`), `letra-d`.
  - `logo-despert-chapado.svg` — cores sólidas da marca (vinho + dourado).
  - `logo-despert-mono-escuro.svg` / `logo-despert-mono-claro.svg` — uma cor, letra e anéis vazados.
  - `comparacao-png-svg.png` — original x versões vetoriais.
  Contorno da cera traçado do PNG (99,96% de sobreposição, desvio máx. 1 px); anéis ajustados como elipses; letra D reconstruída com retas e curvas Bézier sobre o contorno original. viewBox 1792×1781, igual ao PNG.
- `fontes/` — Cormorant Garamond + Source Serif 4 (OFL).
- `paleta/` — paleta.json / paleta.css (o app prevalece em divergência).
- `ilustracoes/` — cena do escritório e futuras ilustrações originais (camadas separadas para animar).
- `motion/` — vinheta do logo (intro/outro), selo "Para conferir" animado, transições padrão.
