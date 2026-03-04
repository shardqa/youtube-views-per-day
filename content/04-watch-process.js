(function () {
  "use strict";
  var ns = window.YTVPD;
  ns.processWatchPage = function () {
    if (!location.pathname.startsWith("/watch")) return false;
    var views = ns.extractWatchViews();
    var publishDate = ns.extractWatchDate();
    var relativeDays = ns.extractWatchRelativeDays();

    console.log("[YT Views/Day] Watch:", {
      views: views,
      date: publishDate ? publishDate.toISOString() : null,
      relativeDays: relativeDays,
    });
    if (views === null) return false;

    var days = null;
    if (publishDate)
      days = Math.max(1, ns.daysBetween(publishDate, new Date()));
    if (relativeDays !== null && (days === null || relativeDays > days * 2)) {
      days = relativeDays;
    }
    if (days === null) return false;
    var viewsPerDay = views / days;

    console.log(
      "[YT Views/Day] " +
        ns.formatNumber(views) +
        " views / " +
        days +
        "d = ~" +
        ns.formatNumber(viewsPerDay) +
        " views/day",
    );
    ns.removeBadge();
    var badge = document.createElement("span");
    badge.id = ns.BADGE_ID;
    badge.className = ns.getColorClass(viewsPerDay);
    badge.textContent =
      "~" + ns.formatCompact(viewsPerDay) + " views/dia (" + days + "d)";
    for (var i = 0; i < ns.WATCH_INSERT_SELECTORS.length; i++) {
      var container = document.querySelector(ns.WATCH_INSERT_SELECTORS[i]);
      if (container) {
        container.appendChild(badge);
        console.log(
          "[YT Views/Day] Badge inserido em:",
          ns.WATCH_INSERT_SELECTORS[i],
        );
        return true;
      }
    }
    return false;
  };
  ns.processWatchPageWithRetry = function () {
    if (!location.pathname.startsWith("/watch")) return;
    var attempts = 0;
    var maxAttempts = 15;

    function attempt() {
      attempts++;
      ns.removeBadge();
      var success = ns.processWatchPage();
      if (!success && attempts < maxAttempts) setTimeout(attempt, 1000);
    }
    setTimeout(attempt, 800);
  };
})();
