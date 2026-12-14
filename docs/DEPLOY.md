# Деплой

Сайт: https://сит.бардаков.рф/
Хостинг: Beget, статический сайт (Eleventy 3) собирается на сервере скриптом `deploy.sh`.

## Как это работает

```
git@github.com:DimaNikolaevi4/bardakov.rf.git (ветка main)
        |  git clone / git fetch + reset --hard + clean -fd
        v
~/bardakov.rf-v2/temp-build          — рабочая копия репозитория на сервере
        |  npm ci && npm run build
        |  (postbuild сам запускает pagefind — поиск по сайту)
        v
~/bardakov.rf-v2/temp-build/public   — готовая сборка
        |  очистка public_html (symlink'и НЕ трогаются) + cp -r
        v
~/bardakov.rf-v2/public_html         — то, что отдаётся посетителям
        |
        v
https://сит.бардаков.рф/
```

## Запуск

```bash
# 1. Подключиться к хостингу
ssh mitiba@narnia.beget.com

# 2. Первый запуск: положить скрипт ВНЕ temp-build (в temp-build его
#    git reset --hard может перезаписать во время выполнения)
#    Локально из корня репозитория:
scp deploy.sh mitiba@narnia.beget.com:~/bardakov.rf-v2/deploy.sh
#    Затем на сервере:
bash ~/bardakov.rf-v2/deploy.sh
```

Повторные запуски делают `git fetch` + `reset --hard` + `npm ci` + `npm run build`
и заново раскладывают сборку в `public_html/`. При изменении `deploy.sh` в репозитории
не забудьте заново скопировать его на сервер (`scp` выше).

## Структура на сервере

```
~/bardakov.rf-v2/
├── public_html/            — корень сайта https://сит.бардаков.рф/
│   ├── assets/             — css, js, картинки из сборки
│   │   ├── video       -> ../large-media/video       (symlink)
│   │   ├── documents   -> ../large-media/documents   (symlink)
│   │   └── img-large   -> ../large-media/images      (symlink)
│   └── ...                 — остальное содержимое из temp-build/public/
├── large-media/            — тяжёлые файлы, ТОЛЬКО на хостинге
│   ├── video/
│   ├── documents/
│   └── images/
└── temp-build/             — рабочая копия git-репозитория + сборка
```

## Что живёт ТОЛЬКО на хостинге

Эти данные не хранятся в репозитории (в git входят только исходники):

| Путь | Что это |
|---|---|
| `~/bardakov.rf-v2/large-media/video/` | тяжёлые видеофайлы |
| `~/bardakov.rf-v2/large-media/documents/` | PDF и другие документы |
| `~/bardakov.rf-v2/large-media/images/` | крупные изображения |
| `public_html/assets/{video,documents,img-large}` | symlink'и на `../large-media/*` |

> **⚠️ КРИТИЧЕСКИ ВАЖНО:** symlink-папки `assets/video`, `assets/documents`,
> `assets/img-large` **нельзя удалять,
> перезаписывать или заменять обычными папками**. Скрипт `deploy.sh` специально
> проверяет `[ -L ]` и обходит их при очистке. Если symlink'и потерять, все
> тяжёлые файлы будут потеряны безвозвратно — в git их нет, восстановить можно
> только из резервной копии хостинга.

Новый тяжёлый файл публикуется загрузкой напрямую в `large-media/`
(файловый менеджер Beget или SFTP) — после этого он доступен по ссылке
`https://сит.бардаков.рф/assets/.../имя-файла`.

## Лимит объёма

На хостинге действует **лимит прироста объёма — 5 ГБ**. Учитывайте:

- в git не кладите тяжёлые файлы (видео, PDF, крупные картинки) — они должны
  жить только в `large-media/` на сервере;
- перед массовой загрузкой проверяйте свободное место (`df -h` на сервере)
  и общий размер `large-media` (`du -sh ~/bardakov.rf-v2/large-media`);
- скрипт `deploy.sh` в конце выводит занятый объём `~/bardakov.rf-v2`.

## Права доступа

После копирования скрипт ставит `644` на файлы (html, css, js, json, xml, txt,
картинки, шрифты, wasm) и `755` на папки. `find` не следует за symlink'ами,
поэтому цели `large-media` не затрагиваются.

## Откат

1. Посмотреть нужный коммит: `cd ~/bardakov.rf-v2/temp-build && git log --oneline`
2. Откатить рабочую копию: `git reset --hard <предыдущий коммит>`
3. Повторно запустить `bash deploy.sh` — сервер пересоберёт и заново
   выложит выбранную версию.

Откат не влияет на `large-media/` и symlink'и — они не входят в git.
