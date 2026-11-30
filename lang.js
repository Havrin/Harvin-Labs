/* ==========================================================================
   Harvin Labs — URL-Based DE / EN Routing Helper
   - Every page has a dedicated language URL:
       DE: /index.html, /impressum.html, /datenschutz.html (#fehlerberichte)
       EN: /en/index.html, /en/imprint.html, /en/privacy.html (#error-reports)
   - Explicit clicks on DE/EN links persist the choice in localStorage and
     preserve/map section anchors across languages.
   - Root German homepage (/index.html) redirects first-time non-German
     visitors (or saved EN preference) to /en/index.html without trapping Back.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "harvin_labs_lang";

  var HASH_MAP = {
    "#fehlerberichte": { de: "#fehlerberichte", en: "#error-reports" },
    "#error-reports": { de: "#fehlerberichte", en: "#error-reports" },
    "#the-midnight-pharmacy": { de: "#the-midnight-pharmacy", en: "#the-midnight-pharmacy" },
    "#studio": { de: "#studio", en: "#studio" }
  };

  function readSavedLang() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "de" || saved === "en") {
        return saved;
      }
    } catch (_) {}
    return null;
  }

  function saveLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
  }

  function detectPreferredLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var queryLang = params.get("lang");
      if (queryLang === "de" || queryLang === "en") {
        return queryLang;
      }
    } catch (_) {}

    var saved = readSavedLang();
    if (saved) {
      return saved;
    }

    var browserLangs = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en"];

    for (var i = 0; i < browserLangs.length; i++) {
      var code = String(browserLangs[i] || "").toLowerCase();
      if (code === "de" || code.indexOf("de-") === 0) {
        return "de";
      }
      if (code === "en" || code.indexOf("en-") === 0) {
        return "en";
      }
    }

    return "en";
  }

  function syncRouteSwitchLinks() {
    var currentHash = window.location.hash || "";
    var hashEntry = HASH_MAP[currentHash.toLowerCase()];
    var links = document.querySelectorAll("a[data-lang-switch]");

    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var targetLang = link.getAttribute("data-lang-switch");
      var baseHref = link.getAttribute("data-base-href");
      if (!baseHref) {
        baseHref = (link.getAttribute("href") || "").split("#")[0];
        link.setAttribute("data-base-href", baseHref);
      }

      var mappedHash = hashEntry && hashEntry[targetLang] ? hashEntry[targetLang] : "";
      link.setAttribute("href", baseHref + mappedHash);
    }
  }

  var page = document.documentElement.getAttribute("data-page") || "";
  var pageLang = document.documentElement.getAttribute("data-page-lang") || "";

  // Auto-redirect root German homepage to /en/index.html for EN visitors
  // (skipped when opening via file:// or returning directly from an /en/ page).
  if (page === "home" && pageLang === "de" && window.location.protocol !== "file:") {
    var cameFromEn = false;
    try {
      cameFromEn = /\/en(\/|$)/i.test(document.referrer || "");
    } catch (_) {}

    if (!cameFromEn && detectPreferredLang() === "en") {
      window.location.replace("en/index.html" + (window.location.hash || ""));
      return;
    }
  }

  if (pageLang === "de" || pageLang === "en") {
    document.documentElement.setAttribute("data-ui-lang", pageLang);
  }

  syncRouteSwitchLinks();
  window.addEventListener("hashchange", syncRouteSwitchLinks);

  var routeLinks = document.querySelectorAll("a[data-lang-switch]");
  for (var r = 0; r < routeLinks.length; r++) {
    routeLinks[r].addEventListener("click", function () {
      var nextLang = this.getAttribute("data-lang-switch");
      if (nextLang === "de" || nextLang === "en") {
        saveLang(nextLang);
      }
    });
  }
})();
