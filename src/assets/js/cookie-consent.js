/* ============================================================
 * cookie-consent.js — баннер cookie и согласие на Яндекс.Метрику
 * Создано: 2026-12-28
 *
 * Логика (как на старом сайте бардаков.рф, но без блокировки
 * document.cookie):
 *   - пока выбора нет — показываем баннер, Метрику НЕ грузим;
 *   - «Принять» — сохраняем согласие на год и подключаем Метрику;
 *   - «Отклонить» — сохраняем отказ на год, Метрика не грузится.
 *
 * Выбор хранится в localStorage 'bardakov-cookie-consent':
 *   { choice: 'accepted' | 'rejected', ts: <ms>, expires: <ms> }
 * Свои служебные данные сайта (тема, настройки доступности)
 * не затрагиваются — они нужны для работы сайта.
 * ============================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "bardakov-cookie-consent";
  const TTL_MS = 365 * 24 * 60 * 60 * 1000; // 1 год
  const METRIKA_SRC = "https://mc.yandex.ru/metrika/tag.js";

  const banner = document.getElementById("cookie-banner");
  if (!banner) return;

  const acceptBtn = banner.querySelector("[data-cookie-accept]");
  const rejectBtn = banner.querySelector("[data-cookie-reject]");
  const metrikaId = banner.dataset.metrikaId || "";
  let metrikaLoaded = false;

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

  // Загрузка Яндекс.Метрики — только после явного согласия.
  function loadMetrika() {
    if (metrikaLoaded || !metrikaId) return;
    metrikaLoaded = true;

    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      for (let j = 0; j < document.scripts.length; j++) {
        if (document.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, "script", METRIKA_SRC, "ym");

    window.ym(Number(metrikaId) || metrikaId, "init", {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true,
    });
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
    if (choice === "accepted") loadMetrika();
  }

  if (acceptBtn) acceptBtn.addEventListener("click", function () { onChoice("accepted"); });
  if (rejectBtn) rejectBtn.addEventListener("click", function () { onChoice("rejected"); });

  const consent = readConsent();
  if (consent) {
    hideBanner();
    if (consent.choice === "accepted") loadMetrika();
  } else {
    showBanner();
  }
})();
