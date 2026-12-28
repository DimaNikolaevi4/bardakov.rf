# Раздел «Воспитание»: наполнение, 28.12.2026

Сверка со старым живым сайтом `https://бардаков.рф/vospitanie` и архивом `old/`
(`old/new-stack/site/vospitanie`, `old/joomla/images/pdf/{razgovor,vospitanie}`).

## 1. Структура раздела

Меню (`src/_data/menu.yaml`): «Воспитание» → «Для родителей», «Разговоры о важном»,
«Советы студентам», «Нормативные документы».

| URL | Файл | Что на странице |
|---|---|---|
| `/vospitanie/` | `src/content/vospitanie/index.njk` | Хаб: вступление о классном руководстве, цитата Макаренко, 4 карточки подразделов, галерея «Общественная работа студентов» (6 фото) |
| `/vospitanie/dlya-roditelej/` | `src/content/vospitanie/dlya-roditelej.njk` | Хаб для родителей: вступление о подростковом возрасте, цитата Локка, 6 карточек статей |
| `/vospitanie/dlya-roditelej/16-vazhnykh-pravil-pro-eto/` | `…/16-vazhnykh-pravil-pro-eto.njk` | Полный текст статьи «16 важных правил про „Это!“» |
| `/vospitanie/dlya-roditelej/kak-ne-dopustit-suitsid-u-podrostka/` | `…/kak-ne-dopustit-suitsid-u-podrostka.njk` | Полный текст статьи |
| `/vospitanie/dlya-roditelej/prakticheskie-sovety-roditelyam-vo-vremya-ekzamena/` | `…/prakticheskie-sovety-roditelyam-vo-vremya-ekzamena.njk` | Полный текст статьи |
| `/vospitanie/dlya-roditelej/nuzhno-li-obsuzhdat-s-rebenkom-temu-alkogolya-i-narkotikov/` | `…/nuzhno-li-obsuzhdat-s-rebenkom-temu-alkogolya-i-narkotikov.njk` | Полный текст статьи |
| `/vospitanie/dlya-roditelej/kak-pomoch-podrostku-spravlyatsya-so-stressom/` | `…/kak-pomoch-podrostku-spravlyatsya-so-stressom.njk` | Полный текст статьи |
| `/vospitanie/dlya-roditelej/yuridicheskaya-otvetstvennost/` | `…/yuridicheskaya-otvetstvennost.njk` | Полный текст статьи (КоАП и УК РФ) |
| `/vospitanie/razgovory-o-vazhnom/` | `src/content/vospitanie/razgovory-o-vazhnom.njk` + `src/_data/vospitanie_razgovory.json` | Вступление, цитата Дистервега, **32 сценария** по месяцам (сентябрь–май), ссылки на PDF |
| `/vospitanie/prakticheskie-sovety-studentam/` | `src/content/vospitanie/prakticheskie-sovety-studentam.njk` | Полный текст статьи «Как помочь себе преодолеть предэкзаменационный стресс» |
| `/vospitanie/normativnye-dokumenty/` | `src/content/vospitanie/normativnye-dokumenty.njk` + `src/_data/vospitanie_normdocs.json` + `src/_data/vospitanie_pamphlets.json` | 6 документов техникума + 7 памяток по безопасности (галерея) |

Тексты статей перенесены из тел статей старого живого сайта (`com-content-article__body`):
заголовки `h4/h5` переведены в `h2/h3` для корректной иерархии, убраны пустые абзацы
и пустые `h2`; содержание не переписывалось. Вступления хабов переписаны живым языком
на фактах старого сайта; цитаты — в редакции старого сайта.

## 2. Документы и PDF

- **«Разговоры о важном»**: 32 PDF (сценарии занятий, 39 МБ) из `old/joomla/images/pdf/razgovor`
  загружены на хостинг в `~/bardakov.rf-v2/large-media/documents/razgovor/` с ASCII-именами
  (`den-znaniy.pdf`, `my-rossiya-vozmozhnosti-budushchee.pdf`, …) и отдаются через
  `/assets/documents/razgovor/<slug>.pdf` (symlink `assets/documents` → `large-media/documents`).
  В git PDF не попали (правило `docs/large-files-strategy.md`).
- **Нормативные документы**: 6 файлов (Устав 5,2 МБ, правила, положения, приказ, docx)
  загружены в `~/bardakov.rf-v2/large-media/documents/vospitanie/` и отдаются через
  `/assets/documents/vospitanie/<slug>`. Проверено: HTTP 200, корректные `Content-Type`
  (`application/pdf`, `…wordprocessingml.document`).
- **Памятки по безопасности** (7 плакатов из `old/new-stack/.../new-foto/pam`) сжаты в WebP
  (ширина ≤1000 px) и лежат в `src/assets/images/vospitanie/pam-01…07.webp`.

## 3. Изображения

- `src/assets/images/vospitanie/class.jpg` (80 КБ, 900×675) — для хабов «Воспитание»
  и «Разговоры о важном»; `parents.jpg` (126 КБ, 800×1067) — для страницы «Для родителей»;
  добавлены в `IMAGE_TARGETS` (AVIF/WebP/`width`/`height`).
- Галерея «Общественная работа студентов»: 6 фото (помощь ветерану, спортивно-казачьи игры,
  смотр строя и песни, помощь мобилизованным, помощь пожилым, уборка территории) —
  WebP шириной ≤900 px в `src/assets/images/vospitanie/community-*.webp`,
  данные в `src/_data/vospitanie_photos.json`.
- Иконочный сабсет не расширялся (использованы существующие `bi-people`, `bi-journal-text`,
  `bi-folder2-open`, `bi-images`, `bi-info-circle`, `bi-box-arrow-up-right`, `bi-arrow-right`).

## 4. Стили и инфраструктура

- `src/styles/components.css`: добавлен блок «Раздел „Воспитание“» — `.info-cards`
  / `.info-card` (карточки подразделов и статей), `.article-text` (типографика статей,
  списки, маркеры), `.article-nav`.
- `src/content/sitemap.xml`: добавлены 10 новых URL раздела, у `/vospitanie/` обновлён `lastmod`.
- `plan.json`: добавлена задача `vospitanie-section` (done); отчёт этот файл.

## 5. Проверка

- `node scripts/validate-frontmatter.js` — все 33 файла валидны.
- `npx html-validate` по всем 11 страницам раздела — 0 ошибок.
- Headless Chrome (1366×900 и 390×844): 0 ошибок консоли, 0 ответов ≥400, нет битых
  изображений, нет горизонтальной прокрутки; на страницах: хаб — 4 карточки и 6 фото,
  «Для родителей» — 6 карточек, «Разговоры о важном» — 32 карточки, «Нормативные документы» —
  6 документов и 7 памяток.
- PDF и документы на хостинге проверены запросами (HTTP 200 и верный Content-Type).

## 6. Что осталось по разделу

- При обновлении сценариев «Разговоров о важном» — загружать новые PDF в
  `large-media/documents/razgovor/` и добавлять записи в `vospitanie_razgovory.json`.
- Подписи к памяткам и фото — при необходимости уточнить формулировки.
- Остальные разделы («Обучение», «Абитуриенту») пока остаются заглушками.
