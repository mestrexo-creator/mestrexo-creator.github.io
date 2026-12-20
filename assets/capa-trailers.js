// Topo da página inicial: os trailers dos três jogos (20/12/2026). Você NÃO precisa mexer aqui.
// - No computador, cada cartão roda uma prévia curta e sem som (assets/capa/) enquanto está na tela.
// - No celular, com "economia de dados" ou com "menos movimento", fica só a capa: nada baixa sozinho.
// - "Ver o trailer" troca a prévia pelo trailer com som e controles; só um toca por vez.
(function () {
  var cartoes = [].slice.call(document.querySelectorAll(".ct-cartao"));
  if (!cartoes.length) return;
  var mm = function (q) { return window.matchMedia ? matchMedia(q).matches : false; };
  var calmo = mm("(prefers-reduced-motion: reduce)");
  var economia = navigator.connection && navigator.connection.saveData;
  var previas = !calmo && !economia && mm("(min-width: 861px)");

  function tocar(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  // Volta um cartão para o estado de prévia (ou só a capa).
  function voltar(c) {
    var v = c.querySelector(".ct-video");
    if (!c.classList.contains("ct-tocando")) return;
    c.classList.remove("ct-tocando");
    v.pause();
    v.controls = false; v.muted = true; v.loop = true;
    v.setAttribute("aria-hidden", "true");
    if (previas) { v.src = v.getAttribute("data-previa"); if (c.ctVisivel) tocar(v); }
    else { v.removeAttribute("src"); v.load(); }
  }

  cartoes.forEach(function (c) {
    var v = c.querySelector(".ct-video");
    var b = c.querySelector(".ct-play");
    b.addEventListener("click", function () {
      cartoes.forEach(function (o) { if (o !== c) voltar(o); });
      c.classList.add("ct-tocando");
      v.removeAttribute("aria-hidden");
      v.loop = false; v.muted = false; v.controls = true;
      v.src = v.getAttribute("data-trailer");
      tocar(v);
      v.focus({ preventScroll: true });
    });
    v.addEventListener("ended", function () { if (c.classList.contains("ct-tocando")) voltar(c); });
  });

  // Prévias só enquanto o cartão aparece na tela (economiza bateria e dados).
  if (previas && "IntersectionObserver" in window) {
    var olho = new IntersectionObserver(function (vistos) {
      vistos.forEach(function (e) {
        var c = e.target, v = c.querySelector(".ct-video");
        c.ctVisivel = e.isIntersecting;
        if (c.classList.contains("ct-tocando")) return;
        if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = v.getAttribute("data-previa"); tocar(v); }
        else v.pause();
      });
    }, { threshold: 0.35 });
    cartoes.forEach(function (c) { olho.observe(c); });
  }
})();
