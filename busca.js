// Busca do catálogo: ignora acentos, aceita começo de palavra e tolera um erro de digitação.
(function (raiz) {
  const normalizar = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const palavras = t => normalizar(t).split(/[^a-z0-9#]+/).filter(Boolean);
  const IGNORAR = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'com', 'para', 'um', 'uma', 'o', 'a', 'site', 'sites', 'modelo', 'modelos']);

  // Verdadeiro se as palavras diferem por no máximo uma letra trocada, a mais, a menos ou invertida.
  function quaseIgual(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) {
      return a.slice(i + 1) === b.slice(i + 1) ||
        (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    }
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }

  const cache = new WeakMap();
  function indice(m) {
    if (!cache.has(m)) {
      cache.set(m, [
        [8, palavras(m.nome)],
        [6, palavras(m.categoriaNome + ' ' + m.categoria + ' ' + m.sinonimos.join(' '))],
        [5, palavras(m.tags.join(' ') + ' ' + m.tom)],
        [4, palavras(m.design + ' ' + m.fontes.join(' ') + ' ' + m.cores.join(' '))],
        [1, palavras(m.descricao)]
      ]);
    }
    return cache.get(m);
  }

  function nota(termo, m, tolerante) {
    let melhor = 0;
    for (const [peso, lista] of indice(m)) {
      for (const p of lista) {
        if (p === termo) melhor = Math.max(melhor, peso * 3);
        else if (p.startsWith(termo)) melhor = Math.max(melhor, peso * 2);
        else if (tolerante && termo.length >= 5 && quaseIgual(termo, p)) melhor = Math.max(melhor, peso);
      }
    }
    return melhor;
  }

  // Todos os termos precisam aparecer. A tolerância a erros só entra quando um termo não existe em nenhum modelo.
  function buscar(modelos, consulta) {
    const todos = palavras(consulta);
    const uteis = todos.filter(t => !IGNORAR.has(t));
    if (!uteis.length) return modelos.slice();
    const termos = uteis.map(t => [t, !modelos.some(m => nota(t, m, false))]);
    return modelos
      .map(m => [m, termos.map(([t, tolerante]) => nota(t, m, tolerante))])
      .filter(([, notas]) => notas.every(Boolean))
      .sort((a, b) => b[1].reduce((x, y) => x + y) - a[1].reduce((x, y) => x + y))
      .map(([m]) => m);
  }

  raiz.buscar = buscar;
})(typeof window === 'undefined' ? globalThis : window);
