// =====================================================================
//  CONFIGURAÇÃO DO SITE  —  o único arquivo que você precisa mexer
//  para trocar o nome do estúdio e os links das lojas.
//
//  Regras simples:
//   - Escreva SEMPRE entre as aspas "assim".
//   - Não apague as vírgulas do fim das linhas.
//   - Link vazio ("") = o botão aparece como "Em breve".
// =====================================================================

window.SITE = {
  // Nome que aparece no topo de todas as páginas (pode ser o seu nome
  // ou o nome do seu estúdio).
  nomeEstudio: "Mestre X Jogos",

  // JOGO EM DESTAQUE: aparece como a PRIMEIRA faixa da página inicial
  // (logo abaixo do topo com os dois jogos). Para trocar, escreva o nome da pasta
  // (por exemplo "golden-key" ou "ancora").
  jogoEmDestaque: "tamboken",

  // FORMULÁRIO DE TESTADORES (Google Forms): cole aqui o link do
  // formulário (o que termina em /viewform). Vazio = a página
  // "Seja testador" mostra "abre em breve".
  formulario: "https://docs.google.com/forms/d/e/1FAIpQLSdQ12IfR9XOxgwql3i2ilagvOHCGLJOtzsY4XBSNpjEZ-m5dA/viewform",

  // Um jogo por bloco. Para um jogo novo, copie o bloco do tamboken.
  jogos: {
    tamboken: {
      // Link da página do jogo na Play Store (pegue no Play Console).
      playStore: "https://play.google.com/store/apps/details?id=com.tamboken.jogo",

      // Link do teste fechado (o link "Participar no Android" que o
      // Play Console mostra). Se estiver vazio, o botão some.
      testeFechado: "",

      // Link do pré-registro no Google Play, quando existir.
      // O botão grande da página troca sozinho conforme o que estiver
      // preenchido: Play Store > pré-registro > teste fechado.
      preRegistro: "",

      // Link da página da Steam (lista de desejos), quando existir.
      steam: "",
    },
  },
};
