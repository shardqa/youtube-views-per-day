(function () {
  "use strict";
  var ns = window.YTVPD;
  ns.extractDateFromLd = function (node) {
    if (!node) return null;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) {
        var dArr = ns.extractDateFromLd(node[i]);
        if (dArr) return dArr;
      }
      return null;
    }
    if (typeof node !== "object") return null;
    var t = node["@type"];
    var isVideo = false;
    if (typeof t === "string") isVideo = /videoobject/i.test(t);
    else if (Array.isArray(t)) {
      for (var j = 0; j < t.length; j++) {
        if (/videoobject/i.test(String(t[j]))) {
          isVideo = true;
          break;
        }
      }
    }
    if (isVideo) {
      var dateStr = node.uploadDate || node.datePublished;
      if (dateStr) {
        var d = new Date(dateStr);
        if (!isNaN(d.getTime())) return d;
      }
    }
    if (node["@graph"]) {
      var dGraph = ns.extractDateFromLd(node["@graph"]);
      if (dGraph) return dGraph;
    }
    return null;
  };
  ns.extractWatchDate = function () {
    var ldScripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    for (var i = 0; i < ldScripts.length; i++) {
      try {
        var data = JSON.parse(ldScripts[i].textContent);
        var d = ns.extractDateFromLd(data);
        if (d) return d;
      } catch (e) {}
    }
    var metaSpecific = document.querySelector(
      'meta[itemprop="uploadDate"], meta[itemprop="datePublished"], meta[property="og:video:release_date"]',
    );
    if (metaSpecific) {
      var c = metaSpecific.getAttribute("content");
      if (c) {
        var d2 = new Date(c);
        if (!isNaN(d2.getTime())) return d2;
      }
    }
    return null;
  };
})();
