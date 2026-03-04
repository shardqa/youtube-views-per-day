(function () {
  "use strict";
  var ns = window.YTVPD;
  ns.parseAbbreviatedViews = function (text) {
    if (!text) return null;
    text = text.toLowerCase().trim();
    var abbrMatch = text.match(/([\d.,]+)\s*(b|bi|m|mi|k|mil)/i);
    if (abbrMatch) {
      var num = parseFloat(abbrMatch[1].replace(",", "."));
      var suffix = abbrMatch[2].toLowerCase();
      var multipliers = { b: 1e9, bi: 1e9, m: 1e6, mi: 1e6, k: 1e3, mil: 1e3 };
      if (multipliers[suffix]) num *= multipliers[suffix];
      return isNaN(num) ? null : Math.round(num);
    }

    var fullMatch = text.match(/([\d.,]+)/);
    if (!fullMatch) return null;
    var raw = fullMatch[1];
    var dots = (raw.match(/\./g) || []).length;
    var commas = (raw.match(/,/g) || []).length;
    var cleaned = raw.replace(/,/g, "");

    if (dots > 1) cleaned = raw.replace(/\./g, "");
    else if (commas > 1) cleaned = raw.replace(/,/g, "");
    else if (commas === 1 && dots === 0) {
      var afterComma = raw.split(",")[1];
      cleaned =
        afterComma && afterComma.length === 3
          ? raw.replace(/,/g, "")
          : raw.replace(",", ".");
    } else if (dots === 1 && commas === 0) {
      var afterDot = raw.split(".")[1];
      cleaned =
        afterDot && afterDot.length === 3 ? raw.replace(/\./g, "") : raw;
    }
    var result = parseInt(cleaned, 10);
    return !isNaN(result) && result > 0 ? result : null;
  };
  ns.parseRelativeTime = function (text) {
    if (!text) return null;
    text = text.toLowerCase().trim();
    var match = text.match(
      /(\d+)\s*(year|ano|month|me|week|semana|day|dia|hour|hora|minute|minuto|second|segundo)/i,
    );
    if (!match) return null;
    var num = parseInt(match[1], 10);
    var unit = match[2].toLowerCase();
    var daysMap = {
      year: 365,
      ano: 365,
      month: 30,
      me: 30,
      week: 7,
      semana: 7,
      day: 1,
      dia: 1,
      hour: 1,
      minute: 1,
      minuto: 1,
      second: 1,
      segundo: 1,
    };
    var multiplier = daysMap[unit];
    return multiplier !== undefined
      ? Math.max(1, Math.round(num * multiplier))
      : null;
  };
})();
