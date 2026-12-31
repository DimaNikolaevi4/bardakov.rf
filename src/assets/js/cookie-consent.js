/* ============================================================
 * cookie-consent.js — информационное уведомление о локальном хранилище
 * Создано: 2026-12-28; обновлено: 2026-12-31
 *
 * Яндекс.Метрика и другие сторонние счётчики на сайте отключены,
 * cookie не устанавливаются. Уведомление носит информационный характер:
 * одна кнопка «Понятно» скрывает его и сохраняет ФАКТ ПОКАЗА в localStorage
 * 'bardakov-cookie-consent': { acknowledged: true, ts: <ms>, expires: <ms> }
 * (срок — 1 год). Внешние запросы не выполняются.
 *
 * Обратная совместимость: старые записи { choice: 'accepted' | 'rejected' }
 * тоже считаются валидными — у тех, кто уже нажимал «Принять»/«Отклонить»,
 * уведомление повторно не появится.
 * ============================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "bardakov-cookie-consent";
  const TTL_MS = 365 * 24 * 60 * 60 * 1000; // 1 год

  const banner = document.getElementById("cookie-banner");
  if (!banner) return;

  const ackBtn = banner.querySelector("[data-cookie-ack]");

  function readNotice() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data) return null;

      // Новый формат: факт показа уведомления.
      const acknowledged = data.acknowledged === true;
      // Старый формат (до 31.12.2026): выбор в баннере согласия.
      const legacyChoice = data.choice === "accepted" || data.choice === "rejected";

      if (!acknowledged && !legacyChoice) return null;
      if (typeof data.expires !== "number" || Date.now() > data.expires) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function saveAcknowledged() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          acknowledged: true,
          ts: Date.now(),
          expires: Date.now() + TTL_MS,
        })
      );
    } catch (e) {
      // localStorage недоступен (приватный режим и т.п.) — уведомление
      // скрывается до конца текущей страницы, при следующем заходе покажется снова.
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

  if (ackBtn) {
    ackBtn.addEventListener("click", function () {
      saveAcknowledged();
      hideBanner();
    });
  }

  if (readNotice()) {
    hideBanner();
  } else {
    showBanner();
  }
})();
