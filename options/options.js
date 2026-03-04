(function () {
  "use strict";
  var DEFAULTS = {
    mediumMin: 10000,
    highMin: 50000,
  };
  var mediumInput = document.getElementById("mediumMin");
  var highInput = document.getElementById("highMin");
  var saveBtn = document.getElementById("saveBtn");
  var statusEl = document.getElementById("status");
  var errorEl = document.getElementById("error");
  function setStatus(msg) {
    statusEl.textContent = msg || "";
    if (msg)
      setTimeout(function () {
        statusEl.textContent = "";
      }, 1800);
  }
  function setError(msg) {
    errorEl.textContent = msg || "";
  }
  function normalize(input) {
    var medium = parseInt(input.mediumMin, 10);
    var high = parseInt(input.highMin, 10);
    if (isNaN(medium) || medium < 1) medium = DEFAULTS.mediumMin;
    if (isNaN(high) || high <= medium)
      high = Math.max(medium + 1, DEFAULTS.highMin);
    return { mediumMin: medium, highMin: high };
  }
  function load() {
    browser.storage.sync
      .get("thresholds")
      .then(function (result) {
        var cfg = normalize(result.thresholds || DEFAULTS);
        mediumInput.value = cfg.mediumMin;
        highInput.value = cfg.highMin;
      })
      .catch(function () {
        mediumInput.value = DEFAULTS.mediumMin;
        highInput.value = DEFAULTS.highMin;
      });
  }
  function save() {
    setError("");
    var medium = parseInt(mediumInput.value, 10);
    var high = parseInt(highInput.value, 10);
    if (isNaN(medium) || medium < 1) {
      setError("Médio deve ser um número >= 1.");
      return;
    }
    if (isNaN(high) || high <= medium) {
      setError("Alto deve ser maior que Médio.");
      return;
    }
    browser.storage.sync
      .set({
        thresholds: { mediumMin: medium, highMin: high },
      })
      .then(function () {
        setStatus("Configuração salva.");
      })
      .catch(function (e) {
        setError("Erro ao salvar: " + (e && e.message ? e.message : e));
      });
  }
  saveBtn.addEventListener("click", save);
  load();
})();
