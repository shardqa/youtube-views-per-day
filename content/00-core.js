(function () {
  "use strict";

  var ns = (window.YTVPD = window.YTVPD || {});

  ns.BADGE_ID = "yt-vpd-badge";
  ns.CARD_BADGE_CLASS = "yt-vpd-card-badge";
  ns.PROCESSED_ATTR = "data-vpd-processed";
  ns.debounceTimer = null;

  ns.WATCH_INSERT_SELECTORS = [
    "#above-the-fold #info",
    "ytd-watch-metadata #info",
    "#info-container #info",
    "ytd-video-primary-info-renderer #info",
    "#above-the-fold",
    "ytd-watch-metadata",
    "#info",
  ];

  ns.CARD_SELECTORS = [
    "ytd-rich-item-renderer",
    "ytd-compact-video-renderer",
    "ytd-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-playlist-video-renderer",
    "yt-lockup-view-model",
  ];
  console.log("[YT Views/Day] Content script carregado:", location.href);
})();
