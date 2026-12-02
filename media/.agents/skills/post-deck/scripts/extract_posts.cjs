// Extrai as cartelas de um kit de postagens (apresentacao-despert-postagens.html) em PNG 1080x1350.
// Uso: node extract_posts.cjs <arquivo.html> [pasta-de-saida]
// Requer: npm install --no-save playwright  (e Chrome, Chromium ou Edge instalado, ou CHROME_PATH)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

function achaNavegador() {
  const candidatos = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return candidatos.find((c) => fs.existsSync(c));
}

(async () => {
  const entrada = process.argv[2];
  if (!entrada) { console.error('Uso: node extract_posts.cjs <arquivo.html> [pasta-de-saida]'); process.exit(1); }
  const htmlPath = path.resolve(entrada);
  const saida = path.resolve(process.argv[3] || path.join(path.dirname(htmlPath), 'imagens'));
  fs.mkdirSync(saida, { recursive: true });

  const browser = await chromium.launch({ executablePath: achaNavegador(), headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 }, deviceScaleFactor: 1 });
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  // força escala 1:1 e esconde a interface do kit (barra, intro, etiqueta, legenda)
  await page.addStyleTag({ content: `
    :root { --e: 1 !important; }
    .barra, .intro, .etiqueta, .legenda { display: none !important; }
    .cartela-wrap { box-shadow: none !important; border-radius: 0 !important; margin: 0 0 40px 0 !important; width: 1080px !important; height: 1350px !important; }
    .deck { width: 1080px !important; padding: 0 !important; }
    .slide { margin: 0 0 40px 0 !important; }
  ` });
  await page.waitForTimeout(1500);

  const cartelas = await page.$$('.cartela-wrap');
  console.log(`Encontradas ${cartelas.length} cartelas.`);
  for (let i = 0; i < cartelas.length; i++) {
    const arquivo = path.join(saida, `postagem-${String(i + 1).padStart(2, '0')}.png`);
    await cartelas[i].screenshot({ path: arquivo, type: 'png' });
    console.log('Salvo:', arquivo);
  }
  await browser.close();
  console.log('Extração concluída.');
})();