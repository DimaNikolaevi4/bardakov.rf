# Разделы «Обучение» и «Абитуриенту»: миграция контента, 29.12.2026

Сверка со старым живым сайтом (разделы `/obuchenie` и `/abiturientu`),
архивом `old/new-stack/site/{obuchenie,abiturientu}` и таблицей редиректов
`migration-source/redirects.csv`. Задачи плана: `old-inventory` (отбор контента) и
`migration-stage` (перенос страниц).

## 1. Что сделано

Заполнены все 9 страниц-заглушек в разделах «Обучение» и «Абитуриенту» и добавлены
недостающие маршруты со старых адресов — всего 28 страниц:

- «Обучение» — 16 страниц (было 5 заглушек: хаб, КИП, ПМ.02, электромонтёр, КСК;
  добавлены перечень и 9 практических работ КИП, раздел 1 лекций ПМ.02);
- «Абитуриенту» — 12 страниц (было 4 заглушки: хаб, профессии, специальности,
  документация; добавлены 6 страниц профессий и 2 специальности).

Главная страница и `/privacy/` не менялись.

## 2. Структура раздела «Обучение»

| URL | Файл | Что на странице |
|---|---|---|
| `/obuchenie/` | `src/content/obuchenie/index.njk` | Хаб: вступление, карточки направлений (КИП, ПМ.02, электромонтёр, КСК), блок «Зачем учиться» с цитатой Коменского, 5 методических документов |
| `/obuchenie/kip/` | `src/content/obuchenie/kip/index.njk` | Профессия 15.01.31 «Мастер КИПиА»: описание, факты, чему учат, практика, галерея, ссылки на практические работы и страницу для абитуриентов |
| `/obuchenie/kip/prakticheskie-kip/` | `src/content/obuchenie/kip/prakticheskie-kip/index.njk` + `src/_data/obuchenie_kip_prakt.json` | Перечень 9 практических работ МДК 01.05 с краткими описаниями |
| `/obuchenie/kip/prakticheskie-kip/prakticheskaya-rabota-no1/` … `no9/` | 9 файлов `prakticheskaya-rabota-no1.njk` … `no9.njk` | Отдельная страница каждой работы: цель, ход, расчётные формулы/схемы (у №1 — илюстрации заземления), ссылки «предыдущая/следующая» |
| `/obuchenie/elektromonter/` | `src/content/obuchenie/elektromonter.njk` | Профессия 13.01.10: описание, факты, подготовка, практика, галерея; 4 методических указания без файлов (в архиве их нет) |
| `/obuchenie/ksk/` | `src/content/obuchenie/ksk.njk` | Специальность 09.02.01 «Компьютерные системы и комплексы»: описание, факты, карьерные направления, лаборатории, галерея, ссылка на страницу специальности |
| `/obuchenie/pm02/lektsii/` | `src/content/obuchenie/pm02/lektsii/index.njk` | Хаб лекций ПМ.02: описание модуля и карточка раздела 1 |
| `/obuchenie/pm02/lektsii/razdel-1/` | `src/content/obuchenie/pm02/lektsii/razdel-1/index.njk` | Новый раздел: монтаж, наладка и калибровка систем автоматизации; материалы по микропроцессорным модулям ввода аналоговых сигналов |

## 3. Структура раздела «Абитуриенту»

| URL | Файл | Что на странице |
|---|---|---|
| `/abiturientu/` | `src/content/abiturientu/index.njk` | Хаб: вступление, карточки «Профессии» и «Специальности», шаги поступления, блок документов, ссылки на все программы |
| `/abiturientu/professii/` | `src/content/abiturientu/professii/index.njk` + `src/_data/abiturientu_professii.json` | Список 6 профессий с карточками (код, форма, срок, бюджет/внебюджет) |
| `/abiturientu/professii/08-01-07-master-obshchestroitelnykh-rabot/` | `…/08-01-07-master-obshchestroitelnykh-rabot.njk` | Профессия 08.01.07: описание, факты, предметы, практика, галерея (3 фото) |
| `/abiturientu/professii/13-01-10-elektromonter/` | `…/13-01-10-elektromonter.njk` | Профессия 13.01.10: описание, факты, предметы, практика, галерея (3 фото) |
| `/abiturientu/professii/15-01-05-svarshchik/` | `…/15-01-05-svarshchik.njk` | Профессия 15.01.05: описание, факты, предметы, практика, галерея (3 фото) |
| `/abiturientu/professii/15-01-31-master-kip/` | `…/15-01-31-master-kip.njk` | Профессия 15.01.31: описание, факты, предметы, практика, галерея (3 фото) |
| `/abiturientu/professii/43-01-09-povar-konditer/` | `…/43-01-09-povar-konditer.njk` | Профессия 43.01.09: описание, факты, предметы, практика, галерея (3 фото) |
| `/abiturientu/professii/prodavets-kontroler-kassir/` | `…/prodavets-kontroler-kassir.njk` | Профессия 38.01.02: описание, факты, предметы, практика, галерея (3 фото) |
| `/abiturientu/spetsialnosti/` | `src/content/abiturientu/spetsialnosti/index.njk` + `src/_data/abiturientu_spetsialnosti.json` | Список 2 специальностей с карточками |
| `/abiturientu/spetsialnosti/ekonomika-i-bukhgalterskij-uchet/` | `…/ekonomika-i-bukhgalterskij-uchet.njk` | Специальность 38.02.01: описание, факты, предметы, практика, кабинеты и галерея (3 фото) |
| `/abiturientu/spetsialnosti/kompyuternye-sistemy-i-kompleksy/` | `…/kompyuternye-sistemy-i-kompleksy.njk` | Специальность 09.02.01: описание, факты, предметы, практика, лаборатории и галерея (3 фото) |
| `/abiturientu/dokumentatsiya/` | `src/content/abiturientu/dokumentatsiya.njk` | Документы приёмной комиссии: перечень, правила подачи, контакты и ссылки на документы |

Тексты перенесены с фактами со старого сайта и из `new-stack`; вступления хабов и
страницы программ переписаны без канцелярита. Служебная заглушка «Содержание практической
работы будет добавлено позднее» в работах КИП убрана, оставлены реальные вводные тексты.
Для 4 методических указаний электромонтёра файлов в архиве не нашлось — оставлены
названия без ссылок (не выдумывались).

## 4. Документы на хостинге

В git PDF/DOCX не коммитятся (правило `docs/large-files-strategy.md`). 5 файлов загружены
в `~/bardakov.rf-v2/large-media/documents/obuchenie/` и отдаются через
`/assets/documents/obuchenie/...` (symlink `assets/documents` → `large-media/documents`):

| Файл | Откуда | Размер | Content-Type |
|---|---|---:|---|
| `materialovedenie-kurs-lektsiy.pdf` | `joomla/images/pdf/obychen/` | 1,4 МБ | `application/pdf` |
| `pr-mdk-03-02-kip-3-kurs.docx` | `new-stack/site/assets/docs/obuchenie/` | 8,9 МБ | `…wordprocessingml.document` |
| `pr-mdk-03-02-kip-4-kurs.docx` | `new-stack/site/assets/docs/obuchenie/` | 14,6 МБ | `…wordprocessingml.document` |
| `kompyuternye-seti.pdf` | `joomla/dok24/` | 438 КБ | `application/pdf` |
| `praktikum-kompyuternoe-modelirovanie.doc` | `joomla/dok24/` | 553 КБ | `application/msword` |

Все 5 файлов проверены запросами: HTTP 200, корректные `Content-Type`/`Content-Length`.
Данные для карточек — в `src/_data/obuchenie_docs.json`.

## 5. Изображения

- «Обучение»: `src/assets/images/obuchenie/` — портреты `kip-lab-1/2.webp` (600×800),
  `elektro-lab-1/2.webp` (1024×768), `slesarnaya-masterskaya.webp`, `ksk-lab-1..3.webp`
  (1024×768); схемы к ПР №1 — `prakt-01-zazemlenie.png`, `prakt-01-shema-1/2.png`.
  Портреты добавлены в `IMAGE_TARGETS` (`.eleventy.js`) для ресайзов 320/480/600–720 px.
  Галереи вставляются обычными `<img>` с `width`/`height` и `loading="lazy"`.
- «Абитуриенту»: `src/assets/images/abiturientu/` — `hub-ksk.webp` (в `IMAGE_TARGETS`),
  галереи профессий и специальностей: `stroitel-1..3`, `svarshchik-1..3`, `povar-1..3`,
  `prodavec-1..3`, `buhgalter-1..3`, `ksk-1..3` (WebP, ширина 960–1200 px).
- Подписи к фото в `new-stack` у 8 страниц не совпадали с содержимым снимков — после
  просмотра изображений подписи, `alt` и `aria-label` исправлены на реальные
  (например, «Лаборатория информационных технологий», «Стенд электротехники»,
  «Учебный сварочный пост», «Тренажёр сварщика», «Кабинет экономики»).

## 6. Стили и инфраструктура

- `src/styles/components.css`: добавлены `.article-figures` / `.article-figure` (иллюстрации
  в практических работах) и `.info-card__meta` (метаданные карточек), у `.article-nav .btn`
  выровнены кнопки навигации.
- `.eleventy.js`: расширен `IMAGE_TARGETS` для новых портретов (`obuchenie/kip-lab-1/2.webp`
  320/480/600, `obuchenie/elektro-lab-1.webp` 320/480/720, `obuchenie/ksk-lab-1.webp`
  320/480/720, `abiturientu/hub-ksk.webp` 320/480/720).
- `src/content/sitemap.xml`: добавлены новые URL, у разделов `obuchenie` и `abiturientu`
  обновлён `lastmod` — всего в карте сайта 50 URL, все соответствуют собранным страницам.
- `docs/old-inventory.md`: актуализирована дата, исправлена таблица «Что брать для миграции»
  (хостинг документов, `menu.yaml`, `contacts.yaml`, `migration-source/redirects.csv`,
  `robots.txt`), добавлен раздел «Отбор контента и статус миграции на 29.12.2026».
- Новых npm-зависимостей нет (использованы существующие `sharp`/`@11ty/eleventy-img`),
  сторонние сервисы/иконки не добавлялись — только существующий сабсет Bootstrap Icons.

## 7. Проверка

- `npm run build` — без ошибок (53 HTML-страницы, включая Pagefind).
- `node scripts/validate-frontmatter.js` — 52/52 файла валидны.
- `npx html-validate` по всем 28 новым/изменённым страницам — 0 ошибок
  (заголовки в frontmatter сокращены, чтобы `title + " - Бардаков.рф"` укладывался в 70 символов).
- `py -X utf8 scripts/check-links.py` — проверено 53 HTML-файла; 47 «битых» ссылок —
  только `/assets/documents/*` и `/assets/video/*`, которые лежат на хостинге и локально
  отсутствуют (ожидаемо).
- Headless Chrome (1366×900 и 390×844): 56 загрузок страниц (28 × desktop/mobile) —
  0 ошибок консоли, 0 исключений, 0 ответов HTTP ≥400, нет битых/незагруженных изображений,
  нет горизонтальной прокрутки; проверено 62 внутренние ссылки — 0 битых; все URL из
  sitemap соответствуют собранным страницам.
- Выборочно просмотрены скриншоты (десктоп и мобильный): хаб «Обучение», ПР №1,
  «Абитуриенту», «Повар, кондитер», «КСК» — вёрстка корректна.

## 8. Что осталось / ограничения

- Методические указания «Электромонтёр» (ПР ПМ 01 МДК 01.02, ПР ПМ 03 МДК 03.01, ЛПР,
  ПР ПМ 02 МДК 02.01) — файлов в архиве нет; появятся — загрузить в
  `large-media/documents/obuchenie/` и добавить в `src/_data/obuchenie_docs.json`.
- Новые документы приёмной комиссии, если появятся, добавлять в `src/_data/obuchenie_docs.json`
  или соответствующую страницу «Документация» и на хостинг.
- `portfolio-certificates` остаётся в backlog у владельца (снята с активного плана 26.12.2026).
- Остальные разделы сайта — «Обо мне» и «Воспитание» — уже наполнены; главная и
  `/privacy/` по условию задачи не трогались.
