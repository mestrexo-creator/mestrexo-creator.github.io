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
