// Testes de ponta a ponta do site Mestre X Jogos.
// Cada página abre sem erro de JavaScript, sem falha grave de acessibilidade,
// e as partes que mexem (menu, novidades, galeria, formulário) funcionam.
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

const PAGINAS = [
  "/", "/en/",
  "/tamboken/", "/en/tamboken/", "/tamboken/termos.html", "/tamboken/privacidade.html",
  "/golden-key/", "/en/golden-key/",
  "/mundo-do-mago/", "/en/mundo-do-mago/",
  "/novidades/", "/en/novidades/",
  "/participe/", "/en/participe/",
  "/ancora/",
  "/bastidores/",
];

// Nada sai para a internet durante o teste: não conta visita no GoatCounter,
// não depende do Google Forms nem do YouTube.
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (rota) => {
    const url = new URL(rota.request().url());
    return url.hostname === "localhost" ? rota.continue() : rota.abort();
  });
});

for (const caminho of PAGINAS) {
  test(`abre sem erro: ${caminho}`, async ({ page }) => {
    const erros = [];
    page.on("pageerror", (e) => erros.push(e.message));
    const resposta = await page.goto(caminho);
    expect(resposta.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForLoadState("load");
    expect(erros, "erros de JavaScript na página").toEqual([]);
  });

  test(`acessibilidade sem falha crítica: ${caminho}`, async ({ page }, info) => {
    await page.goto(caminho);
    await page.waitForLoadState("load");
    const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    await info.attach("axe.json", { body: JSON.stringify(resultado.violations, null, 2), contentType: "application/json" });
    const criticas = resultado.violations.filter((v) => v.impact === "critical");
    expect(criticas.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
}

test("página que não existe mostra o 404 do site", async ({ page }) => {
  const resposta = await page.goto("/pagina-que-nao-existe/");
  expect(resposta.status()).toBe(404);
  await expect(page.locator("h1").first()).toBeVisible();
});

test("novidades carregam os posts", async ({ page }) => {
  await page.goto("/novidades/");
  const caixa = page.locator("[data-posts]").first();
  await expect(caixa.locator("article").first()).toBeVisible();
  await expect(caixa).not.toHaveAttribute("aria-busy", "true");
});

test("curiosidades do TAMBOKEN carregam", async ({ page }) => {
  await page.goto("/tamboken/");
  await expect(page.locator(".curiosidades article").first()).toBeVisible();
});

test("galeria: abre a foto, passa para a próxima e fecha", async ({ page }) => {
  await page.goto("/tamboken/");
  await page.locator(".galeria button").first().click();
  const lupa = page.locator(".lupa[role=dialog]");
  await expect(lupa).toBeVisible();
  await expect(lupa.locator(".lupa-conta")).toHaveText(/^1 \/ \d+$/);
  await lupa.locator(".lupa-seta.prox").click();
  await expect(lupa.locator(".lupa-conta")).toHaveText(/^2 \/ \d+$/);
  await page.keyboard.press("Escape");
  await expect(lupa).toBeHidden();
});

test("menu do celular abre e fecha", async ({ page, isMobile }) => {
  test.skip(!isMobile, "o botão Menu só aparece no celular");
  await page.goto("/");
  const botao = page.locator(".menu-botao");
  await botao.click();
  await expect(botao).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#menu-jogos")).toBeVisible();
  await botao.click();
  await expect(botao).toHaveAttribute("aria-expanded", "false");
});

test("formulário de testador está na página Participe", async ({ page }) => {
  await page.goto("/participe/");
  await expect(page.locator("[data-formulario] iframe")).toHaveAttribute("src", /docs\.google\.com\/forms/);
});

// ---- Efeitos da inicial (20/12/2026, glossário de efeitos) ----
test("inicial: topo encolhe, faixa de novidades pausa, seções aparecem e a oficina abre na lupa", async ({ page }) => {
  await page.goto("/");
  const topo = page.locator(".topo");
  await expect(topo).not.toHaveClass(/ef-rolou/);
  await page.evaluate(() => window.scrollTo(0, 700));
  await expect(topo).toHaveClass(/ef-rolou/);

  const faixa = page.locator(".ef-faixa");
  await expect(faixa.locator(".ef-faixa-lista").first()).toContainText("TAMBOKEN");
  await expect(faixa).not.toContainText(/grátis/i);
  const pausa = faixa.locator(".ef-faixa-pausa");
  await pausa.click();
  await expect(pausa).toHaveAttribute("aria-pressed", "true");
  await expect(faixa).toHaveClass(/ef-parada/);

  const cartao = page.locator(".vitrine li").first();
  await cartao.scrollIntoViewIfNeeded();
  await expect(cartao).toHaveClass(/ef-visto/);
  await page.locator(".vitrine button").first().click();
  const lupa = page.locator(".lupa[role=dialog]");
  await expect(lupa).toBeVisible();
  await expect(lupa.locator(".lupa-conta")).toHaveText(/^1 \/ 5$/);
  await page.keyboard.press("Escape");
  await expect(lupa).toBeHidden();
});

test("inicial com menos movimento: nada fica escondido nem rodando", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".ef-rv")).toHaveCount(0);
  await expect(page.locator(".ef-faixa-lista[aria-hidden=true]")).toBeHidden();
  await expect(page.locator(".ef-faixa-pausa")).toBeHidden();
});

// Fotos para o PR (AGENTS.md, seção 7): ficam anexadas no relatório do Playwright.
test("fotos da inicial", async ({ page, isMobile }, info) => {
  // Com FOTOS_DIR (job "Fotos para o PR"), as fotos também viram arquivos: <pasta>/<computador|celular>-<nome>.png
  const pasta = process.env.FOTOS_DIR;
  const foto = async (nome, opcoes = {}) => {
    const caminho = pasta ? `${pasta}/${info.project.name}-${nome}.png` : undefined;
    const body = await page.screenshot({ animations: "disabled", path: caminho, ...opcoes });
    await info.attach(nome, { body, contentType: "image/png" });
  };
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1200);
  await foto("01-topo");
  await page.evaluate(() => window.scrollTo(0, document.querySelector(".ef-faixa").offsetTop - 140));
  await page.waitForTimeout(900);
  await foto("02-topo-encolhido-e-faixa");
  await page.locator(".vitrine").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -120));
  await page.waitForTimeout(1200);
  if (!isMobile) {
    const fig = page.locator(".vitrine li").nth(1);
    const caixa = await fig.boundingBox();
    await page.mouse.move(caixa.x + caixa.width * 0.85, caixa.y + caixa.height * 0.2);
    await page.waitForTimeout(500);
  }
  await foto("03-oficina" + (isMobile ? "" : "-hover-e-inclinacao"));
  await page.locator(".vitrine button").nth(2).click();
  await page.waitForTimeout(700);
  await foto("04-lupa-da-oficina");
  await page.keyboard.press("Escape");
  // Rola a página inteira para tudo aparecer, depois a foto do todo.
  for (let y = 0; y < 12000; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(900);
  await foto("05-pagina-inteira", { fullPage: true });
});

// Fotos das páginas do Golden Key e do Mundo do Mago (estilo próprio de cada jogo, 20/12/2026).
test("fotos das páginas dos jogos", async ({ page }, info) => {
  const pasta = process.env.FOTOS_DIR;
  const foto = async (nome) => {
    const caminho = pasta ? `${pasta}/${info.project.name}-${nome}.png` : undefined;
    const body = await page.screenshot({ animations: "disabled", path: caminho });
    await info.attach(nome, { body, contentType: "image/png" });
  };
  await page.goto("/golden-key/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(900);
  await foto("10-golden-key-topo");
  await page.locator(".gk-herois").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -90));
  await page.waitForTimeout(500);
  await foto("11-golden-key-herois");
  await page.locator(".gk-galeria button").first().click();
  await page.waitForTimeout(700);
  await foto("12-golden-key-janela-da-foto");
  await page.keyboard.press("Escape");
  await page.goto("/mundo-do-mago/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(900);
  await foto("13-mundo-do-mago-topo");
  await page.locator(".mm-lugares").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -140));
  await page.waitForTimeout(500);
  await foto("14-mundo-do-mago-lugares");
  await page.goto("/");
  await page.locator(".f-gk").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await foto("15-inicial-cartao-golden-key");
  await page.locator(".f-mago").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await foto("16-inicial-cartao-mundo-do-mago");
  await page.locator(".vitrine button").first().click();
  await page.waitForTimeout(700);
  await foto("17-inicial-janela-da-oficina");
});

test("inicial: os trailers dos três jogos no topo", async ({ page }) => {
  await page.goto("/");
  const cartoes = page.locator(".capa-tres .ct-cartao");
  await expect(cartoes).toHaveCount(3);
  const video = cartoes.first().locator(".ct-video");
  await cartoes.first().locator(".ct-play").click();
  await expect(cartoes.first()).toHaveClass(/ct-tocando/);
  await expect(video).toHaveAttribute("src", /trailer_30s\.mp4$/);
  expect(await video.evaluate((v) => v.controls && !v.muted)).toBe(true);
  // Só um toca por vez
  await cartoes.nth(1).locator(".ct-play").click();
  await expect(cartoes.nth(1)).toHaveClass(/ct-tocando/);
  await expect(cartoes.first()).not.toHaveClass(/ct-tocando/);
});
