# Lighthouse 13.9.1: главная страница, 28.12.2026

Дата: 28.12.2026
Метод: `npx lighthouse@13.9.1` (без установки в проект и без правок `package.json` / `thirdPartyNotices.js`), Chrome headless shell 159, продакшн-сайт `https://xn--h1are.xn--80aabgi1b2am.xn--p1ai/` (`сит.бардаков.рф`). Режимы: desktop (`--preset=desktop`) и mobile (по умолчанию), категории performance, accessibility, best-practices, seo.
Задача: `perf-lighthouse` (P2) из `plan.json`, п.8 аудита 26.12.2026; по решению владельца (28.12.2026) — cookie-баннер как на старом сайте и Метрика только после согласия.

## 1. Оценки

| Режим | Когда | Performance | Accessibility | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| Desktop | до правок (`c3a3a47`) | 68 | 95 | 73 | 100 |
| Mobile | до правок (`c3a3a47`) | 23 * | 95 | 77 | 100 |
| Desktop | после правок (`b239f8e`) | 64 ** | **100** | 73 | **100** |
| Mobile | после правок (`b239f8e`) | 55 ** | **100** | 73 | **100** |
| Desktop | после cookie-баннера (`9de6304`) | **89** | **100** | **100** | **100** |
| Mobile | после cookie-баннера (`9de6304`) | 52 ** | **100** | **100** | **100** |

\* Первый mobile-прогон шёл при высокой нагрузке на машину (TBT 117 510 мс, TTFB 5,9 с), цифра performance недостоверна; для динамики использованы FCP/LCP/CLS и повторный прогон.
\** Performance сильно плавает от прогона к прогону (TBT 0,1–4 с, зависит от загрузки машины и layout-затрат страницы) — см. п.5.

Метрики (Desktop / Mobile):

| Метрика | `b239f8e` Desktop | `b239f8e` Mobile | `9de6304` Desktop | `9de6304` Mobile |
|---|---:|---:|---:|---:|
| FCP | 0,9 с | 1,4 с | 1,0 с | 1,3 с |
| LCP | 0,9 с | 3,6 с | 1,2 с | 4,0 с |
| CLS | 0,002 | 0,002 (было 0,093) | 0,001 | 0 |
| TBT | 4 010 мс * | 4 900 мс * | 110 мс | 4 310 мс ** |
| Speed Index | 2,0 с | 6,0 с | 2,4 с | 5,9 с |
| TTI | 6,9 с | 8,0 с | 1,4 с | 7,1 с |
| TTFB документа | 80 мс | 510 мс | 780 мс | 70 мс |
| Вес страницы | 6 771 КБ | 6 276 КБ | 8 023 КБ | 6 130 КБ |

## 2. Замечания accessibility — исправлены (95 → 100)

Коммит `b239f8e`.

| Аудит Lighthouse | Что было | Исправление |
|---|---|---|
| `heading-order` | `h4.footer-corp-title` в подвале после `h2` секций (пропущен `h3`) | `footer.njk`: `h4` → `h3` (стили привязаны к классу `.footer-corp-title`, внешний вид не меняется; следующие `h4` колонок подвала остаются корректными) |
| `target-size` | кнопки-точки карусели `8×8 px` (расширение `::after` до 24 px Lighthouse не засчитало — цель меньше 24 px и соседние цели в 8 px) | `components.css`: сама кнопка `.home-carousel__dot` стала `24×24 px`, `gap: 0` у пагинации; визуальная точка 8×8 и активная «пилюля» 24×8 рисуются через `::before` как раньше. Точки стали чуть шире разнесены (шаг 24 px вместо 16 px) |
| `label-content-name-mismatch` | `button.section-rotator__card`: `aria-label="Карточка 5: Стал преподавателем, в центре."` не содержит видимый текст карточки | `section-rotator.js` и статичная разметка `section-rotator.njk`: в `aria-label` включены заголовок-eyebrow и полный текст карточки + позиция/подсказка |
| `label-content-name-mismatch` | `a.footer-logo`: `aria-label="На главную"` при видимом тексте «Персональный сайт преподавателя» | `footer.njk`: `aria-label="На главную — {{ site.footer_text }}"` |

## 3. Замечания производительности/кэша — исправлены попутно

| Аудит | Что было | Исправление |
|---|---|---|
| `unsized-images` (+ CLS) | `<img>` слайдов главной без `width`/`height`; CLS на mobile 0,093 | `.eleventy.js`: для картинок из `IMAGE_TARGETS` в `eleventy.before` читаются размеры исходника через `sharp` и подставляются в `width`/`height` у `<img>` (если шаблон не задал свои). CLS: 0,093 → 0,002 |
| `cache-insight` (AVIF) | Beget не знает `.avif`: файлы отдавались **без `Content-Type` и без `Cache-Control`** (cacheLifetime 0, ≈294 КБ мимо кэша) | Добавлен `src/content/htaccess` → passthrough в `public/.htaccess` (`AddType image/avif .avif`, `Cache-Control: public, max-age=2592000` для `*.avif`); `deploy.sh` сохраняет `.htaccess` при очистке и добавляет `*.avif`/`.htaccess` в `chmod 644`. На живом: `Content-Type: image/avif`, `Cache-Control: public, max-age=2592000` |

Проверка на живом после деплоя `b239f8e`: `a11y` 100 и `seo` 100 в обоих режимах, `unsized-images`, `heading-order`, `target-size`, `label-content-name-mismatch` в списке замечаний отсутствуют; `cache-insight` по сайту чист (остались только 7-дневные ассеты Beget).

## 4. Cookie-баннер, страница политики и Метрика после согласия (Best Practices 73 → 100)

Решение владельца 28.12.2026 («делай», по рекомендациям): повторить баннер старого сайта `бардаков.рф`, Метрику грузить только после «Принять», отказ запоминать на год, оформить в палитре нового сайта, текст политики перенести как есть на `/privacy/`. Коммиты `408bdd0`, `9de6304`.

### 4.1. Баннер (`cookie-banner.njk`, `cookie-consent.js`, стили в `components.css`)

- Фиксированная панель внизу на всех страницах; текст, кнопки и ссылка — как на старом сайте:
  - заголовок «Мы используем файлы cookie» (иконка `bi-cookie`);
  - «Мы используем файлы cookie для улучшения вашего взаимодействия на нашем веб-сайте. Просматривая этот веб-сайт, вы соглашаетесь на использование нами файлов cookie.»;
  - кнопки «Принять» (`btn btn-primary`) и «Отклонить» (`btn btn-outline`);
  - ссылка «Политика в отношении обработки персональных данных» → `/privacy/`.
- Вёрстка: `position: fixed; z-index: 1100` (выше offcanvas/модалок/tooltip), `hidden` по умолчанию (JS показывает баннер, если выбора ещё нет — без скачков вёрстки). Кнопка «Наверх» сдвигается над баннером через `--cookie-banner-height` (высота снимается `ResizeObserver`, без синхронного `offsetHeight`).
- Темы: светлая (`--bg-subtle` #FEF9E7), тёмная (#1E293B), высококонтрастная (чёрный фон, жёлтый заголовок); контраст текста/кнопок/ссылки — от 4,90:1 до 21:1 (AA/AAA во всех трёх темах). Кнопки 44–46 px, ссылка ≥26 px по высоте (Lighthouse `target-size` проходит).
- Поведение (`/assets/js/cookie-consent.js`, IIFE, без зависимостей):
  - выбор хранится в `localStorage` `bardakov-cookie-consent` (`{choice, ts, expires}`) на 1 год;
  - «Принять» → сохраняет согласие, скрывает баннер, подключает `https://mc.yandex.ru/metrika/tag.js` и `ym(98275481, "init", {clickmap, trackLinks, accurateTrackBounce, webvisor})` (id из `data-metrika-id` баннера = `site.metrika_id`);
  - «Отклонить» → сохраняет отказ на год, скрывает баннер, Метрика не загружается;
  - при следующем заходе решение читается из `localStorage`: accepted — баннер скрыт и Метрика загружается, rejected — баннер скрыт и Метрики нет; по истечении года или при отсутствии/порче записи баннер показывается снова;
  - свои данные сайта (тема `bardakov-theme`, настройки доступности) не блокируются — они нужны для работы сайта.
- `base.njk`: безусловный сниппет Метрики и `<noscript>`-пиксель удалены — в HTML нет `mc.yandex.ru`; `src/_data/analytics.yaml` приведён в соответствие (`consent_required: true`, старый snippet удалён).
- Проверено в headless Chrome (puppeteer-core + chrome-headless-shell, локальная сборка, запросы к `mc.yandex.ru` перехвачены):
  - свежий профиль: баннер виден, запросов к `mc.yandex.ru` — 0, `window.ym` нет, ошибок JS нет;
  - «Принять»: `localStorage` = accepted (expires +365 дн.), баннер скрыт, 1 запрос `tag.js`, `ym` инициализирован с id `98275481`;
  - reload после согласия: баннер скрыт, `tag.js` запрашивается, init на месте;
  - просроченный `expires`: баннер снова виден, запросов к Метрике 0;
  - «Отклонить» + reload: баннер скрыт, запросов к Метрике 0, `ym` нет;
  - mobile 390×844 (light/dark/high-contrast): кнопки 358×44/46, ссылка 358×49, контраст соответствует токенам темы.
- После первого деплоя Lighthouse показал `forced-reflow-insight` 1 395 мс на `cookie-consent.js` (строки с `banner.offsetHeight`) — заменено на `ResizeObserver` (коммит `9de6304`); в финальном desktop-прогоне `forced-reflow-insight` = 1 (чисто), в mobile — только `main.js:24` 49 мс (было и раньше).

### 4.2. Страница политики `/privacy/` (`src/content/privacy.njk`)

- Полный текст старой политики со `/private` (12 разделов, 54 абзаца, 7 списков, 1 таблица) в новом дизайне через `layout: page.njk`: H1 «Политика в отношении обработки персональных данных» из hero, разделы — `<h2>` (были `h5`), таблица целей обработки — `<th scope="row">` в фокусируемой обёртке с прокруткой на узком экране.
- Joomla-теги `joomla-hidden-mail` декодированы в обычные ссылки: `private@бардаков.рф` (п. 8.3, 8.4) и `private1@бардаков.рф` (п. 12.1) — адреса оставлены как в оригинале.
- Упоминания сайта обновлены на `https://сит.бардаков.рф` (вводный абзац и п. 1.1, 2.3, 2.8, 2.10), п. 12.3 — `https://сит.бардаков.рф/privacy/`. Остальной текст не редактировался.
- Добавлена ссылка «Политика конфиденциальности» в нижнюю строку подвала; страница добавлена в `sitemap.xml`; ссылка чекбокса формы обратной связи `/privacy/` (ранее 404) теперь рабочая.

### 4.3. Итог Lighthouse после cookie-баннера (`9de6304`)

- Desktop: Performance **89**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP 1,0 с, LCP 1,2 с, TBT 110 мс, CLS 0,001.
- Mobile: Performance 52 (шумный TBT 4,3 с — layout страницы под 4× CPU-троттлингом, см. п.5), Accessibility **100**, Best Practices **100**, SEO **100**; CLS 0, FCP 1,3 с.
- Сторонних запросов — 0 (в обоих режимах), `third-party-cookies`, `inspector-issues`, `errors-in-console`, `unused-javascript` отсутствуют; Метрика в Lighthouse-профиле (без согласия) не загружается. Для посетителей, нажавших «Принять», `tag.js` по-прежнему добавляет ~31 КБ JS и нагрузку на main thread.

## 5. Что осталось — Performance (для задачи `perf-media`, бэклог)

Lighthouse 28.12 (прогон `9de6304`, без Метрики до согласия) по-прежнему фиксирует:

- **Видео — главный вес страницы:** media 5,1–7,0 МБ из 5,8–8,2 МБ (9 медиа-запросов). `students-competitions.mp4` — 4,75 МБ и скачивается целиком (автозапуск в карточке «Достижения студентов»); `prepodavatel-goda-2025.mp4` 184 КБ, `prepodavatel.mp4` 164–287 КБ, `hobby-multfilm.mp4` 146–230 КБ. Нужны `preload="none"`/загрузка по видимости для карточных видео, постер до запуска и ревизия/перекодирование mp4 (системным ffmpeg).
- **Картинки:** `image-delivery-insight` ≈196 КБ (desktop) / 153 КБ (mobile): `sizes="100vw"` у слайдов главной тянет `profile-1200w.avif` (112 КБ) при показе ~367 px (нужно ≈`(max-width:700px) 75vw, 33vw`); постеры видео 65–88 КБ и фото ротора `rodilsya.jpg` 132 КБ / `uchilsya.jpg` 84 КБ / `zhenilsya.jpg` 69 КБ (показ ~275×207) — перевести на AVIF/WebP через `eleventy-img`.
- **Шрифт иконок:** `bootstrap-icons.woff2` 134 КБ, `font-display` даёт +190 мс (desktop) / +60 мс (mobile), `bootstrap-icons.css` 14 КБ (≈14 КБ неиспользуемых правил на desktop) — кандидат на subset/инлайн SVG.
- **CSS:** не минифицирован ≈10 КБ (`components.css`, `tokens.css`); 9 render-blocking CSS-файлов (≈56 КБ; mobile `render-blocking-insight` ≈250 мс).
- **Кэш:** `cache-insight` ≈12 КБ — 7-дневные ассеты Beget (`lunr.min.js`, `components.css`, `bootstrap-icons.css` и др.); для хэшированных CSS/JS можно поднять срок до года в `.htaccess` (инвалидация через `?v=` уже есть).
- **TBT/main thread:** desktop — чисто (TBT 110 мс, bootup 0,0 с, long tasks 4); mobile в лабе нестабилен (TBT 4,3 с, main thread 12,6 с, Style & Layout 6,0 с под 4× CPU-троттлингом; long tasks: документ 2,3 с + unattributable 1,5 с; внешних запросов 0) — шум окружения/тяжёлый layout страницы, а не сторонние скрипты. После согласия на cookie для реальных посетителей добавляется `tag.js` Метрики (~31 КБ, bootup).

## 6. Изменённые файлы

Коммит `b239f8e`:
- `src/_includes/components/footer.njk` — `h3.footer-corp-title`, `aria-label` логотипа (позже — ссылка на политику в нижней строке).
- `src/styles/components.css` — кнопки-точки карусели 24×24, `gap: 0` (позже — стили cookie-баннера и страницы политики).
- `src/assets/js/section-rotator.js`, `src/_includes/components/section-rotator.njk` — полный видимый текст в `aria-label` карточек.
- `.eleventy.js` — `width`/`height` из `sharp` для `<img>` из `IMAGE_TARGETS`; passthrough `src/content/htaccess` → `.htaccess`.
- `src/content/htaccess` — MIME и кэш для AVIF.
- `deploy.sh` — `*.avif` и `.htaccess` в `chmod 644`.

Коммит `408bdd0` (cookie-баннер и политика):
- `src/_includes/components/cookie-banner.njk` — разметка баннера.
- `src/assets/js/cookie-consent.js` — согласие, показ/скрытие баннера, загрузка Метрики после «Принять».
- `src/_includes/layouts/base.njk` — включён баннер и `cookie-consent.js`; удалён безусловный сниппет Метрики и `noscript`-пиксель.
- `src/content/privacy.njk` — страница `/privacy/` с текстом старой политики.
- `src/styles/components.css` — блоки «Баннер cookie» и «Страница политики конфиденциальности».
- `src/_includes/components/footer.njk` — ссылка «Политика конфиденциальности» в нижней строке подвала.
- `src/content/sitemap.xml` — URL `/privacy/`.
- `src/_data/analytics.yaml` — `consent_required: true` вместо безусловного сниппета.

Коммит `9de6304`:
- `src/assets/js/cookie-consent.js` — высота баннера через `ResizeObserver` (убран forced reflow 1,4 с).
