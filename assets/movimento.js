// Movimento e carregamento (17/12/2026, Issue #2). Você NÃO precisa mexer aqui.
// - Imagens e vídeos que ainda não chegaram mostram esqueleto e aparecem com um fade curto.
// - Barra fina de progresso no topo quando a próxima página demora.
// - Quem pede menos movimento no aparelho não vê animação (o CSS cuida disso).
(function () {
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.MV = window.MV || {};
  MV.calmo = calmo;

  // Espera a animação de saída acabar (ou já segue, se não houver animação).
  MV.depoisDaSaida = function (el, classe, feito) {
    el.classList.add(classe);
    var foi = false;
    function fim() { if (foi) return; foi = true; el.removeEventListener("animationend", fim); feito(); }
    if (calmo || getComputedStyle(el).animationName === "none") return fim();
    el.addEventListener("animationend", fim);
    setTimeout(fim, 400); // garantia
  };

  // ---- Imagens e vídeos: esqueleto enquanto carrega, fade quando chega ----
  function chegou(el) {
    el.classList.remove("mv-espera");
    if (!calmo) {
      el.classList.add("mv-chegou");
      el.addEventListener("animationend", function () { el.classList.remove("mv-chegou"); }, { once: true });
    }
  }
  function cuidarImagem(img) {
    if (img.dataset.mv || img.getAttribute("loading") !== "lazy") return; // imagem do topo carrega já, sem efeito
    img.dataset.mv = "1";
    if (img.complete && img.naturalWidth) return;
    img.classList.add("mv-espera");
    img.addEventListener("load", function () { chegou(img); }, { once: true });
    img.addEventListener("error", function () { img.classList.remove("mv-espera"); }, { once: true });
  }
  function cuidarVideo(v) {
    // Só vídeos que tocam sozinhos e não têm capa; os de botão "play" já mostram a capa.
    if (v.dataset.mv || v.poster || v.controls) return;
    v.dataset.mv = "1";
    if (v.readyState >= 2) return;
    v.classList.add("mv-espera");
    v.addEventListener("loadeddata", function () { chegou(v); }, { once: true });
    v.addEventListener("error", function () { v.classList.remove("mv-espera"); }, { once: true });
  }
  function cuidar(raiz) {
    if (!raiz.querySelectorAll) return;
    if (raiz.tagName === "IMG") cuidarImagem(raiz);
    else if (raiz.tagName === "VIDEO") cuidarVideo(raiz);
    raiz.querySelectorAll("img").forEach(cuidarImagem);
    raiz.querySelectorAll("video").forEach(cuidarVideo);
  }
  MV.cuidar = cuidar;
  cuidar(document);
  if ("MutationObserver" in window) {
    new MutationObserver(function (mudancas) {
      mudancas.forEach(function (m) { m.addedNodes.forEach(cuidar); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  // ---- Esqueleto pronto para caixas carregadas por JavaScript ----
  MV.esqueleto = function (qtd, comMidia) {
    var um = '<div class="esq-cartao">' + (comMidia ? '<span class="esq-midia"></span>' : "") +
      '<span class="esq-linha titulo"></span><span class="esq-linha data"></span>' +
      '<span class="esq-linha"></span><span class="esq-linha"></span><span class="esq-linha curta"></span></div>';
    var html = "";
    for (var i = 0; i < qtd; i++) html += um;
    return '<div class="esq" aria-hidden="true">' + html + "</div>";
  };

  // ---- Barra de progresso ao abrir outra página do site ----
  var barra = document.createElement("div");
  barra.className = "mv-progresso";
  barra.setAttribute("aria-hidden", "true");
  document.body.appendChild(barra);
  var espera = null;
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (erro) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // só pula para um trecho
    if (/\.(mp4|webm|zip|jpg|png|pdf)$/i.test(url.pathname)) return;
    clearTimeout(espera);
    espera = setTimeout(function () { barra.classList.add("ativo"); }, 150); // só aparece se demorar
  });
  // Voltar pelo navegador (página guardada) não deixa a barra presa.
  window.addEventListener("pageshow", function () { clearTimeout(espera); barra.classList.remove("ativo"); });
})();
