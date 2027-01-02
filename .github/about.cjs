const {json}=require('../model.js');
module.exports=function about({store,header,footer,scripts,style,version}) {
  const title='О магазине Aquamuse — женское бельё и бра-фиттинг в Бишкеке';
  const url='https://aquamuse.store/o-nas.html';
  const description='Как проходит подбор белья в Aquamuse, где находится шоурум в Бишкеке и как заказать доставку через WhatsApp.';
  const schema={'@context':'https://schema.org','@type':'AboutPage',url,name:title,description,
    inLanguage:'ru',mainEntity:store,breadcrumb:{'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'Aquamuse',item:store.url},
      {'@type':'ListItem',position:2,name:'О нас',item:url}]}};
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  ${style}
  <link rel="stylesheet" href="guides.css?v=${version}">
  <script type="application/ld+json" id="about-schema">${json(schema)}</script>
  ${scripts}
</head>
<body>
  ${header}
  <main class="guide">
    <nav aria-label="Хлебные крошки"><a href="/">Aquamuse</a> / О нас</nav>
    <h1>О магазине Aquamuse</h1>
    <p class="guide-lead">В нашем шоуруме в Бишкеке можно подобрать бюстгальтер вместе со специалистом, сравнить несколько фасонов и собрать комплект, выбрав размер верха и низа отдельно.</p>
    <img class="about-photo" src="assets/salon-podbor-fit-check.jpg" alt="Проверка посадки бюстгальтера на примерке в Aquamuse">
    <article>
      <h2>Чем поможет бра-фиттер</h2>
      <p>Расскажите, когда бельё начинает мешать. Например, если бретели давят на плечи, специалист проверит, как держится пояс и подходит ли объём чашек. Затем предложит несколько моделей и покажет, как настроить посадку.</p>
      <p>На примерке можно сесть, наклониться, поднять руки и проверить, остаётся ли бельё на месте. Возьмите с собой любимую футболку или платье, чтобы увидеть, как лежит ткань поверх чашек.</p>
      <p>Обычно подбор занимает 30–45 минут. Индивидуальный подбор без покупки стоит 2&nbsp;000 сом.</p>
      <a class="button primary" href="podbor-byustgaltera-bishkek.html">Как проходит бра-фиттинг</a>
      <h2 id="zakaz">Доставка и оплата в Бишкеке</h2>
      <p>Выберите модель и размер в каталоге. Заказ оформляем в WhatsApp. До оплаты уточните у нас наличие, стоимость доставки и время получения.</p>
      <p>После 100% предоплаты за товар отправляем заказ по Бишкеку через Яндекс Доставку. Доставка оплачивается отдельно.</p>
      <a class="button primary" href="catalog.html">Открыть каталог</a>
    </article>
    <aside>
      <h2>Шоурум Aquamuse</h2>
      <p>Бишкек, ул. Медерова, 44/1 · внутри Craft Shop, 1-й этаж<br>Часы работы — 10:00–20:00. Согласуйте время индивидуальной примерки заранее.</p>
      <a href="${store.hasMap[0]}" target="_blank" rel="noopener">Aquamuse в 2ГИС</a>
      <a href="${store.hasMap[1]}" target="_blank" rel="noopener">Aquamuse на Google Картах</a>
      <a href="https://wa.me/996550333087">WhatsApp · +996 550 333 087</a>
      <a href="${store.sameAs[0]}">Instagram · @aquamuse.kg</a>
    </aside>
  </main>
  ${footer}
</body>
</html>\n`;
};
