(function () {
  "use strict";
  var ns = window.YTVPD;

  ns.daysBetween = function (dateA, dateB) {
    var msPerDay = 1000 * 60 * 60 * 24;
    return Math.floor(Math.abs(dateB - dateA) / msPerDay);
  };

  ns.formatNumber = function (n) {
    return Math.round(n).toLocaleString("pt-BR");
  };

  ns.formatCompact = function (n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",") + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(".", ",") + "K";
    return Math.round(n).toString();
  };

  ns.getColorClass = function (viewsPerDay) {
    var cfg = ns.settings || ns.DEFAULT_SETTINGS || { mediumMin: 10000, highMin: 50000 };
    if (viewsPerDay >= cfg.highMin) return "vpd-high";
    if (viewsPerDay >= cfg.mediumMin) return "vpd-medium";
    return "vpd-low";
  };
})();
