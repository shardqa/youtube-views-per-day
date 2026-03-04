(function () {
  "use strict";

  console.log("[YT Views/Day] Content script carregado:", location.href);

  var BADGE_ID = "yt-vpd-badge";
  var CARD_BADGE_CLASS = "yt-vpd-card-badge";
  var PROCESSED_ATTR = "data-vpd-processed";

  // =====================================================
  // 1. UTILS
  // =====================================================

  function daysBetween(dateA, dateB) {
    var msPerDay = 1000 * 60 * 60 * 24;
    return Math.floor(Math.abs(dateB - dateA) / msPerDay);
  }

  function formatNumber(n) {
    return Math.round(n).toLocaleString("pt-BR");
  }

  function formatCompact(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",") + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(".", ",") + "K";
    return Math.round(n).toString();
  }

  function getColorClass(viewsPerDay) {
    if (viewsPerDay >= 10000) return "vpd-high";
    if (viewsPerDay >= 1000) return "vpd-medium";
    return "vpd-low";
  }

  // =====================================================
  // 2. PARSERS
  // =====================================================

  function parseAbbreviatedViews(text) {
    if (!text) return null;
    text = text.toLowerCase().trim();

    // Formato abreviado: "1.2M", "500K", "1,2 mi", "500 mil"
    var abbrMatch = text.match(/([\d.,]+)\s*(b|bi|m|mi|k|mil)/i);
    if (abbrMatch) {
      var num = parseFloat(abbrMatch[1].replace(",", "."));
      var suffix = abbrMatch[2].toLowerCase();
      var multipliers = {
        b: 1e9, bi: 1e9,
        m: 1e6, mi: 1e6,
        k: 1e3, mil: 1e3
      };
      if (multipliers[suffix]) num *= multipliers[suffix];
      return isNaN(num) ? null : Math.round(num);
    }

    // Número completo: "53,208 views", "1.234.567"
    var fullMatch = text.match(/([\d.,]+)/);
    if (fullMatch) {
      var raw = fullMatch[1];
      var dots = (raw.match(/\./g) || []).length;
      var commas = (raw.match(/,/g) || []).length;
      var cleaned;

      if (dots > 1) {
        cleaned = raw.replace(/\./g, "");
      } else if (commas > 1) {
        cleaned = raw.replace(/,/g, "");
      } else if (commas === 1 && dots === 0) {
        var afterComma = raw.split(",")[1];
        cleaned = (afterComma && afterComma.length === 3)
          ? raw.replace(/,/g, "")
          : raw.replace(",", ".");
      } else if (dots === 1 && commas === 0) {
        var afterDot = raw.split(".")[1];
        cleaned = (afterDot && afterDot.length === 3)
          ? raw.replace(/\./g, "")
          : raw;
      } else {
        cleaned = raw.replace(/,/g, "");
      }

      var result = parseInt(cleaned, 10);
      if (!isNaN(result) && result > 0) return result;
    }

    return null;
  }

  function parseRelativeTime(text) {
    if (!text) return null;
    text = text.toLowerCase().trim();

    var match = text.match(
      /(\d+)\s*(year|ano|month|me|week|semana|day|dia|hour|hora|minute|minuto|second|segundo)/i
    );
    if (!match) return null;

    var num = parseInt(match[1], 10);
    var unit = match[2].toLowerCase();

    var daysMap = {
      year: 365, ano: 365,
      month: 30, me: 30,
      week: 7, semana: 7,
      day: 1, dia: 1,
      hour: 1, hora: 1,
      minute: 1, minuto: 1,
      second: 1, segundo: 1
    };

    var multiplier = daysMap[unit];
    return multiplier !== undefined ? Math.max(1, Math.round(num * multiplier)) : null;
  }

  // =====================================================
  // 3. WATCH PAGE — extrair dados do DOM + JSON-LD
  // =====================================================

  function removeBadge() {
    var existing = document.getElementById(BADGE_ID);
    if (existing) existing.remove();
  }

  /**
   * Extrai viewCount do DOM da watch page.
   */
  function extractWatchViews() {
    // 1. span.view-count dentro de ytd-video-view-count-renderer (número completo)
    var viewCountEl = document.querySelector("ytd-video-view-count-renderer span.view-count");
    if (viewCountEl) {
      var n = parseInt(viewCountEl.textContent.trim().replace(/\D/g, ""), 10);
      if (!isNaN(n) && n > 0) return n;
    }

    // 2. yt-formatted-string#info com "views"
    var infoEl = document.querySelector("yt-formatted-string#info span");
    if (infoEl) {
      var t = infoEl.textContent.trim();
      if (/view|visuali/i.test(t)) {
        var n2 = parseInt(t.replace(/\D/g, ""), 10);
        if (!isNaN(n2) && n2 > 0) return n2;
      }
    }

    // 3. Qualquer span com "views" dentro de #above-the-fold
    var spans = document.querySelectorAll("#above-the-fold span, ytd-watch-metadata span");
    for (var i = 0; i < spans.length; i++) {
      var txt = spans[i].textContent.trim();
      if (/\d/.test(txt) && /view|visuali/i.test(txt) && txt.length < 50) {
        var n3 = parseAbbreviatedViews(txt);
        if (n3 !== null) return n3;
      }
    }

    return null;
  }

  /**
   * Extrai publishDate do JSON-LD ou meta tags.
   */
  function extractWatchDate() {
    // 1. JSON-LD (mais confiável)
    var ldScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < ldScripts.length; i++) {
      try {
        var data = JSON.parse(ldScripts[i].textContent);
        var dateStr = data.uploadDate || data.datePublished;
        if (dateStr) {
          var d = new Date(dateStr);
          if (!isNaN(d.getTime())) return d;
        }
      } catch (e) { /* ignore */ }
    }

    // 2. Meta tags
    var metas = document.querySelectorAll("meta");
    for (var j = 0; j < metas.length; j++) {
      var ip = metas[j].getAttribute("itemprop");
      if (ip === "datePublished" || ip === "uploadDate") {
        var content = metas[j].getAttribute("content");
        if (content) {
          var d2 = new Date(content);
          if (!isNaN(d2.getTime())) return d2;
        }
      }
    }

    return null;
  }

  /**
   * Processa e injeta o badge na watch page.
   */
  function processWatchPage() {
    if (!location.pathname.startsWith("/watch")) return;

    var views = extractWatchViews();
    var publishDate = extractWatchDate();

    console.log("[YT Views/Day] Watch:", {
      views: views,
      date: publishDate ? publishDate.toISOString() : null
    });

    if (views === null || publishDate === null) return false;

    var now = new Date();
    var days = Math.max(1, daysBetween(publishDate, now));
    var viewsPerDay = views / days;

    console.log("[YT Views/Day] " + formatNumber(views) + " views / " + days + "d = ~" + formatNumber(viewsPerDay) + " views/dia");

    removeBadge();

    var badge = document.createElement("span");
    badge.id = BADGE_ID;
    badge.textContent = "~" + formatNumber(viewsPerDay) + " views/dia (" + days + "d)";
    badge.className = getColorClass(viewsPerDay);

    // Inserir perto das views
    var selectors = [
      "#above-the-fold #info",
      "ytd-watch-metadata #info",
      "#info-container #info",
      "ytd-video-primary-info-renderer #info",
      "#above-the-fold",
      "ytd-watch-metadata",
      "#info"
    ];

    for (var i = 0; i < selectors.length; i++) {
      var container = document.querySelector(selectors[i]);
      if (container) {
        container.appendChild(badge);
        console.log("[YT Views/Day] Badge watch inserido em:", selectors[i]);
        return true;
      }
    }

    return false;
  }

  /**
   * Tenta processar a watch page com retries.
   */
  function processWatchPageWithRetry() {
    if (!location.pathname.startsWith("/watch")) return;

    var attempts = 0;
    var maxAttempts = 15;

    function attempt() {
      attempts++;
      removeBadge(); // limpar antes de tentar
      var success = processWatchPage();
      if (!success && attempts < maxAttempts) {
        setTimeout(attempt, 1000);
      }
    }

    setTimeout(attempt, 800);
  }

  // =====================================================
  // 4. CARDS DE VIDEO (home, sidebar, relacionados)
  // =====================================================

  function processCard(card) {
    if (card.hasAttribute(PROCESSED_ATTR)) return;
    card.setAttribute(PROCESSED_ATTR, "1");

    // Pular ads
    if (card.querySelector("ytd-ad-slot-renderer")) return;

    // Container de metadata: novo (yt-content-metadata-view-model) ou antigo (#metadata-line)
    var metaContainer = card.querySelector("yt-content-metadata-view-model")
                     || card.querySelector("#metadata-line")
                     || card.querySelector("yt-lockup-metadata-view-model");
    if (!metaContainer) return;

    var spans = metaContainer.querySelectorAll("span");
    if (spans.length < 2) return;

    var viewsText = null;
    var timeText = null;

    for (var i = 0; i < spans.length; i++) {
      var text = spans[i].textContent.trim();
      if (!text) continue;

      // Views: "53K views", "1.2M views", "visualizações"
      if (!viewsText && (
        /view/i.test(text) ||
        /visualiza/i.test(text) ||
        /exibi/i.test(text)
      )) {
        viewsText = text;
      }
      // Tempo: "3 weeks ago", "há 2 anos"
      else if (!timeText && (
        /ago/i.test(text) ||
        /atr/i.test(text) ||
        /\bh[aá]\s/i.test(text) ||
        /\d+\s*(year|ano|month|me|week|semana|day|dia|hour|hora)/i.test(text)
      )) {
        timeText = text;
      }
    }

    // Fallback: assumir ordem [views, time]
    if (!viewsText && !timeText && spans.length >= 2) {
      viewsText = spans[0].textContent.trim();
      timeText = spans[1].textContent.trim();
    }

    if (!viewsText || !timeText) return;

    var views = parseAbbreviatedViews(viewsText);
    var days = parseRelativeTime(timeText);

    if (views === null || days === null) return;

    var viewsPerDay = views / days;

    var badge = document.createElement("span");
    badge.className = CARD_BADGE_CLASS + " " + getColorClass(viewsPerDay);
    badge.textContent = "~" + formatCompact(viewsPerDay) + "/dia";
    badge.title = formatNumber(views) + " views / " + days + " dias = ~" + formatNumber(viewsPerDay) + " views/dia";

    metaContainer.appendChild(badge);
  }

  function processAllCards() {
    var cards = document.querySelectorAll(
      "ytd-rich-item-renderer, " +
      "ytd-compact-video-renderer, " +
      "ytd-video-renderer, " +
      "ytd-grid-video-renderer, " +
      "ytd-playlist-video-renderer, " +
      "yt-lockup-view-model"
    );

    var processed = 0;
    for (var i = 0; i < cards.length; i++) {
      if (!cards[i].hasAttribute(PROCESSED_ATTR)) {
        try {
          processCard(cards[i]);
          processed++;
        } catch (e) {
          console.warn("[YT Views/Day] Erro processando card:", e);
        }
      }
    }

    if (processed > 0) {
      console.log("[YT Views/Day] " + processed + " cards processados.");
    }
  }

  // =====================================================
  // 5. MUTATION OBSERVER (infinite scroll + lazy load)
  // =====================================================

  var debounceTimer = null;

  function scheduleProcessing() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      processAllCards();
      // Também tentar watch badge se ainda não existe
      if (location.pathname.startsWith("/watch") && !document.getElementById(BADGE_ID)) {
        processWatchPage();
      }
    }, 800);
  }

  function setupObserver() {
    if (!document.body) {
      setTimeout(setupObserver, 1000);
      return;
    }

    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes.length > 0) {
          scheduleProcessing();
          return;
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    console.log("[YT Views/Day] Observer ativo.");
  }

  // =====================================================
  // 6. LIMPEZA E NAVEGACAO SPA
  // =====================================================

  function removeAllCardBadges() {
    var badges = document.querySelectorAll("." + CARD_BADGE_CLASS);
    for (var i = 0; i < badges.length; i++) badges[i].remove();
    var processed = document.querySelectorAll("[" + PROCESSED_ATTR + "]");
    for (var j = 0; j < processed.length; j++) processed[j].removeAttribute(PROCESSED_ATTR);
  }

  document.addEventListener("yt-navigate-start", function () {
    removeBadge();
  });

  document.addEventListener("yt-navigate-finish", function () {
    console.log("[YT Views/Day] Navegação SPA:", location.pathname);
    removeBadge();
    removeAllCardBadges();

    if (location.pathname.startsWith("/watch")) {
      processWatchPageWithRetry();
    }

    setTimeout(processAllCards, 1000);
  });

  // =====================================================
  // 7. INICIALIZACAO
  // =====================================================

  try {
    if (location.pathname.startsWith("/watch")) {
      processWatchPageWithRetry();
    }

    setTimeout(processAllCards, 1500);
    setupObserver();

    console.log("[YT Views/Day] Inicialização completa.");
  } catch (e) {
    console.error("[YT Views/Day] Erro na inicialização:", e);
  }
})();
