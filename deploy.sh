#!/bin/bash
# Деплой сайта «Бардаковы» — https://сит.бардаков.рф
#
# Источник кода: git@github.com:DimaNikolaevi4/bardakov.rf.git, ветка main.
# Запуск на сервере Beget: ssh mitiba@narnia.beget.com, затем bash deploy.sh
#
# ВАЖНО: часть данных живёт ТОЛЬКО на хостинге и в репозитории их нет намеренно:
#   ~/bardakov.rf-v2/large-media/{video,documents,images} — тяжёлые файлы (видео,
#       PDF, крупные картинки), к ним ведут symlink'и в public_html/assets/:
#       assets/video, assets/documents, assets/img-large (ранее images).
# Эти symlink'и и их цели НИКОГДА не удалять и не перезаписывать — при их потере
# все тяжёлые файлы будут потеряны безвозвратно (в git их нет).
# Очистка ниже специально обходит их через проверку [ -L ] — не убирайте эти
# проверки, иначе при деплое медиа будут удалены с сайта.
set -e

RED=$'\033[0;31m'
GREEN=$'\033[0;32m'
YELLOW=$'\033[0;33m'
NC=$'\033[0m'

log_info()    { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1"; }

PROJECT_DIR="$HOME/bardakov.rf-v2"
NVM_DIR="$HOME/.nvm"
BUILD_DIR="$PROJECT_DIR/temp-build"
PUBLIC_HTML="$PROJECT_DIR/public_html"
REPO_URL="git@github.com:DimaNikolaevi4/bardakov.rf.git"
REPO_BRANCH="main"

# SSH-ключ GitHub (доступ к приватному репозиторию)
GIT_SSH="ssh -i ~/.ssh/github -o IdentitiesOnly=yes"

# Папка, которая в public_html/ содержит symlink'и на large-media.
# Её нельзя удалять целиком — чистим только содержимое, обходя symlink'и.
ASSETS_DIR_NAME="assets"

ensure_node() {
    if command -v node &>/dev/null && command -v npm &>/dev/null; then
        log_info "Node.js $(node -v) готов."
        return 0
    fi
    log_warn "Устанавливаем Node.js через NVM..."
    if [ ! -s "$NVM_DIR/nvm.sh" ]; then
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
    fi
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    if ! command -v node &>/dev/null; then
        nvm install --lts
        nvm use --lts
        nvm alias default 'lts/*'
    fi
    log_info "Node.js $(node -v) готов."
}

# Очистка public_html перед копированием.
# Правило: удалять всё, КРОМЕ symlink'ов и папки assets (в ней лежат symlink'и).
# Работаем только с записями верхнего уровня, никогда не заходим внутрь
# symlink-папок: сначала проверяем [ -L ] (символическая ссылка — не трогаем).
clean_public_html() {
    log_info "Очищаем public_html (symlink'и НЕ трогаем)..."

    local entry name
    # --- Верхний уровень public_html/ ---
    # Здесь удаляем всё, кроме: symlink'ов (на всякий случай) и папки assets/
    # (внутри неё живут symlink'и video/documents/img-large).
    for entry in "$PUBLIC_HTML"/* "$PUBLIC_HTML"/.[!.]* "$PUBLIC_HTML"/..?*; do
        # Если glob не совпал — остаются шаблоны, пропускаем
        [ -e "$entry" ] || [ -L "$entry" ] || continue
        name="$(basename "$entry")"

        if [ -L "$entry" ]; then
            # Символическая ссылка верхнего уровня — не удаляем и не заходим внутрь
            log_warn "Оставляем symlink: $name"
            continue
        fi
        if [ "$name" = ".htaccess" ]; then
            # Конфигурация Apache — сохраняем (страховка, как в cit-calck)
            log_warn "Оставляем: .htaccess"
            continue
        fi
        if [ -d "$entry" ] && [ "$name" = "$ASSETS_DIR_NAME" ]; then
            # Папку assets/ не удаляем — чистим её содержимое отдельно ниже
            continue
        fi
        rm -rf "$entry"
    done

    # --- Содержимое assets/ ---
    # Чистим всё, кроме трёх symlink-записей (video, documents, img-large),
    # а также любых других symlink'ов (например, ещё не переименованного images).
    if [ -d "$PUBLIC_HTML/$ASSETS_DIR_NAME" ] && [ ! -L "$PUBLIC_HTML/$ASSETS_DIR_NAME" ]; then
        for entry in "$PUBLIC_HTML/$ASSETS_DIR_NAME"/* "$PUBLIC_HTML/$ASSETS_DIR_NAME"/.[!.]*; do
            [ -e "$entry" ] || [ -L "$entry" ] || continue
            if [ -L "$entry" ]; then
                # Symlink на large-media — свято храним
                log_warn "Оставляем symlink: $ASSETS_DIR_NAME/$(basename "$entry")"
                continue
            fi
            rm -rf "$entry"
        done
    fi
}

run_deploy() {
    log_info "Начало деплоя..."
    cd "$PROJECT_DIR" || { log_error "Нет папки $PROJECT_DIR"; exit 1; }

    # === Обновление рабочей копии репозитория ===
    if [ -d "$BUILD_DIR/.git" ]; then
        log_info "Обновляем существующий репозиторий (git fetch)..."
        cd "$BUILD_DIR"
        GIT_SSH_COMMAND="$GIT_SSH" git fetch origin "$REPO_BRANCH"
        GIT_SSH_COMMAND="$GIT_SSH" git reset --hard "origin/$REPO_BRANCH"
        GIT_SSH_COMMAND="$GIT_SSH" git clean -fd
    else
        log_info "Клонируем репозиторий (первый запуск)..."
        GIT_SSH_COMMAND="$GIT_SSH" git clone --branch "$REPO_BRANCH" "$REPO_URL" "$BUILD_DIR"
        cd "$BUILD_DIR"
    fi

    # === Зависимости ===
    # В package.json все зависимости (включая devDependencies: eleventy, sharp,
    # pagefind) лежат обычными dependencies/devDependencies — npm ci ставит
    # полное дерево по package-lock.json.
    log_info "Устанавливаем зависимости (npm ci)..."
    npm ci

    # === Сборка ===
    # postbuild автоматически запускает pagefind (поиск по сайту) — это нормально.
    log_info "Собираем проект (npm run build)..."
    npm run build

    [ -d "$BUILD_DIR/public" ] || { log_error "Сборка не создала $BUILD_DIR/public"; exit 1; }

    # === Очистка public_html ===
    clean_public_html

    # === Копирование в public_html ===
    # cp -r со слиянием: содержимое public/ переносится в public_html/,
    # существующие symlink'и в assets/ не перезаписываются (имён-конфликтов
    # между сборкой и video/documents/img-large нет).
    log_info "Копируем файлы сборки в public_html..."
    cp -r "$BUILD_DIR/public/." "$PUBLIC_HTML/"

    # === Права доступа ===
    log_info "Устанавливаем права..."
    find "$PUBLIC_HTML" -type f \( \
        -name "*.html" -o -name "*.css" -o -name "*.js" -o -name "*.mjs" -o \
        -name "*.json" -o -name "*.xml" -o -name "*.txt" -o -name "*.svg" -o \
        -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" -o -name "*.webp" -o \
        -name "*.avif" -o -name "*.ico" -o -name "*.woff" -o -name "*.woff2" -o \
        -name "*.wasm" -o -name ".htaccess" \) \
        -exec chmod 644 {} \;
    # find по умолчанию НЕ следует за symlink'ами — цели large-media не затрагиваются
    find "$PUBLIC_HTML" -type d -exec chmod 755 {} \;

    # === Оценка объёма (лимит прироста на хостинге — 5 ГБ) ===
    local usage
    usage=$(du -sh "$PROJECT_DIR" 2>/dev/null | cut -f1 || echo "?")
    log_info "Занятый объём $PROJECT_DIR: $usage (лимит прироста на хостинге — 5 ГБ)"

    # temp-build не удаляем — следующий деплой обновится через git fetch.
    log_info "Деплой завершён! Сайт: https://сит.бардаков.рф"
    log_warn "Напоминание: тяжёлые файлы (large-media) класть ТОЛЬКО на хостинг, не в git. Лимит прироста объёма — 5 ГБ."
}

ensure_node
run_deploy
