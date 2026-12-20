// Efeitos da página inicial (20/12/2026). Você NÃO precisa mexer aqui.
// Do "Glossário de efeitos do site Mestre X Jogos": topo que encolhe ao rolar,
// parallax do vídeo do topo, seções que aparecem ao rolar, inclinação dos cartões
// da oficina e a faixa de novidades (pausar com o botão ou o dedo).
// Quem pede menos movimento no aparelho recebe a página quieta. O visual está em assets/efeitos.css.
(function () {
  var mm = function (q) { return window.matchMedia ? matchMedia(q).matches : false; };
  var calmo = mm("(prefers-reduced-motion: reduce)");
  var computador = mm("(hover: hover) and (pointer: fine)") && mm("(min-width: 861px)");

  // ---- Rolagem: topo que encolhe e parallax do vídeo do topo (um só "ouvinte", leve) ----
  var topo = document.querySelector(".topo");
  var capa = document.querySelector(".capa-in");
  var video = !calmo && computador && capa ? capa.querySelector(".capa-in-video") : null;
  if (video) video.classList.add("ef-parallax");
  var pedido = false;
  function aoRolar() {
    pedido = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (topo) topo.classList.toggle("ef-rolou", y > 24);
    // Fundo a 70% da velocidade da rolagem: o vídeo desce 30% do quanto a página subiu.
    if (video && y < capa.offsetHeight) video.style.transform = "translate3d(0," + (y * 0.3).toFixed(1) + "px,0)";
  }
  window.addEventListener("scroll", function () {
    if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); }
  }, { passive: true });
  aoRolar();

  // ---- Aparecer ao rolar: sobe 24 px e clareia, uma vez só ----
  // Blocos (cartões, listas, painéis); títulos soltos e parágrafos não entram (AGENTS.md, seção 5).
  var GRUPOS = [
    [".faixa-texto", 0], [".clipes", 120], [".ancora-telas", 120],
    [".mago-lugares li", 90], [".vitrine li", 80], [".peca", 110],
    [".in-lista", 0], [".passos li", 110], [".in-chamada .botoes", 0], [".in-bastidores .botoes", 0],
  ];
  if (!calmo && "IntersectionObserver" in window) {
    var olho = new IntersectionObserver(function (vistos) {
      vistos.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("ef-visto");
        olho.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    GRUPOS.forEach(function (g) {
      [].forEach.call(document.querySelectorAll(g[0]), function (el, i) {
        el.classList.add("ef-rv");
        // Itens da mesma lista entram um depois do outro (no máximo 4 degraus).
        if (g[1]) el.style.setProperty("--ef-atraso", Math.min(i, 4) * g[1] + "ms");
        olho.observe(el);
      });
    });
  }

  // ---- Inclinação dos cartões da oficina: no máximo 6 graus, só no computador ----
  if (!calmo && computador) {
    [].forEach.call(document.querySelectorAll(".vitrine li"), function (li) {
      var fig = li.querySelector("figure");
      if (!fig) return;
      var quadro = 0;
      li.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var r = li.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 a 0.5
        var py = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(quadro);
        quadro = requestAnimationFrame(function () {
          fig.classList.add("ef-mexendo");
          fig.style.setProperty("--ef-ry", (px * 12).toFixed(2) + "deg");   // até 6 graus para cada lado
          fig.style.setProperty("--ef-rx", (py * -12).toFixed(2) + "deg");
        });
      });
      li.addEventListener("pointerleave", function () {
        cancelAnimationFrame(quadro);
        fig.classList.remove("ef-mexendo");
        fig.style.removeProperty("--ef-rx");
        fig.style.removeProperty("--ef-ry");
      });
    });
  }

  // ---- Faixa de novidades: botão de pausar e toque do dedo ----
  var ingles = (document.documentElement.lang || "").indexOf("en") === 0;
  [].forEach.call(document.querySelectorAll(".ef-faixa"), function (faixa) {
    var botao = faixa.querySelector(".ef-faixa-pausa");
    var trilho = faixa.querySelector(".ef-faixa-trilho");
    // Velocidade igual em qualquer tela: cerca de 40 px por segundo.
    if (trilho && trilho.scrollWidth) faixa.style.setProperty("--ef-faixa-tempo", Math.max(24, Math.round(trilho.scrollWidth / 2 / 40)) + "s");
    if (botao) {
      botao.addEventListener("click", function () {
        var parada = faixa.classList.toggle("ef-parada");
        botao.setAttribute("aria-pressed", parada ? "true" : "false");
        botao.setAttribute("aria-label", parada ? (ingles ? "Play the news ticker" : "Continuar a faixa de novidades") : (ingles ? "Pause the news ticker" : "Pausar a faixa de novidades"));
      });
    }
    // No celular, segurar o dedo na faixa para ela (para dar tempo de ler).
    faixa.addEventListener("touchstart", function () { faixa.classList.add("ef-tocando"); }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (ev) {
      faixa.addEventListener(ev, function () { faixa.classList.remove("ef-tocando"); }, { passive: true });
    });
  });
})();
