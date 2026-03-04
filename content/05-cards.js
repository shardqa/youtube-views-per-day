(function () {
  "use strict";

  var ns = window.YTVPD;

  ns.processCards = function (card) {
    if (card.hasAttribute(ns.PROCESSED_ATTR)) return;
    card.setAttribute(ns.PROCESSED_ATTR, "1");
    if (card.querySelector("ytd-ad-slot-renderer")) return;

    var metaContainer =
      card.querySelector("yt-content-metadata-view-model") ||
      card.querySelector("ytd-video-meta-block") ||
      card.querySelector("#metadata-line") ||
      card.querySelector("yt-lockup-metadata-view-model");
    if (!metaContainer) return;
    if (metaContainer.querySelector("." + ns.CARD_BADGE_CLASS)) return;

    var spans = metaContainer.querySelectorAll("span");
    if (spans.length < 2) return;

    var viewsText = null;
    var timeText = null;

    for (var i = 0; i < spans.length; i++) {
      var text = spans[i].textContent.trim();
      if (!text) continue;
      if (
        !viewsText &&
        (/view/i.test(text) || /visualiza/i.test(text) || /exibi/i.test(text))
      )
        viewsText = text;
      else if (
        !timeText &&
        (/ago/i.test(text) ||
          /atr/i.test(text) ||
          /\bh[aá]\s/i.test(text) ||
          /\d+\s*(year|ano|month|me|week|semana|day|dia|hour|hora)/i.test(text))
      )
        timeText = text;
    }
    if (!viewsText && !timeText && spans.length >= 2) {
      viewsText = spans[0].textContent.trim();
      timeText = spans[1].textContent.trim();
    }

    var views = ns.parseAbbreviatedViews(viewsText);
    var days = ns.parseRelativeTime(timeText);
    if (views === null || days === null) return;

    var viewsPerDay = views / days;
    var badge = document.createElement("span");
    badge.className = ns.CARD_BADGE_CLASS + " " + ns.getColorClass(viewsPerDay);
    badge.textContent = "~" + ns.formatCompact(viewsPerDay) + "/dia";
    badge.title =
      ns.formatNumber(views) +
      " views / " +
      days +
      " dias = ~" +
      ns.formatNumber(viewsPerDay) +
      " views/dia";
    metaContainer.appendChild(badge);
  };
  ns.processAllCards = function () {
    var cards = document.querySelectorAll(ns.CARD_SELECTORS.join(","));
    var processed = 0;

    for (var i = 0; i < cards.length; i++) {
      if (!cards[i].hasAttribute(ns.PROCESSED_ATTR)) {
        try {
          ns.processCards(cards[i]);
          processed++;
        } catch (e) {
          console.warn("[YT Views/Day] Erro ao processar card:", e);
        }
      }
    }
    if (processed > 0)
      console.log("[YT Views/Day] " + processed + " cards processados.");
  };
})();
