(function () {
  "use strict";
  var ns = window.YTVPD;

  ns.scheduleProcessing = function () {
    if (ns.debounceTimer) clearTimeout(ns.debounceTimer);
    ns.debounceTimer = setTimeout(function () {
      ns.processAllCards();
      if (
        location.pathname.startsWith("/watch") &&
        !document.getElementById(ns.BADGE_ID)
      ) {
        ns.processWatchPage();
      }
    }, 800);
  };
  ns.setupObservers = function () {
    if (!document.body) {
      setTimeout(ns.setupObservers, 1000);
      return;
    }
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes.length > 0) {
          ns.scheduleProcessing();
          return;
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    console.log("[YT Views/Day] Observer ativo.");
  };
})();
