# Верхнее меню и бургер с выезжающим меню: шпаргалка для переноса на другой сайт

> Состояние на 01.01.2027, ветка `main`, последний коммит с кодом меню — `cca9a5e`
> (многоуровневое меню: `b62a9d7`, `ae7c591`, `4f3a9ff`, `cca9a5e`).
> Назначение: вся информация, чтобы в новой сессии собрать такое же верхнее меню
> (десктоп, 3 уровня) и бургер с выезжающим offcanvas-меню на другом сайте.

---

## 1. Что это за меню (кратко)

- **Десктоп (≥ 992px):** горизонтальное верхнее меню `.main-nav` (4 раздела, 3 уровня:
  раздел → подраздел → страница), выпадающие списки по наведению/клику/клавиатуре,
  справа — иконки действий (MAX, почта, поиск, доступность, переключатель темы),
  отдельная кнопка «Все разделы» (`#offcanvasToggle`) и бургер скрыт.
- **Мобильные/планшет (< 992px):** верхнее меню и `#offcanvasToggle` скрыты, показан
  бургер (`#burgerBtn`), который открывает **то же** выезжающее offcanvas-меню
  `#offcanvasRubrics`. Внутри — 3 каскадные панели: список разделов → подразделы →
  страницы (панели 2 и 3 заполняются JS из `rubricsData`).
- **Без сторонних JS-библиотек:** vanilla JS, IIFE; иконки — Bootstrap Icons (в этом проекте
  сабсет шрифта) + кастомная inline-SVG иконка MAX (`icon-max.njk`).
- **Без JS:** десктопное меню частично работает через CSS `:hover` / `:focus-within`
  (селекторы `html:not(.has-js)`); с JS на `<html>` добавляется `.has-js`, и открытие
  идёт через `.is-open` + `aria-expanded`.

---

## 2. Карта файлов (что где лежит)

| Что | Путь | Заметки |
|---|---|---|
| Разметка шапки | `src/_includes/components/header.njk` | 209 строк. Sticky `<header id="site-header" class="site-header" data-site-header>`; логотип SVG; `.main-nav` (десктоп, 3 уровня); `.header-actions` (MAX, почта, поиск, a11y, тема); `#offcanvasToggle` (десктоп, «Все разделы»); `#burgerBtn` (мобильный); внизу — include `search-modal.njk`, `offcanvas.njk`, `a11y-panel.njk` и `<script id="rubricsData" type="application/json">{{ rubrics.main_rubrics | dump | safe }}</script>` |
| Разметка offcanvas | `src/_includes/components/offcanvas.njk` | 213 строк. `#offcanvasBackdrop` (backdrop); `<aside id="offcanvasRubrics" class="offcanvas" role="dialog" aria-modal="true" ...>` — панель 1; `#ocPanel2` — панель 2; `#ocPanel3` — панель 3 (`.oc-side-panel`) |
| Логика offcanvas | `src/assets/js/offcanvas-nav.js` | 466 строк, IIFE, `defer`. Ранний выход, если нет `#rubricsData` |
| Логика десктоп-меню | `src/assets/js/main.js` | `initStickyHeader()` — L21; `initActiveNav()` — L78; `initMultiLevelNav()` — L124–512; `initSearchModal()` — L515; вызовы в `init()` в конце файла |
| Данные десктоп-меню | `src/_data/menu.yaml` | 97 строк, ключ `main:` — 4 раздела, вложенность до 3 уровней |
| Данные offcanvas и поиска | `src/_data/rubrics.yaml` | 140 строк, ключ `main_rubrics:` — та же структура + `code`, `slug`, `level`, `icon`, иногда `url` |
| Загрузчики YAML | `src/_data/menu.js`, `src/_data/rubrics.js` | `js-yaml`: `yaml.load(readFileSync(...))` |
| Подключение в layout | `src/_includes/layouts/base.njk` | стр. 100–108: `{% include "components/header.njk" %}`; скрипты внизу (стр. 153–169): `theme.js`, `a11y.js`, `main.js`, `offcanvas-nav.js`, `search-modal.js`, `search.js` (все `defer`) |
| Стили (всё в одном файле) | `src/styles/components.css` | См. раздел 5 ниже: блоки header, offcanvas, multi-level desktop |
| Токены | `src/styles/tokens.css` | `--menu-paper`, `--menu-wash`, `--menu-panel-width: 420px`, `--accent-soft`, `--highlight*`, `--border`, `--radius*`, `--t-fast` и темы (light / dark / high-contrast) |
| Sticky-шапка (база) | `src/styles/layout.css` | `.site-header { position: sticky; top: 0; ... }` (строки ~80–91) |
| Иконка MAX | `src/_includes/components/icon-max.njk` | inline SVG официального логотипа MAX, класс `.icon-max` |
| Иконки Bootstrap | `src/assets/fonts/bootstrap-icons/*` | В этом проекте — сабсет из 38 используемых иконок; для другого сайта подключить свой Bootstrap Icons или заменить на inline SVG |
| Связанные компоненты | `src/_includes/components/search-modal.njk`, `a11y-panel.njk`, `src/assets/js/search-modal.js`, `a11y.js`, `theme.js` | Открываются из кнопок шапки/offcanvas; для переноса только меню можно не тянуть целиком |
| Тема (FOUC) | `src/_includes/layouts/base.njk` стр. 44–71 | inline-скрипт в `<head>` читает `localStorage['bardakov-theme']` и ставит `data-theme` на `<html>`; кнопки `.theme-btn` в шапке |

---

## 3. Данные меню

### 3.1. `src/_data/menu.yaml` (десктоп)

Структура:

```yaml
main:
  - title: Обо мне
    url: /obo-mne/
    key: about            # ключ для иконки в header.njk
    children:
      - title: Биография
        url: /obo-mne/biografiya/
      # ... до 5 пунктов
  - title: Воспитание
    url: /vospitanie/
    key: vospitanie
    children:
      - title: Для родителей
        url: /vospitanie/dlya-roditelej/
        children:         # 3-й уровень
          - title: ...
            url: /vospitanie/dlya-roditelej/...
      - title: Разговоры о важном
        url: /vospitanie/razgovory-o-vazhnom/
      # ...
  - title: Обучение
    url: /obuchenie/
    key: education
    children:
      - title: КИП (контрольно-измерительные приборы)
        url: /obuchenie/kip/
        children:
          - title: Практические работы
            url: /obuchenie/kip/prakticheskie-kip/
      - title: КСК ...
      - title: Электромонтёр ...
      - title: ПМ.02 Лекции
        url: /obuchenie/pm02/lektsii/
        children:
          - title: Раздел 1
            url: /obuchenie/pm02/lektsii/razdel-1/
  - title: Абитуриенту
    url: /abiturientu/
    key: abiturient
    children:
      - title: Профессии
        url: /abiturientu/professii/
        children: [6 профессий]
      - title: Специальности
        url: /abiturientu/spetsialnosti/
        children: [2 специальности]
      - title: Документация
        url: /abiturientu/dokumentatsiya/
```

Особенности:
- На каждый пункт: `title`, `url`, опционально `children`; у корневых — `key`
  (`about`, `vospitanie`, `education`, `abiturient`), по нему в `header.njk` выбирается
  иконка (жёстко в шаблоне: `bi-person-vcard`, `bi-heart-pulse`, `bi-journal-bookmark`,
  `bi-mortarboard`).
- Для другого сайта: заменить пункты/URL/иконки; маппинг `item.key` → иконка в
  `header.njk` поправить под свои разделы (или сделать универсальный `item.icon`).

### 3.2. `src/_data/rubrics.yaml` (offcanvas + поиск)

```yaml
main_rubrics:
  - code: "1"
    title: "Обо мне"
    slug: obo-mne
    level: 0
    icon: "person"          # person | book | mortarboard | heart
    children:
      - code: "1.1"
        title: "Биография"
        slug: biografiya
      # ...
  - code: "3"
    title: "Обучение"
    slug: obuchenie
    level: 0
    icon: "book"
    children:
      - code: "3.4"
        title: "ПМ.02 Лекции"
        slug: pm02
        url: /obuchenie/pm02/lektsii/      # ← если URL не совпадает с /slug/slug/
        children:
          - code: "3.4.1"
            title: "Раздел 1"
            slug: razdel-1
            url: /obuchenie/pm02/lektsii/razdel-1/
```

Правила формирования URL (в `offcanvas-nav.js`):
- L1: `/${rubric.slug}/` (или `rubric.url`, если задан — в шаблоне панели 1).
- L2: `child.url` или `/${rubric.slug}/${child.slug}/`.
- L3: `gc.url` или `parentHref + gc.slug + '/'` (где `parentHref` уже с завершающим `/`).
- Поэтому для «нестандартных» путей (`pm02/lektsii`, `razdel-1`) в `rubrics.yaml`
  обязательно указывать `url` явно.
- `rubrics.yaml` и `menu.yaml` **должны быть синхронизированы** по структуре и URL:
  первое — для offcanvas и поиска, второе — для десктопной шапки.
- Иконки offcanvas: `item.icon` (`person` → `bi-person-vcard`, `book` → `bi-journal-bookmark`,
  `mortarboard` → `bi-mortarboard`, `heart` → `bi-heart-pulse`) — маппинг захардкожен в
  `offcanvas.njk` (оба места: сплит-строка и leaf-ссылка).

---

## 4. Как устроена шапка (`header.njk`)

- **Логотип**: `<a href="/" class="logo" aria-label="...">` + inline SVG `.logo-mark`
  (96×96, path’ы в шаблоне). Ссылка на главную.
- **Десктоп-навигация** `.main-nav.hidden-md-down` (видна ≥ 992px, скрыта ≤ 991px):
  - `ul.main-nav-list` → `li.main-nav-item[.has-children][.is-active][.is-current]`;
  - при наличии детей: `.main-nav-row` = `a.main-nav-link` (ссылка на раздел) +
    `button.main-nav-toggle[aria-expanded][aria-haspopup][aria-controls=mainNavMenu-N][aria-label="Подразделы: …"]`
    с `bi-chevron-right`; далее `ul.main-nav-dropdown#mainNavMenu-N` (L2);
  - L2-пункт с детьми: `.main-nav-dropdown-item.has-children` → `.main-nav-row.main-nav-row--sub`
    = `a.main-nav-sublink` + `button.main-nav-toggle.main-nav-toggle--sub` +
    `ul.main-nav-submenu#mainNavSub-N-M` с `li.main-nav-submenu__label` (заголовок L2) и
    ссылками L3 `a.main-nav-sublink.main-nav-sublink--leaf`;
  - L2-пункт без детей: просто `a.main-nav-sublink`;
  - активность в шаблоне: `itemActive` = `item.url in page.url` → класс `is-active` у L1;
    `is-current` если `page.url == item.url`; `aria-current="page"` ставится только на
    точное совпадение (L1/L2/L3 leaf);
  - иконка раздела: `<i class="bi main-nav-icon bi-...">` (маппинг по `key`).
- **Иконки действий** `.header-actions`:
  - MAX (внешняя ссылка `https://max.ru/channel_administrator`, `target=_blank rel=noopener`,
    `{% include "components/icon-max.njk" %}`);
  - Email (`mailto:{{ contacts.contacts.email }}`, `bi-envelope`);
  - Поиск — кнопка `#headerSearchToggle` (`aria-controls="searchModal"`, `aria-expanded`);
  - Доступность — кнопка `#a11yToggle` (`aria-controls="a11yPanel"`);
  - Переключатель темы `.theme-switcher` с тремя `.theme-btn[data-theme=light|dark|high-contrast]`
    и `aria-pressed` (иконки `bi-sun`, `bi-moon-stars`, `bi-circle-half`).
- **`#offcanvasToggle`** (`.rubrics-toggle.hidden-md-down`, только ≥992px) — кнопка «Все разделы
  сайта», `aria-controls="offcanvasRubrics"`, иконка `bi-list-nested`.
- **`#burgerBtn`** (`.hidden-lg-up`, только ≤991px) — `aria-controls="offcanvasRubrics"`,
  иконка `bi-list`.
- Оба (`#offcanvasToggle`, `#burgerBtn`) привязываются в `offcanvas-nav.js` к одному
  `#offcanvasRubrics`; `aria-expanded` синхронизируется у обеих кнопок.
- После `</header>`: include `search-modal.njk`, `offcanvas.njk`, `a11y-panel.njk` и
  JSON `<script id="rubricsData" type="application/json">…</script>`.

### 4.1. Классы видимости (брейкпоинт 991/992px)

В `components.css` (строки ~2293–2310):

```css
.hidden-md-down { display: flex !important; }
@media (max-width: 991px) { .hidden-md-down { display: none !important; } }

.hidden-lg-up { display: none !important; }
@media (max-width: 991px) { .hidden-lg-up { display: flex !important; } }
```

Используются: `.main-nav.hidden-md-down`, `.rubrics-toggle.hidden-md-down`,
`.burger.hidden-lg-up`, `.offcanvas-actions.hidden-lg-up`.

---

## 5. Стили (где что в `src/styles/components.css`)

Файл большой (5163 строки), но меню живёт в следующих блоках (номера строк — на 01.01.2027):

| Строки (≈) | Что |
|---|---|
| 133–318 | Базовые стили шапки: `.site-header`, `.nav-wrapper`, `.logo`, `.logo-mark`, `.main-nav`, `.header-actions`, `.theme-switcher`, `.theme-btn`, `.burger`, `.hidden-*` |
| 1802–2113 | Ранний блок offcanvas (базовый: `.offcanvas-backdrop`, `.offcanvas`, `.offcanvas-header`, `.oc-nav`, `.oc-split-row`, `.oc-side-panel`, `.oc-sub-list`, `.oc-panel-open-link` и т.д.) |
| 2293–2310 | `.hidden-md-down` / `.hidden-lg-up` (брейкпоинт 991px) |
| 2417–2588 | Compact header: `.nav-wrapper` (`min-height`/gap), `.main-nav-list`, `.main-nav-item`, `.main-nav a.main-nav-link`, `.main-nav-icon`, `.header-actions`, `.header-icon-btn`, `.theme-switcher`, `.burger`, `.offcanvas[aria-hidden]`, `body.menu-open { overflow: hidden; }` |
| 2589–2705 | «Глобальное меню — спокойная редакционная навигация»: фон/бордер/backdrop-filter `.site-header` (`--menu-paper`), `.main-nav a.main-nav-link::after` (золотая полоска), `.header-actions`, `.theme-switcher`, `.rubrics-toggle`, `.burger`, `.offcanvas-backdrop`, `.offcanvas, .oc-side-panel` (`--menu-panel-width: 420px`), `.offcanvas-header, .oc-side-panel__header` (высота 80px), `.offcanvas-brand` |
| 2706–3051 | Детали offcanvas: `.offcanvas-title/subtitle`, `.offcanvas-body`, `.oc-panel`, `.offcanvas-actions`, `.offcanvas-section-label`, `.oc-nav`, `.oc-split-row` (общая плашка), `.oc-section-icon`, `.oc-split-row__toggle`, `.oc-footer*`, `.oc-side-panel*`, `.oc-back-btn`, `.oc-panel-breadcrumb`, `.oc-side-panel__title`, `.oc-panel__scroll`, `.oc-panel-open-link`, `.oc-sub-list`, унифицированные hover/active/focus, high-contrast, мобильные правила (`100vw`, уменьшенные кнопки/заголовки) |
| 3052–… | `UNIFIED INTERACTIONS` — общие hover/focus/active для многих элементов (в т.ч. `.main-nav-link`, `.header-icon-btn`, `.theme-btn`, `.oc-*`, `.burger`) |
| 4665–5074 | **Многоуровневое десктоп-меню (30.12.2026)**: `.main-nav-row`, общая плашка L1 `.main-nav-list > .main-nav-item > .main-nav-row` (hover/.is-open/.is-current), `.main-nav-toggle`, L2 `.main-nav-dropdown` (`.main-nav-item.is-open > .main-nav-dropdown`), `.main-nav-dropdown-item`, `.main-nav-row--sub`, `.main-nav a.main-nav-sublink`, `.main-nav-toggle--sub`, L3 `.main-nav-submenu` (`.main-nav-dropdown-item.is-open > .main-nav-submenu`), `.is-flipped` (разворот влево), `.main-nav-submenu__label`, high-contrast, no-JS `html:not(.has-js)` hover/focus-within, медиа-запросы (992–1199px, ≤1060px и др.) |
| 5075–5163 | **Offcanvas/бургер**: строка «ссылка + стрелка» — одна общая плашка; `.oc-split-row > a.oc-split-row__link` без собственного фона/рамки; `.oc-split-row__toggle` — только шеврон (`rotate(90deg)` при `aria-expanded="true"`); high-contrast |

Токены (в `tokens.css`): `--menu-paper`, `--menu-wash`, `--menu-panel-width: 420px`,
`--accent`, `--accent-hover`, `--accent-soft`, `--highlight`, `--highlight-hover`,
`--highlight-soft`, `--on-highlight`, `--border`, `--border-strong`, `--bg-primary`,
`--bg-secondary`, `--bg-subtle`, `--text-primary`, `--text-secondary`, `--text-muted`,
`--radius`, `--radius-sm`, `--radius-full`, `--shadow*`, `--t-fast`, `--space-*`, `--text-*`.
Плюс темы `[data-theme="dark"]` и `[data-theme="high-contrast"]` — в CSS блоки для них
продублированы (фон/границы/цвета).

> В этом проекте все стили собираются в один `public/assets/css/site.css` через esbuild
> (`.eleventy.js`, `CSS_BUNDLE_SOURCES`). На другом сайте можно подключить один CSS или
> разбить блоки по своим файлам — главное сохранить токены/классы или переписать их.

---

## 6. Логика десктоп-меню (`main.js`)

### 6.1. `initStickyHeader()` (L21)
- При `window.scrollY > 6` добавляет `.is-scrolled` на `.site-header` (тень), слушает `scroll` passive.

### 6.2. `initActiveNav()` (L78)
- Для `.main-nav-link`: если `pathname === href` → `aria-current="page"` + `is-active` + `is-current`
  на `.main-nav-item`; если `pathname.startsWith(href)` → только `is-active`.
- Для `.main-nav-sublink`: точное совпадение → `aria-current="page"` + `is-active` на ссылке и
  `.main-nav-dropdown-item` (`is-current`), иначе ничего.
- Нужна, чтобы на внутренних страницах раздел-предок подсвечивался, но `aria-current`
  оставался только один (на текущей странице).

### 6.3. `initMultiLevelNav()` (L124–512)
- Добавляет `class="has-js"` на `<html>` (включает JS-режим показа вместо CSS hover).
- Работает с `.main-nav`, `.main-nav-list > .main-nav-item`, `.has-children`, `.main-nav-row`,
  `.main-nav-toggle`, `.main-nav-dropdown`, `.main-nav-submenu`, `.is-open`, `.is-flipped`.
- `pointerFine = matchMedia('(hover: hover) and (pointer: fine)')`.
- **Открытие/закрытие**: `.is-open` + `aria-expanded`; при открытии закрываются соседи на том же
  уровне; при закрытии — вложенные; `positionFlyout()` для L3 удерживает подменю в экране:
  если выходит вправо — `.is-flipped` (разворот влево), по вертикали — `marginTop` вверх.
- **Клик**: по `.main-nav-toggle` — toggle; по любой ссылке `a` внутри `.main-nav` — `closeAll()`;
  клик вне `.main-nav` — `closeAll()`.
- **Фокус с клавиатуры**: `focusin` на toggle или внутри открытого меню — открывает цепочку
  родителей; `focusout` — закрывает то, что фокус больше не содержит; `pointerDown` /
  `suppressFocusOpen` флаги предотвращают ложные открытия/закрытия при клике мышью и
  программном возврате фокуса.
- **Клавиатура** (`keydown` на `.main-nav`):
  - `Escape` — закрыть самую глубокую открытую панель и вернуть фокус на её toggle;
  - `ArrowDown/ArrowUp` — с L1-row открыть меню и перейти к первому/последнему видимому
    пункту; внутри меню — перемещение по видимым ссылкам/кнопкам;
  - `ArrowRight` — с L1-row перейти к следующему разделу; с `.main-nav-toggle--sub` —
    открыть L3 и перейти к первой ссылке;
  - `ArrowLeft` — из L3 закрыть и вернуться на toggle L2; с L1-row — к предыдущему разделу;
    с `.main-nav-toggle--sub` — к ссылке этого подраздела;
  - `Home/End` — первый/последний видимый пункт.
- **Наведение** (только `pointerFine`): L1 открывается через 60 мс, L2 — через 110 мс;
  закрытие — через 180 мс после `mouseleave`; если пользователь работает клавиатурой и фокус
  внутри — увод мыши не закрывает (`keyboardNav`).
- **При сужении до ≤991px**: `closeAll()` (десктоп-меню скрыто).
- `resize` — пересчёт `positionFlyout()` для открытых L2.

---

## 7. Логика offcanvas-меню (`offcanvas-nav.js`)

Самовключение: ранний `return`, если нет `<script id="rubricsData">`.

### 7.1. DOM-элементы (id)
`#offcanvasRubrics`, `#offcanvasBackdrop`, `#offcanvasToggle`, `#burgerBtn`,
`#ocPanel2`, `#ocPanel3`, `#ocSubList`, `#ocSubSubList`, `#ocCloseBtn2`, `#ocCloseBtn3`,
`#ocBackBtn2`, `#ocBackBtn3`, `#ocPanel2Title`, `#ocPanel3Title`,
`#ocPanel2Breadcrumb`, `#ocPanel3Breadcrumb`, `#ocPanel2OpenLink`, `#ocPanel3OpenLink`,
`#ocPanel2Scroll`, `#ocPanel2Count`/`#ocPanel3Count` (в разметке сейчас нет — проверки `if` есть).

### 7.2. Поведение
- При инициализации все панели получают `aria-hidden="true"` и `inert = true`.
- `setPanelState(panel, open)` — переключает `.is-open`, `aria-hidden`, `inert`;
- `openMenu(trigger)`: запоминает `returnFocusTo`, открывает offcanvas, `body.menu-open`
  (CSS `overflow: hidden`), показывает backdrop (`is-open`, `aria-hidden="false"`),
  ставит `aria-expanded="true"` на `#offcanvasToggle` и `#burgerBtn`, вызывает
  `autoHighlight()` и `focusFirstIn(activePanel())`.
- `closeMenu()`: закрывает панели 3→2, снимает `.is-open`/backdrop/`menu-open`,
  сбрасывает `aria-expanded`, возвращает фокус на `returnFocusTo`.
- Панель 1 (`#ocPanel1` внутри `#offcanvasRubrics`): `header` (логотип-ссылка, заголовок
  «Разделы сайта», подзаголовок, кнопка закрытия `.close-btn[data-dismiss="offcanvas"]`),
  тело: `.offcanvas-actions` (только ≤991px: MAX, почта, поиск, доступность, тема),
  список `.oc-nav` из `rubrics.main_rubrics`: строки `.oc-split-row[data-rubric-index]`
  (`a.oc-split-row__link` + `button.oc-split-row__toggle[data-rubric-index]`), leaf-ссылки
  `.oc-split-row__link--leaf`, иконки разделов; `.oc-footer` (регион/город, email).
- **Панель 2** (`#ocPanel2`): `openPanel2(rubric, toggleBtn, silent)`:
  - шапка: кнопка «Назад» `#ocBackBtn2` с breadcrumb `#ocPanel2Breadcrumb` (текст «Разделы сайта /»),
    заголовок `#ocPanel2Title` = `rubric.title`, кнопка закрытия `#ocCloseBtn2`;
  - ссылка «Открыть весь раздел» `#ocPanel2OpenLink` → `'/' + rubric.slug + '/'`;
  - `#ocSubList` заполняется `buildLevel2Items(rubric.children, rubric.slug)`:
    L2 с детьми → `.oc-sub-item > .oc-split-row[data-l3-href][data-l3-json]` = ссылка +
    кнопка `.oc-open-l3` (chevron) + ссылка; leaf → `.oc-sub-item > a.oc-split-row__link--leaf`;
  - навешивает обработчики: `.oc-open-l3` → `openPanel3`, `.oc-dismiss-all` → `closeAll`,
    `#ocPanel2OpenLink` → `closeAll`;
  - hover на десктопе (`pointer fine`): `.oc-split-row` c `data-l3-json` и `children` —
    через 220 мс `openPanel3(..., silent=true)`; `mouseleave` сбрасывает таймер;
  - `aria-expanded` на L1 toggle; открывает панель 2 (`setPanelState`), сбрасывает scroll;
    если не silent — фокус на первый интерактивный элемент панели; если silent — `scrollActiveIntoView`.
- **Панель 3** (`#ocPanel3`): `openPanel3(child, parentHref, toggleBtn, parentRubric, silent)`:
  - breadcrumb `#ocPanel3Breadcrumb` = `parent.title + ' /'` (или «Разделы сайта /»);
  - заголовок `#ocPanel3Title` = `child.title`; кнопка «Назад» `#ocBackBtn3`, закрытия `#ocCloseBtn3`;
  - `#ocPanel3OpenLink` = `parentHref`; `#ocSubSubList` = `buildLevel3Items(child.children, parentHref)`;
  - `aria-expanded="true"` на toggle L2; открывает панель, сбрасывает scroll, фокус/silent-scroll.
- `closePanel2(restoreFocus)` / `closePanel3(restoreFocus)` — закрывают соответствующую панель
  (и вложенную), сбрасывают `aria-expanded`, возвращают фокус на toggle при `restoreFocus`.
- **`autoHighlight()`**: при открытии находит по `window.location.pathname` активный L1
  (`startsWith('/'+slug+'/')`), открывает панель 2 в silent-режиме; затем ищет активный L2
  (`child.url` или `/l1/slug/`), при наличии детей открывает панель 3 в silent-режиме.
  Активные ссылки получают `.active`/`aria-current="page"` при генерации (`isActive`:
  `currentPath === href || currentPath.startsWith(href)`).
- **Закрытие**: клик по backdrop, `[data-dismiss="offcanvas"]`, `.oc-dismiss-all` (конечные ссылки
  L2/L3, ссылки L1), `#ocPanel2OpenLink`/`#ocPanel3OpenLink`, кнопки `close-btn`, `Escape`.
- **Escape**: закрывает самую глубокую панель (3 → 2 → весь offcanvas), фокус возвращается на
  соответствующий toggle или на кнопку открытия.
- **Tab focus trap**: собирает фокусируемые элементы из всех не-inert панелей; при `Tab` с
  последнего → на первый, при `Shift+Tab` с первого → на последний; если фокусируемых нет —
  фокус на `#offcanvasRubrics` (`tabindex="-1"`).
- **Hover L1 на десктопе** (`pointer fine`): `.oc-split-row[data-rubric-index]` — через 220 мс
  `openPanel2(rubric, toggle, true)`, `mouseleave` сбрасывает таймер.
- **Публичный API**: `window.BardakovOffcanvas = { close, isOpen }`.
- Ссылки L1/L2/L3 имеют классы `oc-dismiss-all` (кроме кнопок-стрелок) — клик закрывает меню
  перед переходом.
- `body.menu-open` — CSS `overflow: hidden`.

---

## 8. Пошаговый чек-лист переноса на другой сайт

1. **Подготовить данные**
   - Создать `menu.yaml` (или JSON/объект) для десктопа: `title`, `url`, `key`/`icon`,
     `children` до 3 уровней.
   - Создать `rubrics.yaml` для offcanvas/поиска: `code`, `title`, `slug`, `level`, `icon`,
     `children`; для нестандартных URL — `url`.
   - Проверить, что URL в обоих файлах совпадают с реальными маршрутами сайта и между собой.

2. **Перенести шаблоны**
   - `header.njk` → партиал шапки: логотип, `.main-nav` (циклы по `menu.main` до 3 уровней),
     `.header-actions`, `#offcanvasToggle`, `#burgerBtn`, в конце — include offcanvas и
     JSON `<script id="rubricsData">`.
   - `offcanvas.njk` → backdrop + `#offcanvasRubrics` (панель 1) + `#ocPanel2` + `#ocPanel3`
     во всех местах сохранить `id`, классы, `role="dialog"`, `aria-modal="true"`,
     `aria-labelledby`, `inert`, `aria-hidden`.
   - Если на сайте есть поиск/доступность/тема — включить соответствующие `search-modal.njk`,
     `a11y-panel.njk`, скрипты и кнопки; если нет — убрать эти кнопки/скрипты и
     поправить `header.njk`/`offcanvas.njk`.

3. **Перенести JS**
   - `offcanvas-nav.js` целиком (IIFE, без зависимостей), подключить с `defer`.
   - Из `main.js` взять `initStickyHeader`, `initActiveNav`, `initMultiLevelNav` (и при
     необходимости `initSearchModal`, `initScrollTop`, `initCardGlow` и т.д.) и вызвать в `init()`.
   - Проверить, что `#rubricsData` JSON валиден (`{{ rubrics.main_rubrics | dump | safe }}` в
     Nunjucks/Eleventy; на другом стеке — `JSON.stringify(rubrics)`).

4. **Перенести CSS**
   - Скопировать блоки из таблицы раздела 5 (header + offcanvas + multi-level + unified
     interactions), адаптировать CSS-переменные/токены под палитру другого сайта.
   - Или, если проще, перенести стили как есть и определить нужные переменные
     (`--bg-primary`, `--text-primary`, `--accent`, `--menu-paper` и т.д.).
   - Убедиться, что есть `.hidden-md-down` / `.hidden-lg-up` с брейкпоинтом 991px и
     `body.menu-open { overflow: hidden; }`.

5. **Иконки**
   - В этом проекте Bootstrap Icons подключены как сабсет (шрифт + CSS в `src/assets/fonts/bootstrap-icons`),
     используются: `bi-person-vcard`, `bi-heart-pulse`, `bi-journal-bookmark`, `bi-mortarboard`,
     `bi-chevron-right`, `bi-list-nested`, `bi-list`, `bi-sun`, `bi-moon-stars`, `bi-circle-half`,
     `bi-envelope`, `bi-search`, `bi-eye`, `bi-x`? (крестик в offcanvas — inline SVG, не `bi-x`),
     а также `bi-arrow-right` в кнопках/карточках.
   - На другом сайте: подключить свой Bootstrap Icons (CDN/локально) или заменить иконки
     на inline SVG; `icon-max.njk` — вставить как есть или заменить ссылку/иконку MAX.

6. **Сборка и кэш**
   - В этом проекте `.eleventy.js`:
     - `assetVersion` transform добавляет `?v=<sha256-8>` к `href/src/poster="/assets/..."`;
     - `esbuild` собирает `site.css` и минифицирует `public/assets/js/*.js` в `eleventy.after`.
   - На другом сайте: отдавать JS/CSS с версией/хэшем или настроить кэш так, чтобы после
     обновления меню не оставалось старой версии.

---

## 9. Проверка (что прогнать после сборки)

**Сборка/валидация:**
- `npm run build` (или `npx eleventy`) — без ошибок;
- `npx html-validate public/index.html` — без ошибок;
- проверить, что `rubricsData` содержит ожидаемый JSON, а `#offcanvasRubrics`, `#ocPanel2`,
  `#ocPanel3` присутствуют в HTML.

**Десктоп (≥992px, 1366×900):**
- `.main-nav` видно, `#burgerBtn` скрыт, `#offcanvasToggle` видно;
- hover/клик по стрелке L1 открывает `.main-nav-dropdown` (`.is-open`, `aria-expanded="true"`);
  вложенный `.main-nav-toggle--sub` открывает `.main-nav-submenu`; повторный клик/клик вне меню
  закрывает; наведение с задержками 60/110 мс и закрытие 180 мс;
- `Escape` закрывает глубокий уровень; стрелки, `Home/End` работают; `aria-current="page"`
  только на точной текущей странице; предки получают `.is-active`;
- L3 не выходит за экран (`.is-flipped` при нехватке места);
- без JS (`html:not(.has-js)`) меню открывается по `:hover`/`:focus-within`.

**Мобильный (≤991px, 390×844):**
- `.main-nav` и `#offcanvasToggle` скрыты; `#burgerBtn` видим; открывает `#offcanvasRubrics`;
- `.offcanvas-actions` видимы; панель 1 показывает разделы из `rubrics.yaml`;
- клик по стрелке раздела → панель 2 (заголовок, breadcrumb, `«Открыть весь раздел»`, список L2);
  клик по стрелке L2 → панель 3 (список L3); «Назад» возвращает 3→2→1; крестик/backdrop
  закрывает всё; `Escape` закрывает 3→2→всё; фокус не уходит за пределы открытых панелей;
- на внутренней странице (например, `/vospitanie/dlya-roditelej/16-vazhnykh-pravil-pro-eto/` — актуальный путь
  проверять по реальному меню) при открытии автоматически открывается нужная панель и
  подсвечивается активный пункт;
- `body.menu-open` отключает прокрутку страницы; после закрытия фокус возвращается на бургер.

**Общее:**
- 0 ошибок консоли, 0 битых ссылок меню, горизонтальной прокрутки нет;
- на 992–1060px десктопное меню помещается (в CSS есть ужатие отступов и ширины кнопок-стрелок);
- проверить тёмную и высококонтрастную темы (offcanvas, dropdown, hover/focus).

---

## 10. История коммитов по меню (для контекста/откатов)

- `b62a9d7` — многоуровневое меню: 3 уровня в десктоп-навигации, доступность и синхронизация с offcanvas.
- `ae7c591` — единая плашка пункта со стрелкой, видимый шеврон.
- `4f3a9ff` — 3-й уровень: боковая панель, без сдвигов пунктов/перескоков при наведении.
- `cca9a5e` — offcanvas: строка «ссылка + стрелка» — одна общая плашка, шеврон поворачивается.
- `122cbff` — `aria-current="page"` только у текущей страницы, предки — классом `is-active`.
- `d47e35d` — иконка MAX и ссылка на канал в подвале/шапке/меню.
- `90c24e6` — SVG-логотип в offcanvas, выравнивание высот шапок.
- `5d88ca0` — логотип в шапке — SVG-знак из фавикона.
- `7fbddb9` — ссылка на MAX в шапке, offcanvas и футере.
- Ранее: `07ae0f2` (этапы A–F), `2fd33c4` (структура 4 разделов + 7 блоков).

---

## 11. Быстрые ссылки на текущие данные (проверить при переносе)

- `src/_data/menu.yaml` — 4 раздела: Обо мне, Воспитание, Обучение, Абитуриенту;
  у «Воспитание» 3-й уровень у «Для родителей» (6 статей), у «Обучение» — у «КИП» и «ПМ.02 Лекции»,
  у «Абитуриенту» — у «Профессии» и «Специальности».
- `src/_data/rubrics.yaml` — то же дерево + `code`/`level`; `pm02` и `razdel-1` имеют явные `url`.
- `src/_data/navigation.yaml` — ссылки подвала (не меню шапки, но связано с навигацией).
- `src/_data/site.yaml` — `name`, `footer_text`, `author`, `organization`, контакты и т.д.
- `src/_data/contacts.yaml` — контакты для `#offcanvas` (`contacts.person.region/city`,
  `contacts.contacts.email`); в шапке email берётся из `contacts.contacts.email`.
