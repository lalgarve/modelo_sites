# modelo_sites

Catálogo de modelos de site com diferentes designs. Cada modelo aparece em web, tablet e mobile, e a busca encontra por nome, uso, cor, estilo ou fonte.

Categorias: institucional, blog, portfólio, admin panel e monitoring.

## Ver o catálogo

Abra `index.html` no navegador. Não precisa instalar nada.

## Usar um modelo

Cada modelo é um único arquivo, em `modelos/<nome>/index.html`. Ao copiar, leve também a pasta `fontes/` e ajuste o caminho do `fontes.css` no início do arquivo.

## Acrescentar um modelo

1. Crie `modelos/<nome>/index.html`.
2. Crie `modelos/<nome>/modelo.json`, copiando o de outro modelo. O campo `design` é o nome da pasta em [awesome-design-md-pages](https://github.com/lalgarve/awesome-design-md-pages/tree/main/design-md).
3. Na primeira vez, rode `npm install` e `npx playwright install chromium`.
4. Rode `npm run capturas <nome>` para gerar as três imagens. O comando avisa se a página der erro ou passar da largura da tela.
5. Rode `npm run gerar` para atualizar o catálogo.

`npm test` confere a busca.

## Origem e licenças

- **Designs:** os modelos são inspirados nas descrições do awesome-design-md-pages. Parte delas é MIT e parte segue a [licença do getdesign.md](https://getdesign.md/license), que permite projetos comerciais e de clientes, mas não a republicação dos arquivos `DESIGN.md`. Por isso, eles não são copiados para cá.
- **Marcas:** não há vínculo com as marcas descritas. Não use nomes ou logos delas, nem deixe um site parecido a ponto de confundir.
- **Fontes:** só entram fontes gratuitas para uso comercial. Todas são SIL Open Font License 1.1, com as licenças em `fontes/`. Leve o texto da licença junto quando entregar os arquivos.
- **Conteúdo:** empresas, pessoas e números são fictícios.
