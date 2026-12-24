{
  const { categorias, modelos } = window.CATALOGO;
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const TELAS = { web: ['Web', 1440, 900], tablet: ['Tablet', 820, 1180], mobile: ['Mobile', 390, 844] };
  const pressionar = (grupo, teste) => { for (const b of grupo.querySelectorAll('button')) b.setAttribute('aria-pressed', teste(b)); };
  let categoria = '', tela = 'todas', vista = 'todas', atual = null, rolagem = 0;

  function listar() {
    const achados = window.buscar(modelos, $('q').value);
    const visiveis = achados.filter(m => !categoria || m.categoria === categoria);
    $('cats').innerHTML = [['', 'Todos', achados.length], ...categorias.map(c => [c.id, c.nome, achados.filter(m => m.categoria === c.id).length])]
      .map(([id, nome, n]) => `<button data-c="${id}" aria-pressed="${id === categoria}">${esc(nome)}<span>${n}</span></button>`).join('');
    $('qtd').textContent = visiveis.length === 1 ? '1 modelo' : `${visiveis.length} modelos`;
    $('grade').innerHTML = visiveis.map(m => `<a class="cartao" href="#${m.id}"><div class="palco ${tela === 'todas' ? '' : 'so ' + tela}">${
      Object.keys(TELAS).map(t => `<img class="${t}" src="modelos/${m.id}/capturas/${t}.jpg" alt="${esc(m.nome)} em ${TELAS[t][0].toLowerCase()}" loading="lazy">`).join('')
    }</div><div class="nome"><h2>${esc(m.nome)}</h2><span>${esc(m.categoriaNome)}</span></div><p>${esc(m.descricao)}</p></a>`).join('') ||
      '<div class="vazio"><b>Nenhum modelo encontrado</b><p>Tente uma palavra mais geral, como “dashboard”, “escuro” ou “verde”.</p><button class="bt" id="limpar">Limpar busca e filtros</button></div>';
  }

  // Cada tela é um iframe na largura real do aparelho, reduzido para caber.
  function ajustar() {
    if (!atual) return;
    const area = $('telas'), ids = vista === 'todas' ? Object.keys(TELAS) : [vista];
    const largura = area.clientWidth, empilhar = ids.length > 1 && innerWidth <= 760;
    const vao = parseFloat(getComputedStyle(area).columnGap) || 0;
    const altura = Math.max(420, innerHeight - 190);
    for (const id of ids) {
      const [, w, h] = TELAS[id];
      let escala;
      if (ids.length === 1) escala = Math.min(1, largura / w, id === 'web' ? 1 : altura / h);
      else if (empilhar) escala = Math.min(largura / w, id === 'web' ? 1 : id === 'tablet' ? .4 : .7);
      else escala = (largura - 2 * vao) * { web: .6, tablet: .25, mobile: .15 }[id] / w;
      const fig = $('t-' + id), quadro = fig.querySelector('.quadro'), f = fig.querySelector('iframe');
      const alto = id === 'web' && ids.length === 1 ? Math.max(h, altura / escala) : h;
      quadro.style.width = w * escala + 'px';
      quadro.style.height = alto * escala + 'px';
      f.style.cssText = `width:${w}px;height:${alto}px;transform:scale(${escala})`;
    }
  }

  function mostrarVista() {
    $('telas').classList.toggle('tudo', vista === 'todas');
    for (const id in TELAS) $('t-' + id).hidden = vista !== 'todas' && vista !== id;
    pressionar($('vista'), b => b.dataset.t === vista);
    ajustar();
  }

  function abrir(m) {
    if (!atual) rolagem = scrollY;
    atual = m;
    const url = `modelos/${m.id}/index.html`;
    $('ficha').innerHTML = `<div class="w fcab"><a class="bt" href="#">Voltar</a><h1 tabindex="-1">${esc(m.nome)}</h1>
      <div class="seg" id="vista" role="group" aria-label="Tela"><button data-t="todas">Todas</button>${Object.entries(TELAS).map(([t, x]) => `<button data-t="${t}">${x[0]}</button>`).join('')}</div>
      ${window.top === window ? `<a class="bt" href="${url}" target="_blank" rel="noopener">Abrir sozinho</a>` : ''}</div>
      <div class="vista"><div class="w"><div class="telas" id="telas">${Object.entries(TELAS).map(([t, x]) => `<figure class="tela" id="t-${t}"><figcaption>${x[0]} <span>${x[1]} px</span></figcaption><div class="quadro"><iframe src="${url}" title="${esc(m.nome)} em ${x[0].toLowerCase()}"></iframe></div></figure>`).join('')}</div></div></div>
      <div class="w dados"><div><p class="d">${esc(m.descricao)}</p></div>
      <div><section><h2>Cores</h2><div class="cores">${m.cores.map(c => `<span><i style="background:${esc(c)}"></i>${esc(c)}</span>`).join('')}</div></section><section><h2>Fontes</h2><p>${esc(m.fontes.join(', '))}</p></section></div>
      <div><section><h2>Buscar parecidos</h2><div class="tags">${m.tags.map(t => `<button>${esc(t)}</button>`).join('')}</div></section><section><h2>Origem do design</h2><p>Inspirado na <a href="https://github.com/lalgarve/awesome-design-md-pages/blob/main/design-md/${encodeURIComponent(m.design)}/DESIGN.md">descrição “${esc(m.design)}”</a>. Sem vínculo com a marca.</p></section></div></div>`;
    $('lista').hidden = true;
    $('ficha').hidden = false;
    document.title = m.nome + ' · Modelos de sites';
    scrollTo(0, 0);
    mostrarVista();
    $('ficha').querySelector('h1').focus({ preventScroll: true });
  }

  function rota() {
    const m = modelos.find(x => x.id === location.hash.slice(1));
    if (m) return abrir(m);
    const voltando = atual;
    atual = null;
    $('ficha').hidden = true;
    $('ficha').innerHTML = '';
    $('lista').hidden = false;
    document.title = 'Modelos de sites';
    if (voltando) scrollTo(0, rolagem);
  }

  $('q').addEventListener('input', listar);
  $('cats').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    categoria = b.dataset.c;
    listar();
    $('cats').querySelector('[aria-pressed=true]').focus();
  });
  $('tela').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    tela = b.dataset.t;
    pressionar($('tela'), x => x === b);
    listar();
  });
  $('grade').addEventListener('click', e => {
    if (e.target.id !== 'limpar') return;
    $('q').value = '';
    categoria = '';
    listar();
    $('q').focus();
  });
  $('ficha').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.t) { vista = b.dataset.t; mostrarVista(); return; }
    $('q').value = b.textContent;
    categoria = '';
    rolagem = 0;
    listar();
    location.hash = '';
  });
  addEventListener('hashchange', rota);
  addEventListener('resize', ajustar);
  listar();
  rota();
}
