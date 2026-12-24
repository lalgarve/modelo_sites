import test from 'node:test';
import assert from 'node:assert/strict';
import '../busca.js';

const base = { categoria: 'x', categoriaNome: 'X', sinonimos: [], tags: [], tom: 'claro', design: 'd', fontes: [], cores: [], descricao: '' };
const modelos = [
  { ...base, nome: 'Ana', categoriaNome: 'Portfólio', tags: ['pastel'] },
  { ...base, nome: 'Vigia', categoriaNome: 'Monitoring', sinonimos: ['dashboard'], tags: ['roxo'], tom: 'escuro' },
  { ...base, nome: 'Estoque', categoriaNome: 'Admin panel', sinonimos: ['dashboard'], tags: ['azul'], descricao: 'Painel com roxo discreto' }
];
const nomes = q => globalThis.buscar(modelos, q).map(m => m.nome);

test('busca vazia ou só com palavras genéricas devolve tudo', () => {
  assert.equal(nomes('').length, 3);
  assert.equal(nomes('modelos de site').length, 3);
});
test('ignora acentos e maiúsculas', () => assert.deepEqual(nomes('PORTFOLIO'), ['Ana']));
test('acha pelo começo da palavra', () => assert.deepEqual(nomes('dash'), ['Vigia', 'Estoque']));
test('exige todos os termos', () => assert.deepEqual(nomes('dashboard escuro'), ['Vigia']));
test('ordena por relevância', () => assert.deepEqual(nomes('roxo'), ['Vigia', 'Estoque']));
test('tolera um erro de digitação', () => assert.deepEqual(nomes('dashbaord azul'), ['Estoque']));
test('devolve vazio quando nada combina', () => assert.deepEqual(nomes('padaria'), []));
