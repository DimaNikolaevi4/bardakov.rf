/* ============================================================
 * cookie-consent.js — уведомление о файлах cookie
 * Создано: 2026-12-28; обновлено: 2026-12-31
 *
 * Яндекс.Метрика и другие сторонние счётчики на сайте отключены,
 * поэтому скрипт только показывает уведомление и запоминает выбор
 * Пользователя в localStorage 'bardakov-cookie-consent':
 *   { choice: 'accepted' | 'rejected', ts: <ms>, expires: <ms> }
 * Срок хранения выбора — 1 год. Внешние запросы не выполняются.
 * ============================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "bardakov-cookie-consent";
  const TTL_MS = 365 * 24 * 60 * 60 * 1000; // 1 год

  const banner = document.getElementById("cookie-banner");
  if (!banner) return;

  const acceptBtn = banner.querySelector("[data-cookie-accept]");
  const rejectBtn = banner.querySelector("[data-cookie-reject]");

  function readConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || (data.choice !== "accepted" && data.choice !== "rejected")) return null;
      if (typeof data.expires !== "number" || Date.now() > data.expires) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(choice) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          choice: choice,
          ts: Date.now(),
          expires: Date.now() + TTL_MS,
        })
      );
    } catch (e) {
      // localStorage недоступен (приватный режим и т.п.) — выбор
      // действует до конца текущей страницы, баннер покажется снова.
    }
  }

  // Баннер фиксирован внизу: сдвигаем кнопку «Наверх», чтобы она
  // не пряталась под баннером (CSS: body.has-cookie-banner .scroll-top).
  // Высоту баннера снимает ResizeObserver — без синхронного чтения
  // offsetHeight (оно давало forced reflow на весь документ).
  function syncBannerState() {
    document.body.classList.toggle("has-cookie-banner", !banner.hidden);
    if (banner.hidden) {
      document.documentElement.style.removeProperty("--cookie-banner-height");
    }
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(function (entries) {
      if (banner.hidden) return;
      const entry = entries[0];
      const height = entry.borderBoxSize
        ? entry.borderBoxSize[0].blockSize
        : entry.contentRect.height;
      document.documentElement.style.setProperty("--cookie-banner-height", Math.round(height) + "px");
    });
    observer.observe(banner);
  }

  function showBanner() {
    banner.hidden = false;
    syncBannerState();
  }

  function hideBanner() {
    banner.hidden = true;
    syncBannerState();
  }

  function onChoice(choice) {
    saveConsent(choice);
    hideBanner();
  }

  if (acceptBtn) acceptBtn.addEventListener("click", function () { onChoice("accepted"); });
  if (rejectBtn) rejectBtn.addEventListener("click", function () { onChoice("rejected"); });

  const consent = readConsent();
  if (consent) {
    hideBanner();
  } else {
    showBanner();
  }
})();
