# Lighthouse 13.9.1 после perf-media: главная страница, 28.12.2026

Задача: `perf-media` (P2) из `plan.json` — закрыть остатки из отчёта `lighthouse-2026-12-28.md` (п. 5):
вес видео, постеры, фото ротора, иконочный шрифт, неминифицированный CSS, кэш ассетов.
Коммиты: `b059c0b`, `a4a571a`. Метод замера: `npx lighthouse@13.9.1` (без установки в проект),
Chrome headless shell 160 (`chrome-headless-shell-win64`), продакшн-сайт `https://сит.бардаков.рф/`.
Режимы: desktop (`--preset=desktop`) и mobile (по умолчанию).

## 1. Оценки и метрики

| Режим | Когда | Perf | A11y | BP | SEO | Вес страницы | Media |
|---|---|---:|---:|---:|---:|---:|---:|
| Desktop | до (`9de6304`, отчёт 28.12) | 89 | 100 | 100 | 100 | 8 023 КБ | 5,1–7,0 МБ |
| Desktop | после (`a4a571a`) | **94** | 100 | 100 | 100 | **298 КБ** | **0 КБ** |
| Mobile | до (`9de6304`, отчёт 28.12) | 52 * | 100 | 100 | 100 | 6 130 КБ | ≈5,1–7,0 МБ |
| Mobile | после (`a4a571a`) | **65** | 100 | 100 | 100 | **382 КБ** | **0 КБ** |

\* Mobile TBT под 4× CPU-троттлингом шумит (как и в прошлом отчёте): в замере после правок
TBT 3 190 мс при FCP 1,2 с, LCP 2,8 с, CLS 0,014, Speed Index 3,8 с — основной вклад даёт
layout/парсинг, внешних запросов нет. Desktop: FCP 0,5 с, LCP 0,6 с, TBT 70 мс, CLS 0,002,
Speed Index 2,3 с. `errors-in-console` — 0, сторонних запросов — 0.

`cache-insight` — «эк. 7 КиБ» (7-дневные css/js отдаёт nginx Beget, см. п. 4).
`image-delivery-insight` — 43 КБ (desktop) / 111 КБ (mobile): в основном постеры и слайды
главной, которые можно ужать ещё сильнее (не блокирует закрытие задачи).

## 2. Видео (файлы на хостинге, в git их нет)

Перекодировано локально системным (не npm) ffmpeg 9.1 essentials, H.264 High, yuv420p,
`-movflags +faststart`, у карточных роликов звук убран (они всегда muted). Оригиналы
сохранены на хостинге: `~/bardakov.rf-v2/large-media/video-backup-2026-12-28/`.

| Файл | Было | Стало | Параметры |
|---|---:|---:|---|
| `students-competitions.mp4` | 4 742 851 Б | **632 537 Б** (−87 %) | 960×540, H.264 30 fps, 3,0 с; версия владельца без мерцания фона (`students-competitions-deflickered.mp4`, загружена как есть) |
| `hobby-multfilm.mp4` | 1 234 180 Б | **399 005 Б** (−68 %) | 864×480 → 720×400, CRF 30, 5,04 с |
| `prepodavatel.mp4` | 19 281 056 Б | **192 645 Б** (−99 %) | 1920×1080 (оригинал 1080×1920 + rotation=-90) → 960×540, CRF 26, 7,6 с |
| `prepodavatel-goda-2025.mp4` | 85 543 989 Б | **19 012 502 Б** (−78 %) | 1280×720, CRF 28, AAC 96k, 3 мин |

Ссылки в шаблонах получили `?v=20261228` (обновление кэша у посетителей, у видео на Beget
`Cache-Control: max-age=2592000`). 28.12.2026 `students-competitions.mp4` заменён версией
владельца без мерцания фона (`students-competitions-deflickered.mp4`, 632 537 Б, 960×540, 30 fps,
3,0 с) — загружена на хостинг как есть, без перекодирования, MD5 сверен; ссылка в `index.njk`
обновлена на `?v=20261228b`. Предыдущая оптимизированная версия (217 707 Б) сохранена в
`~/bardakov.rf-v2/large-media/video-backup-2026-12-28/students-competitions-optimized-217k.mp4`.

Ленивая загрузка:
- карточные видео (`card.njk`): в HTML только `data-src` + `preload="none"`; `main.js`
  (IntersectionObserver, порог 0.25) при попадании карточки во viewport ставит
  `preload="auto"`, `src` из `data-src` и вызывает `play()`; вне viewport — `pause()`;
- видео ротора (`section-rotator.njk` / `section-rotator.js`): `data-src` + `preload="none"`,
  `src` подставляется только когда карточка становится центральной;
- `idea-iceman` (большое видео с controls): `preload="none"` — до клика не скачивается
  даже 752 КБ «метаданных» (Chrome тянул их при `preload="metadata"`).

Проверено в headless Chrome (puppeteer-core + chrome-headless-shell, локальная сборка):
до прокрутки — 0 запросов `.mp4`; после прокрутки к карточкам грузятся только они;
циклы 3,0 с / 5,04 с / 7,6 с перезапускаются без зависаний (как в фиксе `2b86dff`),
`controls` не появляются; ошибок в консоли нет.

> Исправление 28.12.2026: `prepodavatel.mp4` хранился как 1080×1920 с метаданными
> `rotation=-90` (фактически горизонтальное видео 16:9). Первая версия перекодирования
> принудительно масштабировала кадр в 540×960 (портрет) — картинка в карточке «Мечтаю»
> оказалась растянутой. Перекодировано заново с учётом автоповорота ffmpeg: 960×540, 192 645 Б,
> ссылка в `section-rotator.njk` — `?v=20261228b`.

## 3. Постеры, иконки, CSS/JS

- **Постеры** `src/assets/images/posters/*.jpg` → `*.webp` (sharp, q76): 280 КБ → 99 КБ
  (−65 %); ссылки в `index.njk`, `section-rotator.njk`, `idea-iceman.njk` обновлены, JPG удалены.
- **bootstrap-icons**: в сабсете оставлены только 29 используемых классов (`bi-*` собраны
  по `src/`), шрифт пересобран `pyftsubset --flavor=woff2`:
  - `bootstrap-icons.woff2`: 134 012 → **3 188 Б**;
  - `bootstrap-icons.css`: 101 570 → **2 316 Б** (только `@font-face` + 29 правил);
  - `font-display: swap`, абсолютный `url("/assets/fonts/bootstrap-icons/bootstrap-icons.woff2?v=a452c418")`
    (важно: CSS встраивается в `/assets/css/site.css`, относительный `./bootstrap-icons.woff2`
    там давал 404 и ломал иконки — исправлено в `a4a571a`).
  - При добавлении новой иконки: дописать класс в CSS и пересобрать шрифт `pyftsubset` (см. шапку CSS).
- **CSS**: 9 render-blocking `<link>` → один `/assets/css/site.css`; источники собираются
  в `CSS_BUNDLE_SOURCES` (`.eleventy.js`) в прежнем порядке и минифицируются `esbuild`
  (devDependency, MIT, добавлен в `src/_data/thirdPartyNotices.js`): 103 КБ raw / **18,7 КБ gzip**,
  `?v=` — хэш собранного файла; исходники `src/styles/*.css` больше не копируются в `public/`.
- **JS**: пользовательские `src/assets/js/*.js` минифицируются `esbuild` в `eleventy.after`
  (main.js 9,5 → 4,1 КБ и т. д.); vendor lunr уже минифицирован.
- Шрифты Inter/Manrope в `typography.css` получили `?v=<sha256 первые 8>` — их можно кэшировать
  надолго без риска устаревшей версии.

## 4. Кэш и `.htaccess`

- `src/content/htaccess-assets` → в сборке копируется в `assets/{css,js,vendor,fonts,images}/.htaccess`:
  `Cache-Control: public, max-age=31536000, immutable` для css/js/mjs/woff2/woff/avif/webp/svg/png/jpg/ico.
  Каталоги выбраны точечно, чтобы не задеть symlink'и `assets/video`, `assets/documents`, `assets/img-large`.
- Корневой `.htaccess` (`src/content/htaccess`): оставлен только `AddType image/avif .avif`.
- **Факт на Beget**: статику css/js/webp/woff2 отдаёт nginx (`Server: nginx-reuseport/1.30.9`)
  со своими сроками (css/js — `max-age=604800`, woff2/webp/mp4 — `max-age=2592000`), `.htaccess`
  Apache на них не влияет. Для AVIF (неизвестное nginx расширение) `.htaccess` применяется:
  `Cache-Control: public, max-age=31536000, immutable` — проверено на живом. Чтобы поднять кэш
  css/js до года, нужны настройки в панели Beget (не из репозитория).
- **Сервер**: `~/bardakov.rf-v2/deploy.sh` отставал от репозитория (не было `*.avif` и `.htaccess`
  в `chmod 644`) — синхронизирован с `main`, после деплоя `.htaccess` получают 644 автоматически.

## 5. Изменённые файлы

- `.eleventy.js` — CSS-бандл (`esbuild`), минификация JS, `.htaccess` в каталоги ассетов,
  отключён passthrough `src/styles/`.
- `package.json`, `package-lock.json` — `esbuild` в devDependencies.
- `src/_data/thirdPartyNotices.js` — строка про esbuild.
- `src/_includes/layouts/base.njk` — один `<link ... site.css>`.
- `src/assets/fonts/bootstrap-icons/bootstrap-icons.{css,woff2}` — сабсет 29 иконок.
- `src/assets/js/main.js`, `src/assets/js/section-rotator.js` — ленивый `data-src` для видео.
- `src/_includes/components/card.njk`, `section-rotator.njk`, `sections/idea-iceman.njk` —
  `data-src` / `preload="none"`, постеры `.webp`, `?v=20261228` у видео.
- `src/content/index.njk` — постеры `.webp`, `?v=20261228` у видео карточек.
- `src/assets/images/posters/*.webp` (вместо `*.jpg`).
- `src/content/htaccess`, `src/content/htaccess-assets` (новый).
- `src/styles/typography.css` — `?v=` у шрифтов.

## 6. Что осталось (не блокирует perf-media)

- Постеры и слайды главной: `image-delivery-insight` 43 КБ desktop / 111 КБ mobile — можно
  добавить промежуточные ширины AVIF/WebP и уменьшить постеры.
- Кэш css/js/webp на Beget — только через панель хостинга (nginx).
- TBT на mobile в лабе нестабилен (4× CPU-троттлинг, 1,7–4,3 с от прогона к прогону).
