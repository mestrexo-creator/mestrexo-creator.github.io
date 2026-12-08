/* Golden Key: corte em loop da capa + janela do trailer (08/12/2026) */
(function () {
  "use strict";
  var fundo = document.querySelector(".gk-capa-fundo");
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var economia = navigator.connection && navigator.connection.saveData;
  if (fundo && (calmo || economia)) { fundo.removeAttribute("autoplay"); fundo.pause(); fundo.preload = "none"; }

  var caixa = document.querySelector(".gk-trailer");
  var botao = document.querySelector("[data-trailer]");
  if (!caixa || !botao) return;
  var video = caixa.querySelector("video");
  var fechar = caixa.querySelector(".gk-fechar");

  function abrir() {
    if (!video.getAttribute("src")) { video.poster = botao.getAttribute("data-capa"); video.src = botao.getAttribute("data-trailer"); }
    if (caixa.showModal) caixa.showModal(); else caixa.setAttribute("open", "");
    if (fundo) fundo.pause();
    var p = video.play(); if (p && p.catch) p.catch(function () {});
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: "trailer-golden-key" + (document.documentElement.lang === "en" ? "-en" : ""), title: "Trailer do Golden Key", event: true });
    }
  }
  function aoFechar() { video.pause(); if (fundo && !calmo && !economia) fundo.play().catch(function () {}); botao.focus(); }
  botao.addEventListener("click", abrir);
  fechar.addEventListener("click", function () { if (caixa.close) caixa.close(); else { caixa.removeAttribute("open"); aoFechar(); } });
  caixa.addEventListener("close", aoFechar);
  caixa.addEventListener("click", function (e) { if (e.target === caixa && caixa.close) caixa.close(); });
})();
