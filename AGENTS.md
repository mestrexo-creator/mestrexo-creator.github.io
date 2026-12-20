# Regras do projeto: site Mestre X Jogos

Este arquivo vale para **qualquer pessoa e qualquer agente de IA, de qualquer modelo** (Claude, Codex, Gemini, Copilot, Cursor etc.) que mexer neste repositório. Leia tudo antes de mudar algo.

O site é estático (HTML, CSS e JavaScript puro, sem build) e é publicado pelo GitHub Pages a partir do ramo `main`. **O que entra no `main` vai para o ar.**

## 1. Toda tarefa começa numa Issue

- Antes de mudar qualquer coisa, abra (ou ache) uma Issue para a tarefa.
- Cada Issue tem **um** tipo, com o rótulo (label) igual:
  - `correção`: algo quebrado ou errado.
  - `melhoria`: deixar melhor algo que já existe.
  - `nova função`: algo novo no site.
- Use os modelos em `.github/ISSUE_TEMPLATE/`. Escreva o que é e quando a tarefa fica pronta (lista de itens).
- Uma Issue por assunto. Se aparecer outra coisa no meio do caminho, abra outra Issue.

## 2. Toda mudança entra por um PR (pull request)

- Nunca faça commit direto no `main`.
- Crie um ramo próprio a partir do `main`, com nome curto em português: `correcao/…`, `melhoria/…` ou `nova-funcao/…`.
- Abra um PR desse ramo para o `main` usando o modelo `.github/pull_request_template.md`.
- **A descrição do PR sempre cita a Issue**, com `Fecha #N` (ou `Refs #N` quando o PR resolve só uma parte). Sem Issue citada, o PR não entra.
- Um PR por Issue, pequeno o bastante para revisar.
- O PR só é juntado ao `main` (deploy) depois que:
  1. a checagem automática (GitHub Actions) passar;
  2. houver fotos do resultado no celular e no computador no PR;
  3. o dono do site aprovar.
- Para desfazer um deploy, reverta o PR (botão *Revert* do GitHub). Não reescreva o histórico do `main`.

## 3. Nunca apagar nada

- Arquivo que for substituído vai para `sobras/AAAA-MM-DD-motivo/`, mantendo o caminho original dentro dessa pasta.
- Arquivo novo ganha nome novo; não sobrescreva um arquivo antigo com conteúdo diferente sem guardar a cópia em `sobras/`.
- `sobras/` fica fora do Google (`robots.txt`) e fora da checagem automática.

## 4. Onde as coisas ficam

| O quê | Onde |
|---|---|
| Nome do estúdio e links das lojas (Play Store, teste fechado, formulário) | `config.js` (o único arquivo que o dono mexe sozinho) |
| Funções do site | `assets/site.js` |
| Movimento e carregamento (esqueleto, fade, lupa, troca de página) | `assets/movimento.css` e `assets/movimento.js` |
| Efeitos da página inicial (topo que encolhe, entrada do topo, parallax, aparecer ao rolar, hover, borda acesa, inclinação, faixa de novidades) | `assets/efeitos.css` e `assets/efeitos.js` |
| Estilos | `assets/estilo.css`, `assets/inicio.css` e o `.css` da pasta de cada jogo |
| Novidades | `novidades/posts.txt` e `en/novidades/posts.txt` |
| Páginas em inglês | `en/` (toda mudança de texto em PT precisa do par em EN) |
| Testes e checagem | `testes/`, `package.json`, `biome.json`, `.htmlvalidate.json`, `lighthouserc.json`, `.github/workflows/` |

## 5. Movimento e animações

Siga a skill [design-motion-principles](https://github.com/kylezantos/design-motion-principles) (licença MIT). Peso das lentes neste site: **Jakub (polimento sutil) principal, Jhey (brincadeira) secundário, Emil (rapidez) no menu e no formulário.**

- Anime só `transform`, `opacity`, `filter` e `clip-path`. Nunca `width`, `height`, `top`, `left`, `margin`, `padding`.
- Entrada: ease-out `cubic-bezier(0.22, 1, 0.36, 1)`, 200 a 400 ms. Saída mais curta e mais sutil que a entrada. Progresso e esqueleto: `linear`.
- Nada começa de `scale(0)` (use 0.9 ou mais). Toque em botão: `scale(0.97)`.
- Sem animação de entrada em títulos, parágrafos e menu fixos. Sem pulso ou brilho em loop sem motivo.
  - Exceção (20/12/2026, glossário de efeitos): o topo da página inicial entra uma vez ao abrir (faixa de cima, título, frase e botões, 150 ms entre eles), e a faixa de novidades corre devagar, com botão de pausar.
- Nomes dos efeitos e onde cada um entra: ver o cabeçalho de `assets/efeitos.css`. Hover e inclinação só no computador (`(hover: hover) and (pointer: fine)`).
- Toda animação some com `prefers-reduced-motion: reduce`.
- Imagem principal da página (a do topo) **nunca** usa `loading="lazy"`; ela usa `fetchpriority="high"`. As outras imagens usam `loading="lazy"` e `decoding="async"`, com `width`/`height` ou `aspect-ratio` para a página não pular.
- Conteúdo carregado por JavaScript mostra esqueleto (skeleton) enquanto chega.

## 6. Ferramentas

- **Só ferramentas grátis e com licença que permite uso comercial.** Nada pago, nada "meio liberado".
- Não copie código, imagem, nome ou visual de terceiros para dentro do site; estude e faça versão própria.
- Antes de usar uma ferramenta nova, confira a licença e anote no PR.

## 7. Antes de dizer que está pronto

- Rode a checagem local (`npm ci && npm run checar`) ou espere o GitHub Actions do PR.
- Tire fotos (celular e computador) do que mudou e ponha no PR.
- Confira PT **e** EN.

## 8. Mensagens de commit

Curtas, em português, no imperativo, citando a Issue quando houver: `Pôr esqueleto nas novidades (#2)`.
