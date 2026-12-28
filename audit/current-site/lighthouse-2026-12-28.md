# Lighthouse 13.9.1: главная страница, 28.12.2026

Дата: 28.12.2026
Метод: `npx lighthouse@13.9.1` (без установки в проект и без правок `package.json` / `thirdPartyNotices.js`), Chrome headless shell 159, продакшн-сайт `https://xn--h1are.xn--80aabgi1b2am.xn--p1ai/` (`сит.бардаков.рф`). Режимы: desktop (`--preset=desktop`) и mobile (по умолчанию), категории performance, accessibility, best-practices, seo.
Задача: `perf-lighthouse` (P2) из `plan.json`, п.8 аудита 26.12.2026.

## 1. Оценки

| Режим | Когда | Performance | Accessibility | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| Desktop | до правок (`c3a3a47`) | 68 | 95 | 73 | 100 |
| Mobile | до правок (`c3a3a47`) | 23 * | 95 | 77 | 100 |
| Desktop | после правок (`b239f8e`) | 64 ** | **100** | 73 | **100** |
| Mobile | после правок (`b239f8e`) | 55 ** | **100** | 73 | **100** |

\* Первый mobile-прогон шёл при высокой нагрузке на машину (TBT 117 510 мс, TTFB 5,9 с), цифра performance недостоверна; для динамики использованы FCP/LCP/CLS и повторный прогон.
\** Performance сильно плавает от прогона к прогону (TBT 0,5–4 с) — см. п.4.

Метрики после правок (Desktop / Mobile):

| Метрика | Desktop | Mobile |
|---|---:|---:|
| FCP | 0,9 с | 1,4 с |
| LCP | 0,9 с | 3,6 с |
| CLS | 0,002 | 0,002 (было 0,093) |
| TBT | 4 010 мс * | 4 900 мс * |
| Speed Index | 2,0 с | 6,0 с |
| TTFB документа | 80 мс | 510 мс |
| Вес страницы | 6 771 КБ | 6 276 КБ |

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

Проверка на живом после деплоя `b239f8e`: `a11y` 100 и `seo` 100 в обоих режимах, `unsized-images`, `heading-order`, `target-size`, `label-content-name-mismatch` в списке замечаний отсутствуют; `cache-insight` по сайту чист (остались только сторонние скрипты Метрики и 7-дневные ассеты Beget).

## 4. Что осталось — Best Practices 73 (решение владельца)

Все штрафы best-practices (73 в обоих режимах) даёт **Яндекс.Метрика** (счётчик в `src/_includes/layouts/base.njk`), а не код сайта:

- `third-party-cookies` — 6 сторонних cookie на `mc.yandex.ru` (`bh`, `yabs-sid`, `i`, `yandexuid` и др.);
- `inspector-issues` — в Issues попадают только эти же cookie;
- `errors-in-console` — `net::ERR_CERT_AUTHORITY_INVALID` на `https://mdd.yandex.net/` (запрос инициирует загруженный Метрикой скрипт; плавающий: в первом mobile-прогоне ошибки не было).

Варианты: оставить как есть (BP 73, статистика работает); убрать счётчик (BP → 100, теряется статистика); грузить Метрику после согласия (баннер cookie — отдельная задача, влияет на полноту статистики). Без решения владельца счётчик не трогали.

## 5. Что осталось — Performance (для задачи `perf-media`, бэклог)

Lighthouse 28.12 зафиксировал после AVIF/width-height:

- **Видео — главный вес страницы:** media 5,2–5,6 МБ из 6,3–6,8 МБ. `students-competitions.mp4` — 4,75 МБ и скачивается целиком (автозапуск в карточке «Достижения студентов»); `prepodavatel-goda-2025.mp4` 184 КБ, `prepodavatel.mp4` 164–287 КБ, `hobby-multfilm.mp4` 146–230 КБ. Нужны `preload="none"`/загрузка по видимости для карточных видео, постер до запуска и ревизия/перекодирование mp4 (системным ffmpeg).
- **Картинки:** `image-delivery-insight` ≈196 КБ (desktop) / 153 КБ (mobile): `sizes="100vw"` у слайдов главной тянет `profile-1200w.avif` (112 КБ) при показе ~367 px (нужно ≈`(max-width:700px) 75vw, 33vw`); постеры видео 65–88 КБ и фото ротора `rodilsya.jpg` 132 КБ / `uchilsya.jpg` 84 КБ / `zhenilsya.jpg` 69 КБ (показ ~275×207) — перевести на AVIF/WebP через `eleventy-img`.
- **Шрифт иконок:** `bootstrap-icons.woff2` 134 КБ, `font-display` даёт +140–460 мс (`font-display-insight`), `bootstrap-icons.css` 14 КБ и 98,7% правил не используются на главной — кандидат на subset/инлайн SVG.
- **CSS/JS:** не минифицированы ≈10 КБ (`components.css` 23 КБ, `tokens.css` 4,6 КБ); 9 render-blocking CSS-файлов (≈56 КБ); `unused-javascript` ≈31 КБ — `tag.js` Метрики.
- **TBT/поток:** в лабе `bootup-time` 4,3 с (desktop) / 2,5 с (mobile), из них `mc.yandex.ru/metrika/tag.js` 4,1 с / 2,3 с; long tasks до 3,1 с. Вклад Метрики и шум окружения делают TBT немонотонным (в первом desktop-прогоне было 540 мс). Для честной оценки TBT нужен замер на чистой машине/без внешних скриптов.
- `cache-insight` (≈97 КБ) остался только на сторонних `mc.yandex.ru/metrika/*.js` (1 ч) и 7-дневных ассетах Beget; для хэшированных CSS/JS/картинок можно поднять срок до года в `.htaccess`, но это уже отдельное решение (инвалидация через `?v=`/хэш в именах есть).

## 6. Изменённые файлы

- `src/_includes/components/footer.njk` — `h3.footer-corp-title`, `aria-label` логотипа.
- `src/styles/components.css` — кнопки-точки карусели 24×24, `gap: 0`.
- `src/assets/js/section-rotator.js`, `src/_includes/components/section-rotator.njk` — полный видимый текст в `aria-label` карточек.
- `.eleventy.js` — `width`/`height` из `sharp` для `<img>` из `IMAGE_TARGETS`; passthrough `src/content/htaccess` → `.htaccess`.
- `src/content/htaccess` — MIME и кэш для AVIF.
- `deploy.sh` — `*.avif` и `.htaccess` в `chmod 644`.
