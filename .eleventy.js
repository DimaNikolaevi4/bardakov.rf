// .eleventy.js — конфигурация Eleventy для bardakov.rf
// Обновлено: 2026-10-09 (Этап 2.2)

import eleventyPluginRss from "@11ty/eleventy-plugin-rss";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Image from "@11ty/eleventy-img";
import sharp from "sharp";
import esbuild from "esbuild";

// Хеши ассетов для сброса кеша: браузер держит JS/CSS до 7 дней,
// поэтому после деплоя ссылки в HTML получают ?v=<хеш файла>.
const assetHashes = new Map();
// Хеши сгенерированных на лету файлов (собранный site.css) — в src/ их нет.
const generatedHashes = new Map();

// CSS-бандл (perf-media, 28.12.2026): 9 render-blocking <link> собираются
// в один минифицированный /assets/css/site.css. Порядок = порядок подключения
// в base.njk до объединения (каскад и @font-face не меняются).
const CSS_BUNDLE_SOURCES = [
  "src/styles/tokens.css",
  "src/styles/typography.css",
  "src/styles/layout.css",
  "src/styles/a11y.css",
  "src/assets/fonts/bootstrap-icons/bootstrap-icons.css",
  "src/styles/components.css",
  "src/styles/section-rotator.css",
  "src/styles/idea-iceman.css",
  "src/styles/idea-subq.css",
];

function assetVersion(urlPath) {
  if (generatedHashes.has(urlPath)) return generatedHashes.get(urlPath);
  if (assetHashes.has(urlPath)) return assetHashes.get(urlPath);

  const source = urlPath
    .replace(/^\/assets\/css\//, "src/styles/")
    .replace(/^\/assets\//, "src/assets/");

  let hash = "";
  try {
    const file = path.join(process.cwd(), source);
    hash = crypto
      .createHash("sha256")
      .update(fs.readFileSync(file))
      .digest("hex")
      .slice(0, 8);
  } catch {
    hash = "";
  }

  assetHashes.set(urlPath, hash);
  return hash;
}

export default function (eleventyConfig) {
  // === Passthrough copies (файлы копируются в public/ без обработки) ===
  eleventyConfig.addPassthroughCopy({ "src/assets/": "assets/" });
  // src/styles/ отдельно не копируется: CSS собирается в один site.css
  // (см. eleventy.before ниже), исходники в public/ не попадают.
  eleventyConfig.addPassthroughCopy({ "src/content/robots.txt": "robots.txt" });
  // Favicon — SVG + PNG fallback в корень public/
  eleventyConfig.addPassthroughCopy({ "src/assets/favicon.svg": "favicon.svg" });
  eleventyConfig.addPassthroughCopy({ "src/assets/favicon-16.png": "favicon-16.png" });
  eleventyConfig.addPassthroughCopy({ "src/assets/favicon-32.png": "favicon-32.png" });
  eleventyConfig.addPassthroughCopy({ "src/assets/favicon-48.png": "favicon-48.png" });
  eleventyConfig.addPassthroughCopy({ "src/assets/apple-touch-icon-180.png": "apple-touch-icon.png" });
  eleventyConfig.addPassthroughCopy({ "src/content/sitemap.xml": "sitemap.xml" });
  // .htaccess: MIME-тип AVIF (Beget не знает .avif по умолчанию)
  eleventyConfig.addPassthroughCopy({ "src/content/htaccess": ".htaccess" });
  eleventyConfig.addPassthroughCopy({ "src/content/yandex_*.html": "./" });

  // Исключить служебные файлы из обработки как шаблоны
  eleventyConfig.ignores.add("src/content/yandex_*.html");

  // === Шаблонизаторы ===
  // Nunjucks для .njk файлов (по умолчанию)
  // html НЕ обрабатывается как шаблон — это служебные файлы (yandex_*.html и т.п.)
  eleventyConfig.setTemplateFormats(["njk", "md", "11ty.js"]);

  // Markdown настройки
  eleventyConfig.amendLibrary("md", (mdLib) => {
    mdLib.set({ html: true, breaks: false, linkify: true, typographer: true });
  });

  // === Кастомные фильтры ===

  // Версионирование локальных ассетов по содержимому файла.
  // Добавляет ?v=<hash> к href/src/poster вида /assets/..., чтобы после
  // деплоя браузер не показывал старые JS/CSS из своего кеша.
  eleventyConfig.addTransform("assetVersion", function (content, outputPath) {
    if (!outputPath || !String(outputPath).endsWith(".html")) return content;

    return content.replace(
      /\b(href|src|poster)="(\/assets\/[^"?#]+)"/g,
      (match, attribute, urlPath) => {
        const version = assetVersion(urlPath);
        return version ? `${attribute}="${urlPath}?v=${version}"` : match;
      },
    );
  });

  // === Изображения: AVIF/WebP через @11ty/eleventy-img (задача perf-media) ===
  // {% image src alt sizes class loading %} → <picture> с AVIF, WebP и <img>-fallback
  // на оригинал.
  //
  // Шорткод СИНХРОННЫЙ, генерация выполняется заранее в хуке eleventy.before.
  // Причина: асинхронный шорткод в Nunjucks молча теряет вывод, если вызов
  // находится внутри {% if %} или {% macro %} — include с async-шорткодом внутри
  // {% if %} отрендерился пустым без единой ошибки (проверено экспериментально
  // 26.12.2026). Синхронный шорткод работает в любом контексте.
  //
  // Файлы генерируются при сборке в public/assets/images/ (в git не попадают,
  // на сервере пересобираются sharp'ом при каждом деплое). Имена содержат хэш
  // исходника — при обновлении картинки меняется URL, и 30-дневный кэш Beget
  // не отдаёт устаревшую версию.
  // widths подобраны под реальные размеры отображения (см. sizes).
  const IMAGE_TARGETS = {
    "/assets/images/home-slider/profile.jpeg": [480, 800, 1200],
    "/assets/images/home-slider/education.jpg": [480, 800, 1200],
    "/assets/images/home-slider/teaching.jpg": [480, 800, 1200],
    "/assets/images/teacher-of-year-2025.png": [400, 800, 1053],
    "/assets/images/ikonccilki/logo_min_rost.png": [64, 96, 128],
    "/assets/images/ikonccilki/pr-rf.webp": [64, 128],
    "/assets/images/ikonccilki/min-pr.webp": [64, 128],
    "/assets/images/ikonccilki/cropped-logo_rosobrnadzor-2.png": [64, 128],
    "/assets/images/ikonccilki/prok-rf.webp": [64, 128],
    "/assets/images/ikonccilki/min-tr.webp": [64, 128],
    "/assets/images/ikonccilki/MCHS.webp": [64, 128],
    "/assets/images/ikonccilki/rtn.webp": [64, 128],
    "/assets/images/ikonccilki/MNVO.webp": [64, 128],
    "/assets/images/rotator/rodilsya.jpg": [320, 480, 640],
    "/assets/images/rotator/uchilsya.jpg": [320, 480, 640],
    "/assets/images/rotator/zhenilsya.jpg": [320, 480, 640],
    "/assets/images/rotator/nachal-rabotat.jpg": [320, 480, 640],
    "/assets/images/rotator/prepodavatel.jpg": [320, 480, 640],
    // Раздел «Обо мне» (28.12.2026): портреты и иллюстрации страниц
    "/assets/images/obo-mne/teacher-at-work.jpg": [320, 480, 640],
    "/assets/images/obo-mne/methodical.jpg": [320, 480, 640],
    "/assets/images/obo-mne/neuro-mult-studio.jpg": [360, 540, 720],
    // Раздел «Воспитание» (28.12.2026): иллюстрации страниц
    "/assets/images/vospitanie/class.jpg": [320, 480, 720],
    "/assets/images/vospitanie/parents.jpg": [320, 480, 640],
    // Разделы «Обучение» и «Абитуриенту» (29.12.2026): иллюстрации страниц
    "/assets/images/obuchenie/kip-lab-1.webp": [320, 480, 600],
    "/assets/images/obuchenie/kip-lab-2.webp": [320, 480, 600],
    "/assets/images/obuchenie/elektro-lab-1.webp": [320, 480, 720],
    "/assets/images/obuchenie/ksk-lab-1.webp": [320, 480, 720],
    "/assets/images/abiturientu/hub-ksk.webp": [320, 480, 720],
  };

  // src → { avif: [{url,width}], webp: [...] }, заполняется в eleventy.before
  const imageVariants = new Map();
  // src → { width, height } исходника: атрибуты width/height у <img>,
  // чтобы браузер знал пропорции до загрузки (Lighthouse unsized-images, CLS).
  const imageDimensions = new Map();

  function imageSourcePath(src) {
    return path.join(
      process.cwd(),
      src.replace(/^\//, "").replace(/^assets\//, "src/assets/"),
    );
  }

  const imageSourceHashes = new Map();
  function imageSourceHash(filePath) {
    if (!imageSourceHashes.has(filePath)) {
      imageSourceHashes.set(
        filePath,
        crypto
          .createHash("sha256")
          .update(fs.readFileSync(filePath))
          .digest("hex")
          .slice(0, 8),
      );
    }
    return imageSourceHashes.get(filePath);
  }

  const escapeAttr = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Предгенерация AVIF/WebP до рендеринга шаблонов
  eleventyConfig.on("eleventy.before", async () => {
    // === CSS-бандл: concat в порядке подключения + минификация esbuild ===
    try {
      const cssSources = CSS_BUNDLE_SOURCES.map((file) =>
        fs.readFileSync(path.join(process.cwd(), file), "utf8"),
      ).join("\n");
      const bundle = await esbuild.transform(cssSources, {
        loader: "css",
        minify: true,
        legalComments: "none",
      });
      const cssDir = path.join(process.cwd(), "public", "assets", "css");
      fs.mkdirSync(cssDir, { recursive: true });
      fs.writeFileSync(path.join(cssDir, "site.css"), bundle.code);
      generatedHashes.set(
        "/assets/css/site.css",
        crypto.createHash("sha256").update(bundle.code).digest("hex").slice(0, 8),
      );
    } catch (err) {
      console.error("[css] Ошибка сборки site.css:", err.message);
      throw err;
    }

    imageVariants.clear();
    imageDimensions.clear();
    for (const [src, widths] of Object.entries(IMAGE_TARGETS)) {
      const input = imageSourcePath(src);
      if (!fs.existsSync(input)) {
        console.warn("[image] Исходник не найден:", src);
        continue;
      }
      try {
        const { width, height } = await sharp(input).metadata();
        if (width && height) imageDimensions.set(src, { width, height });
        const metadata = await Image(input, {
          formats: ["avif", "webp"],
          widths,
          outputDir: path.join(process.cwd(), "public", "assets", "images"),
          urlPath: "/assets/images/",
          filenameFormat: (id, imgSrc, width, format) => {
            const base = path.basename(imgSrc, path.extname(imgSrc));
            // Подпапка относительно src/assets/images/ (home-slider/, ikonccilki/),
            // для файлов в корне — пустая строка. Иначе path.dirname().pop()
            // дал бы "images" и URL превратился бы в /assets/images/images/...
            const normalized = imgSrc.replace(/\\/g, "/");
            const marker = "/assets/images/";
            const idx = normalized.lastIndexOf(marker);
            const relDir =
              idx >= 0
                ? normalized
                    .slice(idx + marker.length)
                    .split("/")
                    .slice(0, -1)
                    .join("/")
                : "";
            const dirPart = relDir ? `${relDir}/` : "";
            const hash = imageSourceHash(imgSrc);
            return `${dirPart}${base}-${width}w-${hash}.${format}`;
          },
          cacheOptions: { duration: "7d" },
        });
        imageVariants.set(src, {
          avif: metadata.avif || [],
          webp: metadata.webp || [],
        });
      } catch (err) {
        console.error("[image] Ошибка генерации:", src, "→", err.message);
      }
    }
  });

  // Пост-обработка public/ после копирования passthrough:
  // 1) .htaccess с долгим кэшем (immutable, 1 год) в каталоги ассетов.
  //    Все файлы в них версионируются ?v=<хеш> (HTML/CSS) или имеют хэш
  //    в имени (AVIF/WebP), поэтому кэш безопасен. Кладём отдельный файл
  //    в каждый каталог, чтобы не задеть тяжёлые медиа по symlink'ам
  //    (assets/video, assets/documents, assets/img-large).
  // 2) Минификация пользовательских JS (vendor-файлы lunr уже минифицированы).
  eleventyConfig.on("eleventy.after", async () => {
    const publicDir = path.join(process.cwd(), "public");
    const htaccessSource = path.join(process.cwd(), "src", "content", "htaccess-assets");
    if (fs.existsSync(htaccessSource)) {
      for (const assetDir of ["css", "js", "vendor", "fonts", "images"]) {
        const dir = path.join(publicDir, "assets", assetDir);
        if (!fs.existsSync(dir)) continue;
        fs.copyFileSync(htaccessSource, path.join(dir, ".htaccess"));
      }
    }

    const jsDir = path.join(publicDir, "assets", "js");
    if (!fs.existsSync(jsDir)) return;
    for (const name of fs.readdirSync(jsDir)) {
      if (!name.endsWith(".js")) continue;
      const file = path.join(jsDir, name);
      const code = fs.readFileSync(file, "utf8");
      const result = await esbuild.transform(code, {
        loader: "js",
        minify: true,
        legalComments: "none",
      });
      fs.writeFileSync(file, result.code);
    }
  });

  function buildImageTag(src, alt, sizes, options, variants) {
    const loading = options.loading || "lazy";
    const cls = options.class ? ` class="${escapeAttr(options.class)}"` : "";
    const fetchpriority = options.fetchpriority
      ? ` fetchpriority="${escapeAttr(options.fetchpriority)}"`
      : "";
    const dims = imageDimensions.get(src);
    const width = options.width || dims?.width;
    const height = options.height || dims?.height;
    const widthAttr = width ? ` width="${width}"` : "";
    const heightAttr = height ? ` height="${height}"` : "";
    const imgTag = `<img src="${src}" alt="${escapeAttr(alt)}" loading="${loading}" decoding="async"${fetchpriority}${cls}${widthAttr}${heightAttr}>`;

    if (!variants) {
      // SVG или картинка вне IMAGE_TARGETS — отдаём оригинал как есть
      return imgTag;
    }

    const srcset = (entries) =>
      entries.map((entry) => `${entry.url} ${entry.width}w`).join(", ");
    const avif = variants.avif;
    const webp = variants.webp;

    return `<picture>${avif.length ? `<source type="image/avif" srcset="${srcset(avif)}" sizes="${escapeAttr(sizes)}">` : ""}${webp.length ? `<source type="image/webp" srcset="${srcset(webp)}" sizes="${escapeAttr(sizes)}">` : ""}${imgTag}</picture>`;
  }

  eleventyConfig.addShortcode("image", function (src, alt, sizes, options = {}) {
    return buildImageTag(src, alt, sizes, options, imageVariants.get(src));
  });

  // slugify: "Привет мир" → "privet-mir" (с поддержкой кириллицы)
  eleventyConfig.addFilter("slugify", (str) => {
    if (!str) return "";
    const map = {
      а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e",
      ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
      н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
      ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
      ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
    };
    return String(str)
      .toLowerCase()
      .replace(/[а-яё]/g, (ch) => map[ch] || ch)
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  });

  // date: ISO дата → "9 октября 2026"
  eleventyConfig.addFilter("dateRu", (dateObj) => {
    if (!dateObj) return "";
    const months = [
      "января", "февраля", "марта", "апреля", "мая", "июня",
      "июля", "августа", "сентября", "октября", "ноября", "декабря",
    ];
    const d = new Date(dateObj);
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  });

  // dateISO: "2026-10-09" → "2026-10-09T00:00:00+03:00"
  eleventyConfig.addFilter("dateISO", (dateObj) => {
    if (!dateObj) return "";
    return new Date(dateObj).toISOString();
  });

  // date: форматирование дат (Nunjucks-compatible)
  // Примеры: {{ "now" | date("Y") }} → 2026
  //          {{ "2026-10-09" | date("d.m.Y") }} → 09.10.2026
  eleventyConfig.addFilter("date", (dateObj, format) => {
    if (!dateObj) return "";
    const d = dateObj === "now" ? new Date() : new Date(dateObj);
    if (isNaN(d.getTime())) return "";

    const pad = (n) => String(n).padStart(2, "0");

    const replacements = {
      Y: d.getFullYear(),
      y: String(d.getFullYear()).slice(-2),
      m: pad(d.getMonth() + 1),
      n: d.getMonth() + 1,
      d: pad(d.getDate()),
      j: d.getDate(),
      H: pad(d.getHours()),
      i: pad(d.getMinutes()),
      s: pad(d.getSeconds()),
    };

    let result = format || "Y-m-d H:i:s";
    for (const [key, value] of Object.entries(replacements)) {
      result = result.replace(new RegExp(key, "g"), value);
    }
    return result;
  });

  // truncate: обрезка строки до указанной длины с многоточием
  eleventyConfig.addFilter("truncate", (str, n = 100) => {
    if (!str) return "";
    if (str.length <= n) return str;
    return str.slice(0, n).trim() + "…";
  });

  // isostring: дата → ISO строка для JSON
  eleventyConfig.addFilter("isostring", (dateObj) => {
    if (!dateObj) return "";
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    if (isNaN(d.getTime())) return "";
    return d.toISOString();
  });

  // limit: взять первые N элементов массива
  eleventyConfig.addFilter("limit", (arr, limit) => {
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, limit);
  });

  // where: фильтр массива объектов по значению поля
  eleventyConfig.addFilter("where", (arr, field, value) => {
    if (!Array.isArray(arr)) return [];
    return arr.filter((item) => item[field] === value);
  });

  // sortByDate: сортировка массива объектов по дате (убывание)
  eleventyConfig.addFilter("sortByDateDesc", (arr, field = "date") => {
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((item) => item[field])
      .sort((a, b) => new Date(b[field]) - new Date(a[field]));
  });

  // absolutizeURL: преобразует относительный URL в абсолютный
  eleventyConfig.addFilter("absolutizeURL", (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    const baseUrl = "https://бардаков.рф";
    return baseUrl + (url.startsWith("/") ? url : "/" + url);
  });

  // === Кастомные коллекции ===

  // Все страницы с датой публикации (для sitemap, RSS)
  eleventyConfig.addCollection("publishedPages", (collectionApi) => {
    return collectionApi
      .getAll()
      .filter((item) => item.data.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  });

  // Все страницы раздела «Обо мне»
  eleventyConfig.addCollection("aboutPages", (collectionApi) => {
    return collectionApi
      .getAll()
      .filter((item) => item.data.section === "obo-mne")
      .sort((a, b) => (a.data.order || 999) - (b.data.order || 999));
  });

  // Все страницы раздела «Обучение»
  eleventyConfig.addCollection("educationPages", (collectionApi) => {
    return collectionApi
      .getAll()
      .filter((item) => item.data.section === "obuchenie")
      .sort((a, b) => (a.data.order || 999) - (b.data.order || 999));
  });

  // Все страницы раздела «Абитуриенту»
  eleventyConfig.addCollection("abiturientuPages", (collectionApi) => {
    return collectionApi
      .getAll()
      .filter((item) => item.data.section === "abiturientu")
      .sort((a, b) => (a.data.order || 999) - (b.data.order || 999));
  });

  // Все страницы раздела «Воспитание»
  eleventyConfig.addCollection("vospitaniePages", (collectionApi) => {
    return collectionApi
      .getAll()
      .filter((item) => item.data.section === "vospitanie")
      .sort((a, b) => (a.data.order || 999) - (b.data.order || 999));
  });

  // === Плагины ===
  eleventyConfig.addPlugin(eleventyPluginRss);

  // === Настройки сервера для dev-режима ===
  eleventyConfig.setServerOptions({
    liveReload: true,
    domDiff: true,
    port: 5000,
    showAllHosts: true,
    showVersion: true,
  });

  return {
    // Папки
    dir: {
      input: "src",
      output: "public",
      includes: "_includes",
      data: "_data",
      layouts: "_includes/layouts",
    },
    // Шаблонизаторы по умолчанию
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
    // Включить автоматическое создание permalink с trailing slash
    trailingSlash: false,
    // Включить обнаружение дат в frontmatter (date: 2026-10-09)
    dataDeepMerge: true,
  };
}
