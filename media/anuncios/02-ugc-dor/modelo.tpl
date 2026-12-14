<!doctype html>
<html lang="pt-BR" data-resolution="portrait">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{font-family:"Cormorant Garamond";src:url("assets/fonts/CormorantGaramond-VF.ttf");font-weight:300 700}
@font-face{font-family:"Source Serif 4";src:url("assets/fonts/SourceSerif4-VF.ttf");font-weight:200 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#f8f5ef}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;color:#191f2e;font-family:"Source Serif 4",serif}
.cena{position:absolute;inset:0;overflow:hidden;background:#f8f5ef;box-shadow:0 -18px 50px rgba(20,33,61,.16)}
.marca{position:absolute;left:120px;top:230px;display:flex;gap:20px;align-items:center}
.marca img{width:78px;height:78px}
.marca b{display:block;font:700 44px/1 "Cormorant Garamond",serif;color:#14213d}
.marca span{display:block;margin-top:6px;font-size:20px;font-weight:700;letter-spacing:.14em;color:#6b6157}
.cabeca{position:absolute;left:120px;top:344px;width:840px}
.kicker{font-size:28px;font-weight:700;letter-spacing:.16em;color:#735a0c}
h1{margin-top:14px;font:700 88px/.98 "Cormorant Garamond",serif;color:#14213d;text-wrap:balance}
h1 em{font-style:normal;color:#8b1e2d}
.apoio{margin-top:20px;font-size:36px;line-height:1.35;color:#6b6157;text-wrap:balance}
.hook h1{font-size:98px}
.escritorio{position:absolute;left:0;bottom:0;width:1080px;height:760px}
.escritorio img{width:100%;height:100%;object-fit:cover;object-position:center bottom;
  -webkit-mask-image:linear-gradient(transparent,#000 30%)}
#ugc{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover}
#destaque{position:absolute;left:237px;top:1040px;width:420px;height:118px;border:6px solid #c9a227;border-radius:18px;
  background:rgba(201,162,39,.12)}
.legenda{position:absolute;left:100px;top:1360px;width:880px;text-align:center;font-size:52px;font-weight:700;color:#14213d;opacity:0}
.legenda span{display:inline-block}
.crop{position:absolute;overflow:hidden}
.crop img{position:absolute;display:block}
.card{border:2px solid #e6dfd3;border-radius:22px;background:#fff;box-shadow:0 18px 40px rgba(20,33,61,.14)}
.solto{filter:drop-shadow(0 18px 30px rgba(20,33,61,.16));border-radius:36px}
.exemplo{position:absolute;right:120px;top:246px;padding:10px 22px;border-radius:99px;background:#fbf0dc;color:#735a0c;
  font-size:28px;font-weight:700}
#final{background:#14213d;color:#fffdfa;text-align:center}
#final>*{position:absolute;left:96px;width:888px}
#final #selo-final{left:400px;top:300px;width:280px;height:280px}
#nome{top:610px;font:700 156px/1 "Cormorant Garamond",serif}
#assinatura{top:790px;font-size:30px;font-weight:700;letter-spacing:.18em;color:#c9a227}
#lema{top:900px;font:700 64px/1.1 "Cormorant Garamond",serif}
#final #teste{left:150px;width:780px;top:1130px;padding:30px 0;border:3px solid #c9a227;border-radius:99px;font-size:38px;font-weight:700}
#arroba{top:1290px;font-size:36px;color:#c9a227}
#ressalva{top:1390px;padding:0 60px;font-size:28px;line-height:1.45;color:#cfd4e0}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__" data-width="1080" data-height="1920">
__CENAS____AUDIOS__</div>
<script>
const tl = gsap.timeline({ paused: true });
const de = (alvo, origem, t, d = 0.5, ease = "power3.out", extra = {}) =>
  tl.fromTo(alvo, origem, { x: 0, y: 0, opacity: 1, scale: 1, duration: d, ease, ...extra }, t);

const entra = (id, t) => tl.fromTo("#" + id, { y: 1920 }, { y: 0, duration: 0.3, ease: "power4.out" }, t);
entra("lista", 7.75); entra("contagem", 11.5); entra("email", 16.9); entra("final", 24.3);
tl.to("#email", { y: 1920, duration: 0.3, ease: "power3.in" }, 19.55);

tl.fromTo("#lista .ind", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "back.out(1.4)", stagger: 0.14 }, 8.1);
de("#datas", { y: 70, opacity: 0 }, 11.65, 0.45, "power4.out");
de("#destaque", { opacity: 0, scale: 1.18 }, 12.4, 0.35);
de("#mail", { x: 700 }, 17.05, 0.45, "power4.out");

for (const p of document.querySelectorAll(".legenda")) {
  tl.set(p, { opacity: 1 }, Number(p.dataset.de));
  if (p.dataset.ate) tl.set(p, { opacity: 0 }, Number(p.dataset.ate));
}
for (const [id, t] of __PALAVRAS__) {
  tl.set("#" + id, { color: "#8b1e2d" }, t);
  const prox = __PALAVRAS__.find(([outro, u]) => u > t);
  if (prox && prox[0].split("-")[0] === id.split("-")[0]) tl.set("#" + id, { color: "#14213d" }, prox[1]);
}

de("#selo-final", { opacity: 0, scale: 1.7 }, 24.6, 0.3, "power4.in");
["#nome", "#assinatura", "#lema", "#teste", "#arroba", "#ressalva"].forEach((alvo, i) =>
  de(alvo, { y: 30, opacity: 0 }, 24.85 + i * 0.07, 0.35));

window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body>
</html>
