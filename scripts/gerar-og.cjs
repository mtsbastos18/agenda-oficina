/**
 * Gera public/oficinas/<slug>/og.jpg (1200x630) a partir do nome e das cores da oficina.
 * Útil enquanto a oficina não tem uma arte própria. Requer Playwright:
 *   npx -y playwright@latest install chromium   (uma vez)
 *   node scripts/gerar-og.cjs <slug> "<Nome>" "#corPrimaria" "#corSecundaria"
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [slug, nome, primaria, secundaria] = process.argv.slice(2);
if (!slug || !nome || !primaria || !secundaria) {
  console.error('Uso: node scripts/gerar-og.cjs <slug> "<Nome>" "#primaria" "#secundaria"');
  process.exit(1);
}
const dir = path.join(__dirname, '..', 'public', 'oficinas', slug);
const favicon = path.join(dir, 'favicon.svg');
const icone = fs.existsSync(favicon)
  ? fs.readFileSync(favicon, 'utf8').replace('<svg', '<svg width="120" height="120"')
  : '';
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<body style="margin:0;width:1200px;height:630px;background:${primaria};font-family:system-ui,sans-serif;color:#fff;display:flex;flex-direction:column;justify-content:center;padding:80px;box-sizing:border-box">
    <div style="width:120px;height:120px;border-radius:28px;box-shadow:0 0 0 6px rgba(255,255,255,.25)">${icone}</div>
    <div style="font-size:76px;font-weight:800;margin-top:36px">${esc(nome)}</div>
    <div style="font-size:40px;margin-top:12px;opacity:.92">Orçamento em 1 minuto pelo WhatsApp</div>
    <div style="margin-top:40px;background:${secundaria};color:#111827;font-weight:700;font-size:32px;padding:16px 28px;border-radius:999px;align-self:flex-start">Peça agora →</div></body>`);
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, 'og.jpg'), type: 'jpeg', quality: 85 });
  await browser.close();
  console.log(`Gerado: public/oficinas/${slug}/og.jpg`);
})();
