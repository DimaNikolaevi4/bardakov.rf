(function () {
  "use strict";

  const positionClasses = [
    "is-hidden",
    "is-before",
    "is-left",
    "is-center",
    "is-right",
    "is-after",
  ];
  const accessiblePositions = new Set(["is-left", "is-center", "is-right"]);

  class SectionRotator {
    constructor(root) {
      this.root = root;
      this.stage = root.querySelector(".section-rotator__stage");
      this.cards = Array.from(root.querySelectorAll("[data-rotator-card]"));
      this.status = root.querySelector("[data-rotator-status]");
      this.centerIndex = this.cards.findIndex(
        (card) => card.dataset.rotatorCard === root.dataset.startCenter,
      );
      this.busy = false;

      if (this.centerIndex < 0 || this.cards.length < 3) {
        throw new Error(
          "[section-rotator] The carousel needs a valid center card and at least three cards.",
        );
      }

      this.stage.addEventListener("click", (event) => {
        const card = event.target.closest("[data-rotator-card]");
        if (!card || card.getAttribute("aria-disabled") === "true") return;

        if (card.dataset.position === "is-left") {
          this.shift(-1);
        } else if (card.dataset.position === "is-right") {
          this.shift(1);
        }
      });

      this.render();

      // Автозапуск могли заблокировать до первого действия пользователя —
      // повторяем попытку один раз, когда он кликнет или нажмёт клавишу.
      this.blockedVideo = null;
      const unlock = () => {
        if (!this.blockedVideo) return;
        const video = this.blockedVideo;
        this.blockedVideo = null;
        video
          .play()
          .then(() => {
            video.controls = false;
          })
          .catch(() => {});
      };
      document.addEventListener("pointerdown", unlock, { once: true });
      document.addEventListener("keydown", unlock, { once: true });
    }

    render() {
      this.cards.forEach((card, index) => {
        const rawOffset =
          (index - this.centerIndex + this.cards.length) % this.cards.length;
        const offset =
          rawOffset > this.cards.length / 2
            ? rawOffset - this.cards.length
            : rawOffset;
        const position =
          offset === -2
            ? "is-before"
            : offset === -1
              ? "is-left"
              : offset === 0
                ? "is-center"
                : offset === 1
                  ? "is-right"
                  : offset === 2
                    ? "is-after"
                    : "is-hidden";
        const isVisible = accessiblePositions.has(position);
        const label = card.querySelector("[data-rotator-eyebrow]")?.textContent.trim();
        // В aria-label включаем видимый текст карточки целиком (WCAG 2.5.3
        // Label in Name, Lighthouse label-content-name-mismatch): имя должно
        // содержать видимую надпись, а не только короткий заголовок.
        const text = card
          .querySelector(".section-rotator__text")
          ?.textContent.replace(/\s+/g, " ")
          .trim();
        const cardName = label
          ? `Карточка ${card.dataset.rotatorCard}: ${label}${text ? `. ${text}` : ""}`
          : `Карточка ${card.dataset.rotatorCard}`;

        card.classList.remove(...positionClasses);
        card.classList.add(position);
        card.dataset.position = position;
        card.setAttribute("aria-hidden", String(!isVisible));
        card.setAttribute("tabindex", isVisible ? "0" : "-1");

        const canShift = position === "is-left" || position === "is-right";
        card.setAttribute("aria-disabled", String(this.busy || !canShift));

        if (position === "is-left") {
          card.setAttribute(
            "aria-label",
            `${cardName}, слева. Показать предыдущие карточки.`,
          );
        } else if (position === "is-center") {
          card.setAttribute(
            "aria-label",
            `${cardName}, в центре.`,
          );
        } else if (position === "is-right") {
          card.setAttribute(
            "aria-label",
            `${cardName}, справа. Показать следующие карточки.`,
          );
        }
      });

      this.stage.setAttribute("aria-busy", String(this.busy));
      this.syncVideo();
    }

    // Видео в центральной карточке запускаем вручную: браузер игнорирует
    // autoplay у элемента, который в момент разбора страницы был скрыт
    // (у неактивных карточек .section-rotator__visual имеет display: none).
    syncVideo() {
      const center = this.cards[this.centerIndex];

      this.cards.forEach((card) => {
        card.querySelectorAll("video").forEach((video) => {
          if (card !== center) {
            video.pause();
            return;
          }

          // Ленивая загрузка (perf-media, 28.12.2026): src подставляем только
          // центральной карточке — скрытые карточки видео не скачивают вообще.
          // preload="auto" после подстановки src: файл буферизуется целиком,
          // loop-перезапуск не зависает.
          const dataSrc = video.getAttribute("data-src");
          if (dataSrc && !video.getAttribute("src")) {
            video.preload = "auto";
            video.src = dataSrc;
          }
          video.muted = true;
          const playback = video.play();

          // Автозапуск заблокирован настройками браузера — показываем
          // нативные элементы управления, чтобы видео можно было включить.
          const showControls = () => {
            video.controls = true;
            this.blockedVideo = video;
          };

          if (playback && typeof playback.then === "function") {
            playback.then(() => {
              video.controls = false;
            }).catch(showControls);
          }
        });
      });
    }

    shift(direction) {
      if (this.busy) return;

      this.centerIndex =
        (this.centerIndex + direction + this.cards.length) % this.cards.length;
      this.busy = true;
      this.render();

      if (this.status) {
        const count = this.cards.length;
        const visibleCards = [
          this.cards[(this.centerIndex - 1 + count) % count].dataset.rotatorCard,
          this.cards[this.centerIndex].dataset.rotatorCard,
          this.cards[(this.centerIndex + 1) % count].dataset.rotatorCard,
        ].map((cardId) => {
          const card = this.cards.find((item) => item.dataset.rotatorCard === cardId);
          const label = card.querySelector("[data-rotator-eyebrow]")?.textContent.trim();
          return label ? `${cardId} — ${label}` : cardId;
        });
        this.status.textContent = `Показаны карточки ${visibleCards[0]}, ${visibleCards[1]} и ${visibleCards[2]}.`;
      }

      const duration = Number.parseFloat(
        window.getComputedStyle(this.root).getPropertyValue("--rotator-duration"),
      ) || 0;

      window.setTimeout(() => {
        this.busy = false;
        this.render();
      }, duration);
    }
  }

  document.querySelectorAll("[data-section-rotator]").forEach((root) => {
    new SectionRotator(root);
  });
})();
