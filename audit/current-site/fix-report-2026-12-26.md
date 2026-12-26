# Отчёт о выполнении задач UI/UX-аудита 26.12.2026

Дата: 26.12.2026
Исполнитель: агент OpenCode (сессия по репозиторию `DimaNikolaevi4/bardakov.rf`)
Площадка: https://сит.бардаков.рф/ (сборка на сервере Beget, `deploy.sh`)
Источник задач: `plan.json` + `audit/current-site/ui-ux-audit-2026-12-26.md`
Объём: 10 задач аудита — 4 P0 + 4 P1 + 2 P3. Все выполнены, проверены замерами на живом сайте и отмечены `done` в `plan.json`.

Порядок работы по каждой задаче: диагностика/замер «до» → правки → локальная сборка (`npm run build`, `lint:html`, a11y-smoke) → commit + push → деплой → замер «после» на живом → обновление `plan.json`.

---

## Часть 1. P0-задачи (4 шт.)

**Коммиты:** `d941756` (фиксы) → `0cf7ade` (plan.json) → деплой → проверка на `https://сит.бардаков.рф/`.

### 1.1 `ui-eyebrow-fit` — пилюля `.eyebrow` по ширине содержимого ✅

**Задача из аудита (п.2):** `.eyebrow` (`components.css:317`, `inline-flex`) внутри flex-column-родителя растягивается `stretch` до ширины контейнера: замер 592 px при тексте ~300 px. Видно на hero и во всех showcase-секциях, в light/dark, на 360–1280 px: плашка выглядит как баннер с прижатым влево текстом.

**Диагностика (до):** на живом сайте в `page-showcase__copy` (display:flex, flex-direction column) пилюля занимала **585px** при тексте ~300px. Карточный eyebrow (239px) был в норме — дефект только в витрине hero.

**Реализация:**
- `src/styles/components.css` — к `.eyebrow` добавлено `width: fit-content` (с комментарием P0);
- `src/styles/layout.css` — в медиа-запросе `<840px` для центрированной витрины `.page-showcase--featured .page-showcase__copy .eyebrow { align-self: center }` (иначе fit-content прижал бы пилюлю влево при центрированном тексте).

**Замер после (на живом):** 1280px → **337px** (по содержимому, было 585px); 360px → пилюля по центру контейнера.

**Артефакты:** `tmp/final/check-before-hero.jpg` (баннер на всю ширину) → `tmp/final/check-after-hero.jpg` (компактная пилюля); `tmp/final/p0-live-1280.png`.

### 1.2 `ui-video-poster` — poster-кадры для 4 видео, уход от чёрных областей ✅

**Задача из аудита (п.5):** 4 mp4 без `poster`; карточные ролики (`students-competitions.mp4`, `hobby-multfilm.mp4`) до загрузки кадра рисуют чёрные «кляксы» в овалах (заметно в light); большой `prepodavatel-goda-2025.mp4` — чёрный прямоугольник 683×385 с нативными controls браузера, выбивается из дизайн-системы. Требование: poster-кадры, уход от чёрных областей, оформление большого ролика в стиле сайта.

**Реализация:**
1. **Извлечение кадров.** ffmpeg локально нет; npm-зависимости запрещены (`ffmpeg-static` — GPL-3.0). Кадры извлечены захватом из видео через браузер (Playwright: `video.currentTime = t` → `element.screenshot` в JPEG, quality 88). Скрипты: `tmp/extract-posters.mjs` (3 ролика) и `tmp/extract-poster-big.mjs` (85-МБ ролик, увеличенные таймауты). Моменты кадров: students 1.0с, hobby 1.5с, prepodavatel 1.0с, prepodavatel-goda-2025 2.0с (титульный кадр «ЗНАНИЕ — ЭТО СИЛА, НО ТОЛЬКО ПРИМЕНЕНИЕ ЗНАНИЙ МЕНЯЕТ МИР — Фрэнсис Бэкон»).
2. **Ассеты:** `src/assets/images/posters/*.jpg` — 4 файла, суммарно **273 КБ** (hobby 79, big 86, prepodavatel 45, students 63 КБ) — в git, в рамках лимита.
3. **Подключение `poster=`:**
   - `src/content/index.njk` — 2 карточки (`students-competitions`, `hobby-multfilm`);
   - `src/_includes/sections/idea-iceman.njk` — большой ролик;
   - `src/_includes/components/section-rotator.njk` — слайд ротора `prepodavatel.mp4`.
4. **`preload="none"`** у карточных видео в `src/_includes/components/card.njk` (рекомендация аудита п.8: preload=none/lazy + poster).
5. **Оформление большого ролика:** фон `#000` в `.idea-iceman__video` заменён на новый токен `--media-plate` (введён в `tokens.css` для всех трёх тем: light `#0F172A`, dark `#000000`, HC `#000000`); тот же токен применён к `.section-rotator__video` (`section-rotator.css`, был сырой `#000`). Рамка `var(--border)`, радиус `var(--radius)`, тень `var(--shadow-sm)` — уже были в дизайн-системе.

**Проверка на живом:** 4/4 видео имеют `?v=`-версионированный `poster` (`tmp/p0-verify.mjs`: `posters: 4 из 4`).

**Артефакты:** `tmp/final/p0-before-idea-iceman.png` (чёрный прямоугольник) → `tmp/final/p0-after-idea-iceman.png` (титульный кадр); `p0-before/after-card.png`.

### 1.3 `ui-watermark` — декоративные формулы не поверх текста ✅

**Задача из аудита (п.3):** `P=U·I`, `F=B·I·L`, `U=I·R` пересекают абзацы и заголовки, на 360px идут прямо через текст. Увести за контент / снизить плотность / отключать <768px.

**Диагностика (до):** скриншот `tmp/final/p0-watermark-360-before.png` — формула «m = …» идёт прямо через строку текста; `body::after` — `position: fixed; z-index: -1; opacity: 1`.

**Реализация (`src/styles/components.css`):**
- `<768px`: `body::after { display: none }` — паттерн полностью отключён (как уже сделано в high-contrast теме); текст на узких экранах занимает всю ширину, и увести декор было некуда;
- десктоп: `opacity: 1 → 0.7` — плотность/заметность приглушена, формулы остались фоновым декором, но не дают «грязь» под строками.

**Проверка на живом:** 360px → `getComputedStyle(body,'::after').display = none`; 1280px → `opacity = 0.7`.

**Артефакты:** `tmp/final/p0-watermark-360-before.png` → `p0-after-360.png` (формул нет), `p0-after-1280.png`.

### 1.4 `ui-muted-contrast` — контраст приглушённого текста до ≥4.5:1 ✅

**Задача из аудита (п.4):** `--text-muted #78716C` на `--bg-secondary #E5E1DC` ≈3.7:1 при 12–13px (подписи «Раздел», cite, статистика) — провал WCAG AA. Ввести усиленный muted для цветных поверхностей светлой темы.

**Подбор цвета (`tmp/calc-muted.mjs`, расчёт WCAG-яркости):** перебрано 7 кандидатов на 3 поверхностях light-темы:

| Кандидат | bg-secondary `#E5E1DC` | bg-subtle `#FEF9E7` | bg-primary `#FFFFF5` | Итог |
|---|---|---|---|---|
| `#78716C` (было) | **3.69** | 4.55 | 4.77 | FAIL |
| `#6E6862` | 4.22 | 5.21 | 5.47 | FAIL |
| `#6B655F` | 4.42 | 5.45 | 5.72 | FAIL |
| **`#66605A` (выбрано)** | **4.77** | 5.88 | 6.17 | **AA OK** |
| `#635D57` | 4.99 | 6.16 | 6.45 | AA OK |
| `#5F5953` | 5.31 | 6.55 | 6.87 | AA OK |
| `#57514B` | 6.01 | 7.42 | 7.78 | AA OK |

Выбран `#66605A` — минимальный запас над порогом при наибольшей близости к оригинальному оттенку.

**Реализация:** `src/styles/tokens.css`, light-блок: `--text-muted: #78716C → #66605A` (с комментарием-обоснованием). Тёмная тема (`#8B98AC`) и HC (`#DDDDDD`) не менялись — у них контраст и так в норме (6.2:1 и выше).

**Замер на живом:** token `#66605A`; пары: **4.77 / 5.88 / 6.17** — все ≥4.5 при 12–13px.

### 1.5 Контроль качества P0
- `npm run build` — чисто; `lint:html` (`html-validate public/index.html`) — без ошибок;
- `scripts/a11y-smoke.mjs` — **90 passed / 0 failed** (3 темы × Tab-навигация, видимый outline);
- новых npm-зависимостей нет, `ffmpeg-static` не использовался;
- `plan.json`: 4 P0 → `done` (на тот момент `done=5, todo=6, backlog=7`).

---

## Часть 2. P1- и P3-задачи (6 шт.)

**Коммиты:** `efcd2fa` (фиксы, 11 файлов) → `4f3da95` (plan.json) → деплой → замеры на живом.

### 2.1 `a11y-sections-h2` — скрытый h2 «Разделы сайта» ✅ (P1)

**Задача из аудита (п.1):** в region «Разделы сайта» карточки с h3 без предшествующего h2 (скачок h1→h3; подтверждён сторонним аудитом).

**Реализация (`src/_includes/sections/quick-links.njk`):** в `<section class="section" aria-label="Разделы сайта">` добавлен `<h2 class="sr-only" id="quick-links-heading">Разделы сайта</h2>`, регион переведён на `aria-labelledby="quick-links-heading"` (чище, чем дублировать текст в ARIA). Класс `.sr-only` уже существует в проекте (layout.css/components.css/a11y.css).

**Проверка на живом:** `regionFound=true`, `h2Text="Разделы сайта"`, `h2Tag=H2`, `srOnly=true`, `cardsCount=3`.

### 2.2 `ui-footer-targets` — цели клика подвала ✅ (P1)

**Задача из аудита (п.7):** «библиотеки», «Карта сайта», © высотой ~18–22px — ниже минимума WCAG 2.5.8 (24px); nav-ссылки подвала 32px — для тача желательно 44px.

**Диагностика (до, замер на живом):** `.footer-links a` = 32px, `.footer-license-note a` = 18px, `.footer-bottom-links a` = 18px.

**Реализация (`src/styles/components.css`):**
- `.site-footer .footer-links a`: `min-height: 32px → 44px` (WCAG 2.5.5 AAA, тач-цель);
- новый блок: `.footer-license-note a, .footer-bottom-links a { display: inline-flex; align-items: center; min-height: 24px }` — ссылки нижней строки (WCAG 2.5.8, AA). Ссылки-цели растут до 24px за счёт flex-бокса, текст не размазывается.

**Замер после (на живом):** **44 / 24 / 24** ✓.

### 2.3 `ui-focus-ring` — фокус-кольцо ≥2px ✅ (P1, правки не потребовались)

**Задача из аудита (п.5):** замер focus-visible на кнопке карусели — `outline 1.6px solid #CA8A04`; рекомендация ≥2px единообразно в трёх темах.

**Диагностика (замер на живом, Tab до `.home-carousel__arrow`, `tmp/p1-diag.mjs`):**

| Тема | outline кнопки карусели | Глобальный `:focus-visible` (a11y.css) |
|---|---|---|
| light | **3px** solid `rgb(202,138,4)` (`#CA8A04`) | 3px `--accent-ring` |
| dark | **3px** solid `rgb(129,140,248)` (`#818CF8`) | 3px |
| high-contrast | **3px** solid `rgb(0,255,255)` (`#00FFFF`) | 3px/4px (vi-тема) |

**Вывод:** требование ≥2px во всех темах выполняется — правки не потребовались. Замер 1.6px из аудита не воспроизводится ни на живом, ни локально; предположительно — артефакт эмуляции ширин через CSS `zoom`, которой пользовался аудит (outline масштабируется вместе с zoom). Статус: `done` с обоснованием-замером в `plan.json`.

### 2.4 `ui-disabled-states` — стили disabled для кнопок карусели ✅ (P1)

**Задача из аудита (п.5):** disabled в разметке карусели есть, стили `:disabled` в компонентах не обнаружены.

**Диагностика (до):** `button[disabled]` = 0, `[aria-disabled="true"]` = 4 (карточки ротора, их стили в `section-rotator.css:284` уже есть — `cursor: default`). У кнопок карусели (`.home-carousel__arrow/__toggle/__dot`) disabled-стилей нет; разметки `disabled` тоже нет (аудит, видимо, видел `button:not([disabled])` в offcanvas-nav.js).

**Реализация (`src/styles/components.css`, конец файла — после showcase-версии карусели):**
```css
.home-carousel__arrow:disabled,
.home-carousel__toggle:disabled,
.home-carousel__dot:disabled {
  /* !important — перебивает opacity: 1 !important showcase-версии карусели */
  opacity: 0.4 !important;
  cursor: not-allowed;
  pointer-events: none;
}
```
`pointer-events: none` отключает hover-подсветку disabled-кнопки; `!important` обязателен — showcase-блок переопределяет `opacity: 1 !important` (первый вариант без `!important` не сработал — проверено замером: opacity оставалась 1).

**Замер после (на живом):** программно `btn.disabled = true` → `opacity = 0.4`, `cursor = not-allowed` ✓.

### 2.5 `ux-search-hotkey` — клавиша «/» открывает поиск ✅ (P3)

**Задача из аудита (п.9, из стороннего аудита — разумное):** клавиша «/» открывает поиск.

**Реализация (`src/assets/js/main.js`, функция `initSearchModal`, рядом с Escape-обработчиком):**
- срабатывает по `e.key === '/'` без модификаторов (Ctrl/Alt/Meta исключены);
- не срабатывает, если модалка уже открыта;
- не срабатывает, если фокус в поле ввода (`INPUT`/`TEXTAREA`/`SELECT` или `contentEditable`) — символ «/» спокойно набирается в поиске на странице `/search/`;
- `e.preventDefault()` (гасит быстрый переход в адресную строку в некоторых браузерах) → `openSearchModal()`.

**Проверка на живом:**
- «/» на главной → модалка открыта, фокус в `searchModalInput` ✓;
- Escape → закрыта ✓;
- на `/search/`: фокус в `searchQueryInput`, набор «/» → модалка **не** открыта ✓;
- локально дополнительно: на странице без видимых полей ввода — открывает.

### 2.6 `ux-breadcrumbs` — полные цепочки крошек ✅ (P3)

**Задача из аудита (п.9, из стороннего аудита):** хлебные крошки на внутренних страницах.

**Диагностика (до, `tmp/p1-diag.mjs` + `p1-diag2.mjs`, 8 URL на живом):**
- блок крошек в `page.njk` (Блок 3) работает на всех внутренних страницах, дублей нет (на `/vospitanie/` ровно 1 `nav.breadcrumb` — legacy-тела страниц в сборку не попадают);
- но глубокие страницы показывали только **2 уровня** (авто-цепочка «Главная → Текущая»): `/obuchenie/kip/` → «Главная КИП — …», `/abiturientu/professii/` → «Главная Профессии» — без промежуточного родителя.

**Реализация:** в front matter **8 глубоких страниц** добавлен полный массив `breadcrumbs` (образец — `third-party-notices.njk`):

| Страница | Цепочка |
|---|---|
| `/obuchenie/kip/` | Главная → Обучение → КИП — Контрольно-измерительные приборы |
| `/obuchenie/ksk/` | Главная → Обучение → КСК — Компьютерные системы и комплексы |
| `/obuchenie/elektromonter/` | Главная → Обучение → Электромонтёр |
| `/obuchenie/pm02/lektsii/` | Главная → Обучение → ПМ.02 — Лекции |
| `/abiturientu/dokumentatsiya/` | Главная → Абитуриенту → Документация |
| `/abiturientu/professii/` | Главная → Абитуриенту → Профессии |
| `/abiturientu/spetsialnosti/` | Главная → Абитуриенту → Специальности |
| `/obo-mne/kontakty/` | Главная → Обо мне → Контакты |

Двухуровневые страницы (разделы и корни разделов) оставлены как есть — цепочка из 2 элементов для них корректна.

**Замер на живом:** `/obuchenie/kip/` → items `["Главная", "Обучение", "КИП — Контрольно-измерительные приборы"]`, ссылки `/` и `/obuchenie/` ✓.

### 2.7 Контроль качества P1/P3
- `npm run build` — чисто; `lint:html` — без ошибок;
- `scripts/a11y-smoke.mjs` — **90 passed / 0 failed**;
- pre-commit (husky + lint-staged → `validate-frontmatter.js`) поймал **3 существовавших ранее** слишком коротких `description` (elektromonter 47, ksk 39, pm02/lektsii 41 симв. при норме 50–160) — расширены до фактически корректных текстов;
- новых npm-зависимостей нет.

---

## Часть 3. Итоги

### 3.1 Коммиты и деплой (все в `main`, рабочее дерево чистое)

| Коммит | Содержание |
|---|---|
| `d941756` | P0: eyebrow-fit, video-posters, watermark, muted-contrast (9 файлов + 4 постера) |
| `0cf7ade` | plan.json: 4 P0 → done |
| `efcd2fa` | P1/P3: h2 разделов, цели футера, disabled, hotkey «/», крошки (11 файлов) |
| `4f3da95` | plan.json: 6 задач → done |
| `223e913` | этот отчёт (`audit/current-site/fix-report-2026-12-26.md`) |
| `a53dec5` | plan.json: portfolio-certificates → backlog (снята с активного плана) |

Деплой после каждой партии: `ssh … deploy.sh` → «[INFO] Деплой завершён!», symlink'и `assets/{video,documents,img-large}` не тронуты, объём 2.3G/5G.

### 3.2 Замеры «после» на живом сайте (сводка)

| Задача | Метрика | Было | Стало |
|---|---|---|---|
| ui-eyebrow-fit | ширина пилюли hero | 585px | **337px** (fit-content) |
| ui-video-poster | видео с poster | 0/4 | **4/4** |
| ui-watermark | формулы на 360px | через текст | **display:none**; 1280px opacity **0.7** |
| ui-muted-contrast | muted на `--bg-secondary` | 3.69:1 (FAIL) | **4.77:1 (AA)** |
| a11y-sections-h2 | h2 в регионе карточек | нет | **sr-only h2 + aria-labelledby** |
| ui-footer-targets | nav / «библиотеки» / «Карта сайта» | 32 / 18 / 18 | **44 / 24 / 24** |
| ui-focus-ring | outline кнопки карусели | 1.6px (по аудиту) | **3px в 3 темах** (подтверждено) |
| ui-disabled-states | disabled кнопки карусели | стилей нет | **opacity 0.4, not-allowed** |
| ux-search-hotkey | «/» | нет | **открывает; в полях не мешает** |
| ux-breadcrumbs | цепочка глубокой страницы | 2 уровня | **3 уровня** (8 страниц) |

### 3.3 Состояние `plan.json` после работы (актуально на коммит `a53dec5`)

- **done — 11:** `infra-deploy` + 10 задач аудита (все P0, P1, P3 из этого отчёта);
- **todo — 1:** `home-page` (наполнение главной, правило «по блокам»);
- **backlog — 6:** `rotator-review`, `old-inventory`, `migration-stage`, `perf-media` (P2), `perf-lighthouse` (P2), `portfolio-certificates` (26.12.2026 снята с активного плана).

### 3.4 Артефакты проверок (в git не входят, `tmp/` в .gitignore)

- Скрипты: `tmp/calc-muted.mjs`, `tmp/extract-posters.mjs`, `tmp/extract-poster-big.mjs`, `tmp/p0-diag.mjs`, `tmp/p0-verify.mjs`, `tmp/p1-diag.mjs`, `tmp/p1-diag2.mjs`, `tmp/p1-verify.mjs`, `tmp/shot-*.mjs`, `tmp/diag-hero.mjs`;
- Скриншоты `tmp/final/`: `p0-before/after-hero.png`, `check-before/after-hero.jpg`, `p0-before/after-card.png`, `p0-before/after-idea-iceman.png`, `p0-live-1280.png`, `p0-after-360.png`, `p0-watermark-360-before/mid.png`.

### 3.5 Ограничения и заметки

- Кадры-постеры извлечены браузерным захватом (ffmpeg в системе отсутствует, npm-запрещён политикой) — качество проверено визуально, размеры в норме;
- `ui-focus-ring` отмечен done без правок по результату замера (артефакт CSS-zoom в аудите);
- `ui-disabled-states`: разметки `button[disabled]` у карусели пока нет — стили готовят компонент, фактическая проверка выполнена программной установкой `disabled`;
- соседняя машина работала параллельно: история линейна (аудит-коммиты `8caf9e7`, `0b7266a` вошли в базу до моих push), расхождений нет.
