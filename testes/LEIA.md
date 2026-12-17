# Checagem de qualidade do site

Tudo aqui é grátis, com licença que permite uso comercial, e roda sozinho no GitHub Actions
(arquivo `.github/workflows/qualidade.yml`) em cada PR, em cada envio para o `main` e toda segunda.

| O quê | Ferramenta | Licença | Para que serve |
|---|---|---|---|
| Código JS e CSS | Biome 2.6 | MIT / Apache-2.0 | Acha erros de verdade no `assets/*.js` e `*.css` (`biome.json`). |
| HTML | html-validate 11 | MIT | Tag errada, atributo inválido, id repetido (`.htmlvalidate.json`). |
| Links | lychee | Apache-2.0 / MIT | Link interno quebrado reprova o PR; link externo quebrado só avisa (segunda). |
| Ponta a ponta | Playwright 1.66 | Apache-2.0 | Abre as 15 páginas no computador e no celular e testa menu, novidades, galeria e formulário. |
| Acessibilidade | axe-core | MPL-2.0 | Reprova falha crítica; o relatório completo fica anexado. |
| Velocidade e SEO | Lighthouse CI | Apache-2.0 | Nota de desempenho, acessibilidade, boas práticas e SEO (só avisa). |

Os testes não acessam a internet: GoatCounter, Google Forms e YouTube ficam bloqueados, para não contar visita falsa.

## Rodar no PC (opcional)

```
npm ci
npx playwright install chromium
npm run checar
```

## Ficou de fora, e por quê

- **Datadog e New Relic:** pagos na prática ou grandes demais para um site estático.
- **OpenTelemetry no navegador:** ainda experimental e precisa de um servidor para receber os dados.
- **Sentry:** grátis até 5 mil erros por mês, mas precisa de conta. Fica como opção para depois.
- **Knip, Stryker, Codecov, arch-contract:** medem dependências, mutação, cobertura e arquitetura de código grande. O site tem 3 arquivos de script e nenhuma dependência, então não teriam o que medir.
