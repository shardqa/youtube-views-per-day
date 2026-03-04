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
    if (viewsPerDay >= 50000) return "vpd-high";
    if (viewsPerDay >= 10000) return "vpd-medium";
    return "vpd-low";
  };
})();
