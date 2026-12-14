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
#folha{position:absolute;left:110px;top:760px;width:860px;padding:48px 54px;background:#fffdfa;border:2px solid #e6dfd3;
  border-radius:22px;box-shadow:0 22px 50px rgba(20,33,61,.2)}
#folha h2{margin:16px 0 14px;font:700 68px/1 "Cormorant Garamond",serif;color:#14213d}
#folha p{font-size:40px;line-height:1.5}
#folha mark{color:inherit;background:linear-gradient(#fbe29a,#fbe29a) left center/0% 100% no-repeat;
  -webkit-box-decoration-break:clone}
.crop{position:absolute;overflow:hidden}
.crop img{position:absolute;display:block}
.card{border:2px solid #e6dfd3;border-radius:22px;background:#fff;box-shadow:0 18px 40px rgba(20,33,61,.14)}
.solto{filter:drop-shadow(0 18px 30px rgba(20,33,61,.16));border-radius:36px}
#destaque{position:absolute;left:166px;top:1180px;width:420px;height:142px;border:6px solid #c9a227;border-radius:18px;
  background:rgba(201,162,39,.12)}
#selo-hoje{position:absolute;left:628px;top:1218px;padding:16px 34px;border-radius:99px;background:#c62828;color:#fff;
  font-size:36px;font-weight:700}
#voce{position:absolute;left:130px;top:1110px;width:820px;text-align:center;font:700 58px/1.1 "Cormorant Garamond",serif;
  color:#14213d;text-wrap:balance}
#email{box-shadow:0 30px 80px rgba(20,33,61,.34)}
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
tl.fromTo("#hook h1", { y: 24 }, { y: 0, duration: 0.6, ease: "power3.out" }, 0);
tl.fromTo("#folha", { x: 180, y: 60, rotation: 5, opacity: 0 },
  { x: 0, y: 0, rotation: -1.2, opacity: 1, duration: 0.7, ease: "power4.out" }, 0.5);
tl.to("#marca-texto", { backgroundSize: "100% 100%", duration: 1.0, ease: "power1.inOut" }, 1.7);

tl.fromTo("#lista .ind", { y: 70, opacity: 0, scale: 0.92 },
  { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.4)", stagger: 0.16 }, 4.75);

de("#datas", { y: 90, opacity: 0 }, 8.75, 0.6, "power4.out");
de("#destaque", { opacity: 0, scale: 1.18 }, 10.6, 0.4);
de("#selo-hoje", { opacity: 0, scale: 0.6 }, 11.3, 0.4, "back.out(2)");

de("#aviso", { x: -200, opacity: 0 }, 14.15, 0.6, "power4.out");
de("#voce", { y: 30, opacity: 0 }, 14.55);

de("#calendario", { y: 120, opacity: 0 }, 17.25, 0.55, "power4.out");
de("#email", { x: 1100, opacity: 1 }, 18.55, 0.6, "power4.out");

de("#selo-final", { opacity: 0, scale: 1.7 }, 21.4, 0.35, "power4.in");
["#nome", "#assinatura", "#lema", "#teste", "#arroba", "#ressalva"].forEach((alvo, i) =>
  de(alvo, { y: 30, opacity: 0 }, 21.75 + i * 0.12, 0.45));

window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body>
</html>
