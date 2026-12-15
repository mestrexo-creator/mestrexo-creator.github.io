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

  /* Trailer novo (15/12/2026) toca do próprio site. Para voltar ao YouTube: pôr data-youtube="ID" no botão. */
  var yt = botao.getAttribute("data-youtube");
  var moldura = caixa.querySelector(".gk-yt");
  var reserva = caixa.querySelector(".gk-reserva");
  var usarMp4 = !yt || !moldura;
  function tocarMp4() {
    if (!video.getAttribute("src")) { video.poster = botao.getAttribute("data-capa"); video.src = botao.getAttribute("data-trailer"); }
    video.hidden = false;
    var p = video.play(); if (p && p.catch) p.catch(function () {});
  }
  function tocar() {
    if (usarMp4) { if (moldura) moldura.hidden = true; tocarMp4(); return; }
    video.hidden = true; moldura.hidden = false;
    moldura.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0&playsinline=1" title="' + (botao.getAttribute("aria-label") || "Trailer") + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  }
  if (reserva) reserva.addEventListener("click", function (e) { e.preventDefault(); usarMp4 = true; if (moldura) moldura.innerHTML = ""; tocar(); });
  function abrir() {
    if (caixa.showModal) caixa.showModal(); else caixa.setAttribute("open", "");
    if (fundo) fundo.pause();
    tocar();
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: "trailer-golden-key" + (document.documentElement.lang === "en" ? "-en" : ""), title: "Trailer do Golden Key", event: true });
    }
  }
  function aoFechar() { video.pause(); if (moldura) moldura.innerHTML = ""; if (fundo && !calmo && !economia) fundo.play().catch(function () {}); botao.focus(); }
  botao.addEventListener("click", abrir);
  /* Link direto (15/12/2026): golden-key/#trailer já abre a janela do trailer */
  if (location.hash === "#trailer") abrir();
  fechar.addEventListener("click", function () { if (caixa.close) caixa.close(); else { caixa.removeAttribute("open"); aoFechar(); } });
  caixa.addEventListener("close", aoFechar);
  caixa.addEventListener("click", function (e) { if (e.target === caixa && caixa.close) caixa.close(); });
})();
