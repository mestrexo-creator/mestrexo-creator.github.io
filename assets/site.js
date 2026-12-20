// Funções do site. Você NÃO precisa mexer aqui:
// nomes e links ficam em config.js e as novidades em novidades/posts.txt.
(function () {
  var SITE = window.SITE || { nomeEstudio: "", jogos: {} };

  // ---- Nome do estúdio -------------------------------------------------
  document.querySelectorAll("[data-estudio]").forEach(function (el) {
    if (SITE.nomeEstudio) el.textContent = SITE.nomeEstudio;
  });
  document.querySelectorAll("[data-ano]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // ---- Botões das lojas ------------------------------------------------
  // <a data-loja="tamboken:playStore" data-embreve="Em breve">...</a>
  document.querySelectorAll("[data-loja]").forEach(function (el) {
    var partes = el.getAttribute("data-loja").split(":");
    var jogo = (SITE.jogos || {})[partes[0]] || {};
    var link = (jogo[partes[1]] || "").trim();
    if (link) {
      el.href = link;
      el.target = "_blank";
      el.rel = "noopener";
      return;
    }
    if (el.hasAttribute("data-esconder-vazio")) { el.hidden = true; return; }
    el.classList.add("em-breve");
    el.removeAttribute("href");
    el.setAttribute("aria-disabled", "true");
    var aviso = el.querySelector("small");
    if (aviso) aviso.textContent = el.getAttribute("data-embreve") || "Em breve";
  });

  // ---- Botão principal: muda sozinho conforme a fase do jogo -------------
  // Fase vem de config.js: playStore > preRegistro > testeFechado > (nada).
  // <a data-principal="tamboken" data-txt-teste="Texto|Linha pequena" ...>
  function linksDoJogo(nome) {
    var jogo = (SITE.jogos || {})[nome] || {};
    function lk(k) { return (jogo[k] || "").trim(); }
    if (lk("playStore")) return { fase: "play", link: lk("playStore") };
    if (lk("preRegistro")) return { fase: "pre", link: lk("preRegistro") };
    if (lk("testeFechado")) return { fase: "teste", link: lk("testeFechado") };
    return { fase: "", link: "" };
  }
  document.querySelectorAll("[data-principal]").forEach(function (el) {
    var f = linksDoJogo(el.getAttribute("data-principal"));
    var txt = f.fase ? el.getAttribute("data-txt-" + f.fase)
                     : (el.getAttribute("data-sem-link") || el.getAttribute("data-txt-teste"));
    if (txt) {
      var p = txt.split("|"), b = el.querySelector("b"), s = el.querySelector("small");
      if (b) b.textContent = p[0];
      if (s) s.textContent = p[1] || "";
    }
    if (f.link) { el.href = f.link; el.target = "_blank"; el.rel = "noopener"; }
  });
  // Texto que só vale enquanto o convite do teste não saiu.
  document.querySelectorAll("[data-fase-texto]").forEach(function (el) {
    if (linksDoJogo(el.getAttribute("data-jogo") || "tamboken").fase) el.hidden = true;
  });

  // ---- Formulário de testadores (Google Forms) -------------------------
  // <div data-formulario>…aviso…</div>  — link em SITE.formulario (config.js)
  var form = (SITE.formulario || "").trim();
  var m = form.match(/src="([^"]+)"/); // aceita o código <iframe> inteiro
  if (m) form = m[1];
  if (/^https:\/\/docs\.google\.com\/forms\//.test(form)) {
    if (!/embedded=true/.test(form)) form += (form.indexOf("?") < 0 ? "?" : "&") + "embedded=true";
    var ingles = /^en/i.test(document.documentElement.lang || "");
    document.querySelectorAll("[data-formulario]").forEach(function (el) {
      el.innerHTML = '<iframe loading="lazy" title="' + (ingles ? "Tester sign-up form" : "Formulário de testadores") +
        '"></iframe><p class="form-espera" style="padding:10px"><a target="_blank" rel="noopener">' +
        (ingles ? "Form not showing? Open it in a new tab" : "A caixa não apareceu? Abra em outra aba") + "</a></p>";
      var quadro = el.querySelector("iframe");
      // Esqueleto claro por cima enquanto o formulário do Google carrega (Issue #2).
      var esq = document.createElement("div");
      esq.className = "esq-form";
      esq.setAttribute("aria-hidden", "true");
      esq.innerHTML = '<span class="esq-linha titulo"></span><span class="esq-linha"></span><span class="esq-linha curta"></span>' +
        '<span class="esq-linha data"></span><span class="esq-linha campo"></span>' +
        '<span class="esq-linha data"></span><span class="esq-linha campo"></span>' +
        '<span class="esq-linha data"></span><span class="esq-linha campo"></span>';
      el.insertBefore(esq, el.firstChild);
      el.classList.add("mv-form-espera");
      var pronto = false;
      function formPronto() {
        if (pronto) return; pronto = true;
        el.classList.remove("mv-form-espera");
        el.classList.add("mv-form-pronto");
        if (window.MV) MV.depoisDaSaida(esq, "mv-saindo", function () { esq.remove(); }); else esq.remove();
      }
      quadro.addEventListener("load", formPronto);
      setTimeout(formPronto, 10000); // se o Google demorar demais, mostra assim mesmo
      quadro.src = form;
      el.querySelector("a").href = form.replace(/[?&]embedded=true/, "");
    });
  }

  // ---- Mandar no WhatsApp ----------------------------------------------
  // <a data-zap="Texto da mensagem">…</a>  (o link da página vai junto)
  var ENDERECO = "https://mestrexo-creator.github.io";
  var INGLES = /^en/i.test(document.documentElement.lang || "");
  function enderecoPublico(caminho, ancora) {
    return ENDERECO + caminho.replace(/index\.html$/, "") + (ancora ? "#" + ancora : "");
  }
  function linkZap(texto, url) {
    return "https://wa.me/?text=" + encodeURIComponent(texto + "\n" + url);
  }
  document.querySelectorAll("[data-zap]").forEach(function (el) {
    el.href = linkZap(el.getAttribute("data-zap") || document.title, enderecoPublico(location.pathname));
    el.target = "_blank";
    el.rel = "noopener";
  });

  // ---- Vídeos que rodam sozinhos (mudos) ---------------------------------
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var economia = navigator.connection && navigator.connection.saveData;
  document.querySelectorAll("video.capa-video").forEach(function (v) {
    v.muted = true;
    if (calmo || economia) { v.removeAttribute("autoplay"); v.pause(); v.preload = "none"; }
  });
  var minis = document.querySelectorAll("video.mini");
  if (calmo || economia || !("IntersectionObserver" in window)) {
    minis.forEach(function (v) { v.controls = true; });
  } else {
    var olho = new IntersectionObserver(function (vistos) {
      vistos.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        else v.pause();
      });
    }, { threshold: 0.4 });
    minis.forEach(function (v) { olho.observe(v); });
  }

  // ---- Lupa das imagens ------------------------------------------------
  // Setas (e deslizar o dedo) passam para a próxima foto da mesma galeria.
  var ingles = (document.documentElement.lang || "").indexOf("en") === 0;
  document.querySelectorAll(".galeria, [data-lupa]").forEach(function (gal) {
    var botoes = Array.prototype.slice.call(gal.querySelectorAll("button"));
    botoes.forEach(function (b, n) {
      b.addEventListener("click", function () {
        var atual = n;
        var caixa = document.createElement("div");
        caixa.className = "lupa";
        // Janela no estilo do jogo: data-lupa="gk" ou "mm" (assets/estilo-dos-jogos.css).
        var tema = gal.getAttribute("data-lupa");
        if (tema) caixa.classList.add("lupa-" + tema);
        caixa.setAttribute("role", "dialog");
        caixa.setAttribute("aria-modal", "true");
        caixa.innerHTML = '<button type="button" class="lupa-fechar" aria-label="' + (ingles ? "Close" : "Fechar") + '">×</button>' +
          (botoes.length > 1 ? '<button type="button" class="lupa-seta ant" aria-label="' + (ingles ? "Previous photo" : "Foto anterior") + '">‹</button>' +
          '<button type="button" class="lupa-seta prox" aria-label="' + (ingles ? "Next photo" : "Próxima foto") + '">›</button>' : "") +
          '<p class="lupa-conta" aria-live="polite"></p>';
        var grande = document.createElement("img");
        caixa.appendChild(grande);
        // lado: 1 = próxima, -1 = anterior, 0 = sem animação (primeira foto ou teclado).
        function mostra(i, lado) {
          atual = (i + botoes.length) % botoes.length;
          var img = botoes[atual].querySelector("img");
          grande.classList.remove("mv-troca-prox", "mv-troca-ant", "mv-espera");
          grande.src = img.getAttribute("data-grande") || img.currentSrc || img.src; grande.alt = img.alt;
          if (!grande.complete) grande.classList.add("mv-espera"); // esqueleto até a foto grande chegar
          if (lado) { void grande.offsetWidth; grande.classList.add(lado > 0 ? "mv-troca-prox" : "mv-troca-ant"); }
          caixa.querySelector(".lupa-conta").textContent = botoes.length > 1 ? (atual + 1) + " / " + botoes.length : "";
        }
        var fechada = false;
        function fechar(semAnimacao) {
          if (fechada) return; fechada = true;
          document.removeEventListener("keydown", tecla);
          botoes[atual].focus();
          if (semAnimacao || !window.MV) caixa.remove();
          else MV.depoisDaSaida(caixa, "mv-fechando", function () { caixa.remove(); });
        }
        function tecla(e) {
          if (e.key === "Escape") fechar(true);
          else if (e.key === "ArrowRight") mostra(atual + 1, 0);
          else if (e.key === "ArrowLeft") mostra(atual - 1, 0);
        }
        grande.addEventListener("load", function () { grande.classList.remove("mv-espera"); });
        caixa.addEventListener("click", function (e) {
          if (e.target.classList.contains("prox")) mostra(atual + 1, 1);
          else if (e.target.classList.contains("ant")) mostra(atual - 1, -1);
          else if (e.target !== grande) fechar();
        });
        var x0 = null;
        caixa.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
        caixa.addEventListener("touchend", function (e) {
          if (x0 === null) return;
          var dx = e.changedTouches[0].clientX - x0; x0 = null;
          if (Math.abs(dx) > 40) mostra(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        });
        document.addEventListener("keydown", tecla);
        document.body.appendChild(caixa);
        mostra(n, 0);
        caixa.querySelector(".lupa-fechar").focus();
      });
    });
  });

  // ---- Novidades -------------------------------------------------------
  function esc(t) {
    return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function enfeitar(t) {
    t = esc(t);
    t = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[^)\s:]+)\)/g, '<a href="$2">$1</a>');
    return t;
  }

  // Endereço fixo de cada novidade (#n-data-titulo), para mandar o link certo.
  function idDoPost(p) {
    var t = (p.data + " " + p.titulo).toLowerCase();
    if (t.normalize) t = t.normalize("NFD").replace(/[̀-ͯ]/g, "");
    return "n-" + t.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
  }

  function lerPosts(texto) {
    var posts = [], atual = null;
    texto.replace(/\r/g, "").split("\n").forEach(function (linha) {
      if (/^\s*#/.test(linha)) return; // comentário
      var cab = linha.match(/^===\s*([^|]+?)\s*\|\s*(.+)$/);
      if (cab) {
        atual = { data: cab[1], titulo: cab[2].trim(), jogo: "", linhas: [] };
        posts.push(atual);
        return;
      }
      if (!atual) return;
      var tag = linha.match(/^\s*jogo:\s*(\S+)/i);
      if (tag && atual.linhas.join("").trim() === "") { atual.jogo = tag[1].toLowerCase(); return; }
      atual.linhas.push(linha);
    });
    return posts;
  }

  function montarCorpo(linhas, base) {
    var html = "", blocos = linhas.join("\n").split(/\n\s*\n/);
    blocos.forEach(function (bloco) {
      var ls = bloco.split("\n").filter(function (l) { return l.trim() !== ""; });
      if (!ls.length) return;
      var itens = [], par = [];
      function soltarPar() { if (par.length) { html += "<p>" + par.map(enfeitar).join("<br>") + "</p>"; par = []; } }
      function soltarItens() { if (itens.length) { html += "<ul>" + itens.map(function (i) { return "<li>" + enfeitar(i) + "</li>"; }).join("") + "</ul>"; itens = []; } }
      ls.forEach(function (l) {
        var foto = l.match(/^\s*\[(?:foto|imagem|image|photo):\s*([^\]]+)\]\s*$/i);
        var video = l.match(/^\s*\[(?:video|vídeo):\s*([^\]]+)\]\s*$/i);
        if (video) {
          soltarPar(); soltarItens();
          html += '<video controls playsinline preload="metadata" src="' + esc(new URL(video[1].trim(), base).href) + '"></video>';
        } else if (foto) {
          soltarPar(); soltarItens();
          var src = new URL(foto[1].trim(), base).href;
          html += '<img loading="lazy" src="' + esc(src) + '" alt="">';
        } else if (/^\s*[-*]\s+/.test(l)) {
          soltarPar(); itens.push(l.replace(/^\s*[-*]\s+/, ""));
        } else {
          soltarItens(); par.push(l.trim());
        }
      });
      soltarPar(); soltarItens();
    });
    return html;
  }

  document.querySelectorAll("[data-posts]").forEach(function (caixa) {
    var arquivo = caixa.getAttribute("data-posts");
    var filtro = (caixa.getAttribute("data-jogo") || "").toLowerCase();
    var limite = parseInt(caixa.getAttribute("data-limite") || "0", 10);
    var nomes = { tamboken: "TAMBOKEN", "golden-key": "Golden Key", "mundo-do-mago": "Mundo do Mago", ancora: "Âncora" };
    var base = new URL(arquivo, location.href).href;
    // Esqueleto no lugar dos posts enquanto o arquivo chega (Issue #2).
    if (window.MV) {
      caixa.setAttribute("aria-busy", "true");
      caixa.innerHTML = MV.esqueleto(Math.min(limite || 3, 3), /curiosidades/.test(caixa.className)) +
        '<p class="mv-so-leitor" role="status">' + (INGLES ? "Loading…" : "Carregando…") + "</p>";
    }
    function pronto() {
      caixa.removeAttribute("aria-busy");
      if (window.MV && !MV.calmo) caixa.classList.add("mv-posts-chegou");
    }
    fetch(arquivo, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (texto) {
        var posts = lerPosts(texto).filter(function (p) { return !filtro || !p.jogo || p.jogo === filtro; });
        if (limite) posts = posts.slice(0, limite);
        pronto();
        if (!posts.length) { caixa.innerHTML = '<p class="aviso">' + esc(caixa.getAttribute("data-vazio") || "Ainda não há novidades.") + "</p>"; return; }
        var paginaNovidades = new URL(".", base).pathname;
        caixa.innerHTML = posts.map(function (p) {
          var etiqueta = p.jogo ? '<span class="etiqueta">' + esc(nomes[p.jogo] || p.jogo) + "</span>" : "";
          var id = idDoPost(p);
          var titulo = p.titulo.replace(/\*\*/g, "");
          var nomeJogo = nomes[p.jogo] || (filtro && nomes[filtro]) || caixa.getAttribute("data-nome") || "Mestre X Jogos";
          var zap = linkZap(titulo + (INGLES ? " — news from " : " — novidade do ") + nomeJogo, enderecoPublico(paginaNovidades, id));
          var botao = '<p class="compartilhar"><a class="zap" href="' + esc(zap) + '" target="_blank" rel="noopener">' +
            (INGLES ? "Send on WhatsApp" : "Mandar no WhatsApp") + "</a></p>";
          return '<article class="post" id="' + id + '"><h3>' + enfeitar(p.titulo) + '</h3><p class="data">' + esc(p.data) + etiqueta + "</p>" + montarCorpo(p.linhas, base) + botao + "</article>";
        }).join("");
        if (location.hash) {
          var alvo = document.getElementById(decodeURIComponent(location.hash.slice(1)));
          if (alvo) alvo.scrollIntoView();
        }
      })
      .catch(function () {
        pronto();
        caixa.innerHTML = '<p class="aviso">' + esc(caixa.getAttribute("data-erro") || "Não foi possível carregar as novidades agora.") + "</p>";
      });
  });
})();
