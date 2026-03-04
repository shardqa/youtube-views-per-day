(function () {
  "use strict";

  var ns = window.YTVPD;
  var hasBrowserStorage =
    typeof browser !== "undefined" &&
    browser.storage &&
    browser.storage.sync;

  ns.DEFAULT_SETTINGS = {
    mediumMin: 10000,
    highMin: 50000,
  };

  ns.settings = {
    mediumMin: ns.DEFAULT_SETTINGS.mediumMin,
    highMin: ns.DEFAULT_SETTINGS.highMin,
  };

  ns.normalizeThresholds = function (input) {
    var medium = parseInt(input && input.mediumMin, 10);
    var high = parseInt(input && input.highMin, 10);

    if (isNaN(medium) || medium < 1) medium = ns.DEFAULT_SETTINGS.mediumMin;
    if (isNaN(high) || high <= medium) high = Math.max(medium + 1, ns.DEFAULT_SETTINGS.highMin);

    return { mediumMin: medium, highMin: high };
  };

  ns.applyThresholds = function (thresholds) {
    var normalized = ns.normalizeThresholds(thresholds);
    ns.settings.mediumMin = normalized.mediumMin;
    ns.settings.highMin = normalized.highMin;
  };

  ns.refreshAllBadges = function () {
    if (ns.removeBadge) ns.removeBadge();
    if (ns.removeAllCardBadges) ns.removeAllCardBadges();
    if (location.pathname.startsWith("/watch") && ns.processWatchPage) ns.processWatchPage();
    if (ns.processAllCards) ns.processAllCards();
  };

  ns.loadSettings = function () {
    if (!hasBrowserStorage) return Promise.resolve();

    return browser.storage.sync
      .get("thresholds")
      .then(function (result) {
        ns.applyThresholds(result.thresholds || {});
      })
      .catch(function (e) {
        console.warn("[YT Views/Day] Falha ao carregar config:", e);
      });
  };

  if (hasBrowserStorage && browser.storage.onChanged) {
    browser.storage.onChanged.addListener(function (changes, areaName) {
      if (areaName !== "sync" || !changes.thresholds) return;
      ns.applyThresholds(changes.thresholds.newValue || {});
      ns.refreshAllBadges();
    });
  }
})();
