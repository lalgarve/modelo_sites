// Lê modelos/*/modelo.json, confere os campos e escreve catalogo.js.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const ler = c => JSON.parse(readFileSync(new URL(c, raiz), 'utf8'));
const categorias = ler('categorias.json');
const erros = [];

const modelos = readdirSync(new URL('modelos/', raiz), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort().map(id => {
  const m = ler(`modelos/${id}/modelo.json`);
  const erro = t => erros.push(`${id}: ${t}`);
  if (!/^[a-z0-9-]+$/.test(id)) erro('o nome da pasta só pode ter letras minúsculas, números e hífen');
  for (const campo of ['nome', 'descricao', 'design', 'tom']) if (typeof m[campo] !== 'string' || !m[campo]) erro(`falta "${campo}"`);
  for (const campo of ['cores', 'fontes', 'tags']) if (!Array.isArray(m[campo]) || !m[campo].length) erro(`falta a lista "${campo}"`);
  if (!existsSync(new URL(`modelos/${id}/index.html`, raiz))) erro('falta index.html');
  const c = categorias.find(x => x.id === m.categoria);
  if (!c) erro(`categoria desconhecida "${m.categoria}"`);
  return { id, ...m, categoriaNome: c?.nome, sinonimos: c?.sinonimos };
});

if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
const dados = { categorias: categorias.map(({ id, nome }) => ({ id, nome })), modelos };
writeFileSync(new URL('catalogo.js', raiz), `// Gerado por "npm run gerar". Não edite à mão.\nwindow.CATALOGO = ${JSON.stringify(dados, null, 2)};\n`);
console.log(`${modelos.length} modelos no catálogo`);
