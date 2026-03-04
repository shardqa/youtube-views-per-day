(function () {
  "use strict";

  var ns = window.YTVPD;

  ns.removeAllCardBadges = function () {
    var badges = document.querySelectorAll("." + ns.CARD_BADGE_CLASS);
    for (var i = 0; i < badges.length; i++) badges[i].remove();

    var processed = document.querySelectorAll("[" + ns.PROCESSED_ATTR + "]");
    for (var j = 0; j < processed.length; j++)
      processed[j].removeAttribute(ns.PROCESSED_ATTR);
  };

  document.addEventListener("yt-navigate-start", function () {
    ns.removeBadge();
  });

  document.addEventListener("yt-navigate-finish", function () {
    console.log("[YT Views/Day] Navegação SPA:", location.pathname);
    ns.removeBadge();
    ns.removeAllCardBadges();

    if (location.pathname.startsWith("/watch")) ns.processWatchPageWithRetry();
    setTimeout(ns.processAllCards, 1000);
  });
  try {
    if (ns.loadSettings) {
      ns.loadSettings().then(function () {
        ns.refreshAllBadges();
      });
    }

    if (location.pathname.startsWith("/watch")) ns.processWatchPageWithRetry();
    setTimeout(ns.processAllCards, 1500);
    ns.setupObservers();
    console.log("[YT Views/Day] Inicialização completa.");
  } catch (e) {
    console.error("[YT Views/Day] Erro na inicialização:", e);
  }
})();
