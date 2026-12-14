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
.faixa{display:flex;align-items:baseline;justify-content:center;gap:36px}
.faixa b{font:700 150px/1 "Cormorant Garamond",serif;color:#14213d}
.faixa i{font:italic 600 60px/1 "Cormorant Garamond",serif;color:#735a0c}
#datas-hook{position:absolute;left:120px;top:780px;width:840px;padding:56px 0;background:#fffdfa;border:2px solid #e6dfd3;
  border-radius:22px;box-shadow:0 22px 50px rgba(20,33,61,.2)}
#quadro{position:absolute;left:120px;top:700px;width:840px;height:680px;border-radius:28px;background:#14213d;text-align:center}
#pausa{position:absolute;left:340px;top:80px;width:160px;height:190px;display:flex;justify-content:space-between}
#pausa s{display:block;width:56px;height:190px;border-radius:14px;background:#c9a227}
#quadro .faixa{position:absolute;left:0;top:350px;width:840px}
#quadro .faixa b{color:#fffdfa}
#quadro .faixa i{color:#c9a227}
#quadro p{position:absolute;left:40px;top:560px;width:760px;font-size:36px;color:#cfd4e0}
.curta .apoio{margin-top:12px;font-size:32px}
#semanas b{position:absolute;margin-left:120px;top:592px;width:112px;text-align:center;font-size:28px;color:#6b6157}
.semana{position:absolute;left:120px;width:840px;height:108px}
.dia{position:absolute;top:0;width:112px;height:108px;padding-top:12px;border:2px solid #e6dfd3;border-radius:16px;
  background:#fff;text-align:center;font-size:28px;font-weight:600}
.dia.fds{background:#efebe3;color:#5c5348}
.dia.susp{background:#fbeec4;color:#5f4a08}
.dia.djen{border-color:#14213d;border-width:4px;padding-top:10px}
.dia small{display:block;margin-top:10px;font-size:28px;font-weight:700;color:#14213d}
.n{position:absolute;left:22px;bottom:10px;width:64px;height:48px;border-radius:99px;background:#14213d;color:#fff;
  font-size:28px;font-weight:700;line-height:48px;text-decoration:none}
.n.ultimo{background:#c62828}
#barra{position:absolute;left:120px;top:880px;width:832px;height:112px;border-radius:16px;background:#c9a227;color:#14213d;
  font-size:38px;font-weight:700;line-height:112px;text-align:center}
.placar{position:absolute;left:150px;top:1384px;width:780px;height:112px;border-radius:99px;background:#fff;
  border:3px solid #c9a227;color:#14213d;font:700 56px/104px "Cormorant Garamond",serif;text-align:center}
#p3{background:#14213d;border-color:#14213d;color:#fff;font-size:64px}
#opcao{position:absolute;left:96px;top:800px;width:888px;padding:44px 0;background:#fff;border:2px solid #e6dfd3;
  border-radius:22px;box-shadow:0 18px 40px rgba(20,33,61,.14)}
.recorte{position:relative;overflow:hidden;width:851px;height:66px;margin:0 auto}
.recorte img{position:absolute;width:3110px;left:-653px;top:-1805px}
#locais{position:absolute;left:150px;top:1090px;width:780px;text-align:center;font:700 52px/1.15 "Cormorant Garamond",serif;
  color:#14213d;text-wrap:balance}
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

for (const [id, t] of __ENTRADAS__) {
  tl.fromTo("#" + id, { y: 1920 }, { y: 0, duration: __ENTRADA__, ease: "power4.inOut" }, t);
  if (id !== "final") de(`#${id} .cabeca`, { y: 40, opacity: 0 }, t + 0.3);
}

// gancho: legível desde o primeiro quadro (vira a capa)
tl.fromTo("#gancho h1", { y: 24 }, { y: 0, duration: 0.6, ease: "power3.out" }, 0);
de("#datas-hook", { y: 90, opacity: 0, scale: 0.94 }, 0.6, 0.7, "power4.out");

de("#quadro", { y: 120, opacity: 0 }, 3.85, 0.55, "power4.out");
de("#pausa", { opacity: 0, scale: 1.6 }, 4.35, 0.35, "power4.in");

tl.fromTo("#contagem .n1", { opacity: 0, scale: 0.2 },
  { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.22 }, 8.4);
de("#p1", { y: 30, opacity: 0 }, 9.9, 0.35);
tl.fromTo("#barra", { scale: 1 }, { scale: 1.05, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.inOut" }, 10.0);
tl.set("#p1", { opacity: 0 }, 11.6);
de("#p2", { y: 30, opacity: 0 }, 11.6, 0.3);
tl.fromTo("#contagem .n2", { opacity: 0, scale: 0.2 },
  { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: 0.22 }, 11.9);
tl.set("#p2", { opacity: 0 }, 14.1);
de("#p3", { opacity: 0, scale: 0.8 }, 14.1, 0.45, "back.out(1.7)");

de("#opcao", { x: -220, opacity: 0 }, 17.75, 0.55, "power4.out");
de("#locais", { y: 30, opacity: 0 }, 18.2);

de("#selo-final", { opacity: 0, scale: 1.7 }, 21.3, 0.35, "power4.in");
["#nome", "#assinatura", "#lema", "#teste", "#arroba", "#ressalva"].forEach((alvo, i) =>
  de(alvo, { y: 30, opacity: 0 }, 21.65 + i * 0.12, 0.45));

window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body>
</html>
