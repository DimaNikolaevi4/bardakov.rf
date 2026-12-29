# Инвентарь папки `old/`

> Сводка содержимого архивной папки `old/` в репозитории `bardakov.rf`.
> Создано в рамках Этапа 1.1 чек-листа миграции.
> Дата: 2026-10-08. Актуализировано: 2026-12-29 (отбор контента и статус миграции — в конце документа).

---

## Назначение папки

`old/` — **архив старой версии сайта** на Joomla 5 и промежуточных статических страниц.
**Не изменять**, кроме случаев критического бага на действующем сайте.
Полный архив будет перенесён в ветку `archive-joomla` на Этапе 6.

---

## Структура

```
old/
├── CHECKLIST.md           # Старый чек-лист (архивный, не активен)
├── DESIGN.md              # Дизайн-система (токены, темы, типографика) — источник правды для Этапа 3
├── package.json           # Старый package.json (pagefind зависимость)
├── replit.md              # Описание проекта для Replit
├── бардаков.рф.txt        # Исходная идея сайта
├── attached_assets/       # Временные ассеты (1 файл)
├── homepage/              # Альтернативная главная на jQuery/Flipster
├── joomla/                # Файлы сайта на Joomla 5 (только кастомные)
└── new-stack/             # Современная статическая версия (49 HTML-страниц + assets)
```

---

## Сводка по директориям

| Директория | Файлов | Размер | Назначение |
|---|---:|---:|---|
| `attached_assets/` | 1 | 12K | Временный ассет (фрагмент HTML футера) — не нужен в production |
| `homepage/` | 4 | 64K | Альтернативная главная страница на jQuery + Flipster — устарела |
| `joomla/` | 331 | 162M | Файлы сайта на Joomla 5: шаблон `rt_elixir`, изображения, PDF, документы |
| `new-stack/` | 466 | 185M | Современный статический сайт (49 HTML-страниц + CSS/JS/images/docs) |
| **Корневые файлы** | 5 | 33K | Документация и метаданные |

**Итого:** 807 файлов, ~347 MB.

---

## `new-stack/site/` — основной источник контента для миграции

Это самая ценная часть архива — здесь лежит уже переработанный статический сайт, из которого будем брать контент.

### HTML-страницы (50 шт.)

| Раздел | Страниц | Путь |
|---|---:|---|
| Главная + 404 + поиск | 3 | `index.html`, `404.html`, `search/index.html` |
| Обо мне | 5 | `obo-mne/index.html`, `kontakty.html`, `metodicheskaya-rabota.html`, `khobbi.html`, `dostizheniya.html` |
| Обучение | 16 | `obuchenie/index.html`, `kip/`, `kip/prakticheskie-kip/` (9 практик), `ksk.html`, `elektromonter.html`, `pm02/lektsii/` |
| Абитуриенту | 12 | `abiturientu/index.html`, `professii/` (6), `spetsialnosti/` (2), `dokumentatsiya.html` |
| Воспитание | 10 | `vospitanie/index.html`, `dlya-roditelej/` (6), `razgovory-o-vazhnom.html`, `prakticheskie-sovety-studentam.html` |

### Ассеты

- `assets/css/style.css` — текущие стили (будут заменены дизайн-системой из Этапа 3)
- `assets/components/` — `header.html`, `footer.html`, `page-template.html` (fetch-инклуды)
- `assets/images/` — все изображения сайта (нужно перенести и оптимизировать в WebP на Этапе 5.2)
- `assets/docs/` — PDF/DOCX документы (30+ PDF «Разговоры о важном», учебные материалы, нормативные документы)
- `favicon.ico`, `robots.txt`, `sitemap.xml`

---

## `joomla/` — архив Joomla 5

Только кастомные файлы (стандартные ядро Joomla исключены через `joomla/.gitignore`).

### Ключевые подсекции

- `joomla/templates/rt_elixir/` — кастомный шаблон сайта (не нужен в новой версии)
- `joomla/images/` — дубликаты изображений (часть уже скопирована в `new-stack/site/assets/images/`)
- `joomla/images/pdf/` — PDF-документы:
  - `vospitanie/` — 6 нормативных документов (Устав, Правила, Положения)
  - `razgovor/` — 30+ PDF «Разговоры о важном» (праздничные тематические материалы)
  - `obychen/` — курс лекций по материаловедению
- `joomla/dok24/` — 2 документа (`практосы комп модель1.doc`, `компьютерные сети.pdf`)
- `joomla/configuration.php.example` — шаблон конфигурации Joomla (с плейсхолдерами)
- `joomla/sitemap.xml` — карта сайта Joomla (источник URL для редиректов)
- `joomla/robots.txt` — robots.txt Joomla
- `joomla/yandex_0ff2f2d3e1d3590d.html` — верификация Yandex.Webmaster
- `joomla/.htaccess` — конфигурация Apache (ЧПУ, редиректы, безопасность)

### Большие файлы (исключены из git через `.gitignore`)

- `joomla/images/Animation/Бардаков_самопризентация.mp4` — видео самопрезентации
- `joomla/images/Animation/2-1-2400.mp4` — второе видео

---

## `attached_assets/` — временные ассеты

- `Pasted--section-class-footer-resources-aria-labelledby-footer-_1779374545602.txt` — фрагмент HTML футера
- **Можно удалить на Этапе 6** (очистка репозитория)

---

## `homepage/` — альтернативная главная

- `index.html`, `style.css`, `scripts/init.js`, `scripts/jquery.flipster.min.js`
- Использовала jQuery + Flipster для слайдера
- **Устарела** — будет заменена новой главной на Eleventy (Этап 3.3)

---

## Что брать для миграции

| Что | Откуда | Куда |
|---|---|---|
| Тексты страниц | `new-stack/site/**/*.html` + старый живой сайт (Joomla) | `src/content/**/*.njk` (сверка — `migration-source/`) |
| Изображения | `new-stack/site/assets/images/` | `src/assets/images/` (WebP через sharp; портреты — через `IMAGE_TARGETS`, галереи — готовые WebP) |
| PDF/DOCX документы | `new-stack/site/assets/docs/`, `joomla/images/pdf/` | хостинг `~/bardakov.rf-v2/large-media/documents/` → `/assets/documents/...` (в git не коммитятся, см. `docs/large-files-strategy.md`) |
| Структура меню | `new-stack/site/assets/components/header.html` | `src/_data/menu.yaml` |
| Контакты | `new-stack/site/obo-mne/kontakty.html` | `src/_data/contacts.yaml` |
| Дизайн-токены | `docs/DESIGN.md` | `src/styles/tokens.css` |
| URL для редиректов | `joomla/sitemap.xml` | `migration-source/redirects.csv` |
| Правила .htaccess | `joomla/.htaccess` | `.htaccess` в `public/` на хостинге (кэш, редиректы; см. `audit/current-site/`) |
| robots.txt | `joomla/robots.txt`, `new-stack/site/robots.txt` | `src/content/robots.txt` |

---

## Отбор контента и статус миграции на 29.12.2026

Задача `old-inventory`: пройтись по инвентарю и решить, что из старого контента
переносим в статику. Все содержательные разделы `new-stack/site/` перенесены
в `src/content/`; архив `old/` остаётся неприкосновенным источником.

| Раздел `old/new-stack/site/` | Страниц | Статус | Куда перенесено |
|---|---:|---|---|
| `index.html`, `404.html`, `search/index.html` | 3 | главная и служебные — сделаны ранее | `src/content/index.njk`, `404.njk`, `search.njk` |
| `obo-mne/` | 5 + главы книги | перенесено 28.12.2026 | `/obo-mne/`, `/obo-mne/biografiya/`, `/obo-mne/metodicheskaya-rabota/`, `/obo-mne/dostizheniya/`, `/obo-mne/khobbi/`, главы 1–2, `/obo-mne/kontakty/` |
| `vospitanie/` | 10 | перенесено 28.12.2026 | `/vospitanie/`, `/vospitanie/dlya-roditelej/` (6 статей), `/vospitanie/razgovory-o-vazhnom/`, `/vospitanie/prakticheskie-sovety-studentam/`, `/vospitanie/normativnye-dokumenty/` |
| `obuchenie/` | 16 | перенесено 29.12.2026 | `/obuchenie/`, `/obuchenie/kip/`, `/obuchenie/kip/prakticheskie-kip/` + 9 работ, `/obuchenie/elektromonter/`, `/obuchenie/ksk/`, `/obuchenie/pm02/lektsii/` + новый `/obuchenie/pm02/lektsii/razdel-1/` |
| `abiturientu/` | 12 | перенесено 29.12.2026 | `/abiturientu/`, `/abiturientu/professii/` + 6 профессий, `/abiturientu/spetsialnosti/` + 2 специальности, `/abiturientu/dokumentatsiya/` |

### Тексты и факты

- Тексты `obo-mne`, `vospitanie`, `obuchenie`, `abiturientu` сверены со старым живым
  сайтом и архивом; вступления хабов и программа-страницы переписаны живым языком
  на фактах источников, без канцелярита.
- Из практических работ КИП (`old/new-stack/.../kip/prakticheskie-kip/`) убрана
  служебная заглушка «Содержание практической работы будет добавлено позднее»,
  оставлены реальные вводные тексты.
- В `new-stack` у 8 страниц программ подписи к фото не совпадали с изображениями —
  подписи заменены на соответствующие реальным снимкам (см.
  `audit/current-site/obuchenie-abiturientu-2026-12-29.md`).
- Старые ссылки на Joomla-документы заменены на файлы, загруженные на хостинг
  и доступные по `/assets/documents/...` (проверено HTTP 200).

### Документы на хостинге

| Файл в `large-media/documents/` | Откуда | Размер |
|---|---|---:|
| `obuchenie/materialovedenie-kurs-lektsiy.pdf` | `joomla/images/pdf/obychen/materialovedenie_kurs_lektsiy_.pdf` | 1,4 МБ |
| `obuchenie/pr-mdk-03-02-kip-3-kurs.docx` | `new-stack/site/assets/docs/obuchenie/ПР МДК 03.02 КИП 3 КУРС.docx` | 8,9 МБ |
| `obuchenie/pr-mdk-03-02-kip-4-kurs.docx` | `…/ПР МДК 03.02 КИП 4 КУРС.docx` | 14,6 МБ |
| `obuchenie/kompyuternye-seti.pdf` | `joomla/dok24/компьютерные сети.pdf` | 438 КБ |
| `obuchenie/praktikum-kompyuternoe-modelirovanie.doc` | `joomla/dok24/практосы комп модель1.doc` | 553 КБ |
| `razgovor/*.pdf` (32 файла) | `joomla/images/pdf/razgovor/` | 39 МБ |
| `vospitanie/*` (6 файлов) | `joomla/images/pdf/vospitanie/` | 5,8 МБ |

### Что остаётся в архиве `old/` и не переносится

- `joomla/` (шаблон `rt_elixir`, дубликаты изображений, конфигурация, старые `.htaccess`
  и `sitemap.xml`) — исторический архив, переносится в ветку `archive-joomla` (Этап 6).
- `homepage/` (альтернативная главная на jQuery/Flipster) и `attached_assets/` — устарели,
  в production не нужны.
- `joomla/images/Animation/Бардаков_самопризентация.mp4`, `2-1-2400.mp4` — большие видео,
  на сайте используются перекодированные версии с хостинга (`large-media/video/`).
- Методические указания «Электромонтёр» (ПР ПМ 01 МДК 01.02, ПР ПМ 02 МДК 02.01,
  ПР ПМ 03 МДК 03.01, ЛПР) — файлов в архиве нет, на странице оставлены только
  названия без ссылок.
- Учебные материалы по другим предметам и специальностям, которых нет в `new-stack`
  (в т.ч. старый контент Joomla вне `new-stack/site/`), не переносятся: в новом сайте
  их заменяют актуальные разделы.
