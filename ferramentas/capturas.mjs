// Fotografa os modelos em web, tablet e mobile. Uso: npm run capturas [pasta-do-modelo ...]
import { mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const pasta = new URL('../modelos/', import.meta.url);
const telas = { web: [1440, 900, 1], tablet: [820, 1180, 1], mobile: [390, 844, 1.5] };
const ids = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(pasta);
const navegador = await chromium.launch();
let falhas = 0;

for (const [tela, [width, height, deviceScaleFactor]] of Object.entries(telas)) {
  const pagina = await navegador.newPage({ viewport: { width, height }, deviceScaleFactor });
  for (const id of ids) {
    const erros = [];
    const anotar = e => erros.push(e.message);
    pagina.on('pageerror', anotar);
    await pagina.goto(new URL(`${id}/index.html`, pasta).href);
    await pagina.evaluate(() => document.fonts.ready);
    const sobra = await pagina.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (sobra > 0) erros.push(`a página passa ${sobra} px da largura da tela`);
    mkdirSync(new URL(`${id}/capturas/`, pasta), { recursive: true });
    await pagina.screenshot({ path: fileURLToPath(new URL(`${id}/capturas/${tela}.jpg`, pasta)), type: 'jpeg', quality: 82 });
    pagina.off('pageerror', anotar);
    falhas += erros.length;
    console.log(`${id} ${tela}: ${erros.join('; ') || 'ok'}`);
  }
}
await navegador.close();
process.exitCode = falhas ? 1 : 0;
