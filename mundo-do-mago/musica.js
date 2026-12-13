/* Botão "♪ Música" da página do Mundo do Mago.
   O navegador não deixa tocar som sozinho: a pessoa aperta para ligar. */
(function () {
  var en = document.documentElement.lang.indexOf("en") === 0;
  var raiz = document.currentScript.src.replace(/musica\.js.*$/, "");
  var som = new Audio(raiz + "audio/tema.mp3");
  som.loop = true; som.preload = "none"; som.volume = 0;
  var b = document.createElement("button");
  b.type = "button"; b.className = "mm-musica";
  var txt = en ? ["Music", "Music on"] : ["Música", "Música ligada"];
  function mostrar(on) {
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.innerHTML = '<span class="mm-nota" aria-hidden="true">♪</span><span>' + txt[on ? 1 : 0] + "</span>" +
      (on ? '<span class="mm-ondas" aria-hidden="true"><i></i><i></i><i></i></span>' : "");
  }
  var alvo = 0, timer;
  function fade(para, fim) {
    alvo = para; clearInterval(timer);
    timer = setInterval(function () {
      var v = som.volume + (alvo > som.volume ? 0.03 : -0.05);
      if ((alvo > som.volume && v >= alvo) || (alvo <= som.volume && v <= alvo)) { v = alvo; clearInterval(timer); if (fim) fim(); }
      som.volume = Math.max(0, Math.min(1, v));
    }, 60);
  }
  b.addEventListener("click", function () {
    if (som.paused) { som.play().then(function () { fade(0.45); }).catch(function () {}); mostrar(true); }
    else { fade(0, function () { som.pause(); }); mostrar(false); }
  });
  // Os vídeos têm som: a música dá licença enquanto um vídeo toca e volta depois.
  var ligada = false, tocando = 0;
  b.addEventListener("click", function () { ligada = b.getAttribute("aria-pressed") === "true"; });
  document.querySelectorAll("video").forEach(function (v) {
    v.addEventListener("play", function () { tocando++; if (ligada) fade(0, function () { som.pause(); }); });
    function parou() { tocando = Math.max(0, tocando - 1); if (ligada && !tocando) som.play().then(function () { fade(0.45); }).catch(function () {}); }
    v.addEventListener("pause", parou);   // no fim do vídeo também chega "pause"
  });
  mostrar(false);
  document.body.appendChild(b);
})();
