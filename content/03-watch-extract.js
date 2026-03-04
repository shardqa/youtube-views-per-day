(function () {
  "use strict";
  var ns = window.YTVPD;

  ns.removeBadge = function () {
    var existing = document.getElementById(ns.BADGE_ID);
    if (existing) existing.remove();
  };
  ns.extractWatchViews = function () {
    var viewCountEl = document.querySelector(
      "ytd-video-view-count-renderer span.view-count",
    );
    if (viewCountEl) {
      var n = parseInt(viewCountEl.textContent.replace(/\D/g, ""), 10);
      if (!isNaN(n) && n > 0) return n;
    }
    var infoEl = document.querySelector("yt-formatted-string#info span");
    if (infoEl) {
      var t = infoEl.textContent.trim();
      if (/view|visuali/i.test(t)) {
        var n2 = parseInt(t.replace(/\D/g, ""), 10);
        if (!isNaN(n2) && n2 > 0) return n2;
      }
    }
    var spans = document.querySelectorAll(
      "#above-the-fold span, ytd-watch-metadata span",
    );
    for (var i = 0; i < spans.length; i++) {
      var txt = spans[i].textContent.trim();
      if (/\d/.test(txt) && /view|visuali/i.test(txt) && txt.length < 50) {
        var n3 = ns.parseAbbreviatedViews(txt);
        if (n3 !== null) return n3;
      }
    }
    return null;
  };
  ns.extractWatchRelativeDays = function () {
    var spans = document.querySelectorAll(
      "#above-the-fold span, ytd-watch-metadata span",
    );
    for (var i = 0; i < spans.length; i++) {
      var txt = spans[i].textContent.trim();
      if (!txt) continue;
      if (
        /ago|atr|\bh[aá]\s|\d+\s*(year|ano|month|me|week|semana|day|dia|hour|hora)/i.test(
          txt,
        )
      ) {
        var days = ns.parseRelativeTime(txt);
        if (days !== null) return days;
      }
    }
    return null;
  };
})();
