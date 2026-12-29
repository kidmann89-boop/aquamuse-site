# Aquamuse

Витрина [aquamuse.store](https://aquamuse.store/) публикуется через GitHub Pages из ветки main.

## Каталог

Товары, цены, размеры, остатки, скидки и порядок карточек меняются в админке.
Витрина получает JSON из https://admin.aquamuse.store/api/catalog-sync.
Поля table.cols, table.rows и _json входят в ответ админки. Подключение Google Таблиц не требуется.
Карточки каталога и избранного создаются в script.js по коду товара.
Перед оформлением заказа витрина проверяет доступность через /api/order-availability.

## Публикация

Работайте от свежей origin/main в репозитории https://github.com/kidmann89-boop/aquamuse-site.
Проверяйте diff и отправляйте в main только файлы задачи без принудительной перезаписи истории.
После push проверьте [GitHub Actions](https://github.com/kidmann89-boop/aquamuse-site/actions/workflows/pages.yml) и опубликованный сайт.

.github/workflows/pages.yml запускается при push в main, вручную и по расписанию каждые 15 минут.
Сборка создаёт страницы моделей и подборок, миниатюры и sitemap.xml в _site.
По расписанию публикация пропускается, если контрольная сумма каталога не изменилась.
При пустом каталоге сборка останавливается, сохраняя предыдущую публикацию.

## Локальная проверка

Запускайте из корня репозитория с Node.js 22. Папка _site должна отсутствовать перед сборкой.

```sh
npm ci --prefix .github --no-audit --no-fund
node --check script.js
node --test .github/model.test.cjs
node .github/build.cjs
node .github/check-photos.cjs
```

Для повторяемой проверки можно передать путь к сохранённому JSON первым аргументом build.cjs, а новую папку результата вторым.
