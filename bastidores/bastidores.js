// Bastidores: as abas do lado (computador) ou em cima (celular).
// Sem JavaScript, cada aba é um link para o seu pedaço da página e tudo fica à mostra.
// Com JavaScript, viram abas de verdade (padrão WAI-ARIA): setas trocam de aba,
// Home e End vão para a primeira e a última, e o endereço (#b-...) lembra a escolhida.
(function () {
  var lista = document.querySelector(".bs-abas");
  if (!lista) return;
  var abas = [].slice.call(lista.querySelectorAll(".bs-aba"));
  var paineis = abas.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  if (paineis.some(function (p) { return !p; })) return;

  lista.setAttribute("role", "tablist");
  lista.setAttribute("aria-orientation", matchMedia("(min-width: 961px)").matches ? "vertical" : "horizontal");
  abas.forEach(function (a, i) {
    a.setAttribute("role", "tab");
    a.setAttribute("aria-controls", paineis[i].id);
    paineis[i].setAttribute("role", "tabpanel");
    paineis[i].setAttribute("aria-labelledby", a.id);
  });
  document.documentElement.classList.add("bs-com-abas");

  function escolhe(i, foco, guarda) {
    abas.forEach(function (a, j) {
      var sim = i === j;
      a.setAttribute("aria-selected", sim ? "true" : "false");
      a.setAttribute("tabindex", sim ? "0" : "-1");
      paineis[j].hidden = !sim;
    });
    if (foco) abas[i].focus();
    if (guarda && history.replaceState) history.replaceState(null, "", "#" + paineis[i].id);
  }

  lista.addEventListener("click", function (e) {
    var a = e.target.closest(".bs-aba");
    if (!a) return;
    e.preventDefault();
    escolhe(abas.indexOf(a), false, true);
  });
  lista.addEventListener("keydown", function (e) {
    var i = abas.indexOf(document.activeElement), n = abas.length, novo = -1;
    if (i < 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") novo = (i + 1) % n;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") novo = (i - 1 + n) % n;
    else if (e.key === "Home") novo = 0;
    else if (e.key === "End") novo = n - 1;
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); escolhe(i, false, true); return; }
    if (novo < 0) return;
    e.preventDefault();
    escolhe(novo, true, true);
  });

  // Começa pela aba do endereço (ex.: bastidores/#b-golden-key), senão pela primeira.
  function peloEndereco() {
    var alvo = location.hash.slice(1), i = 0;
    paineis.forEach(function (p, j) { if (p.id === alvo) i = j; });
    escolhe(i, false, false);
  }
  peloEndereco();
  window.addEventListener("hashchange", peloEndereco);
})();

/* No celular, o menu do topo rola de lado: mostra a aba "Bastidores" já à vista. */
(function () {
  var atual = document.querySelector('.topo .abas [aria-current="page"]');
  if (!atual) return;
  var faixa = atual.parentElement;
  if (faixa.scrollWidth <= faixa.clientWidth) return;
  faixa.scrollLeft = atual.offsetLeft + atual.offsetWidth - faixa.clientWidth + 16;
})();
