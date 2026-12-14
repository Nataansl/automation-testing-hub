// Relatório de acessibilidade (WCAG 2.1 A/AA) das telas principais. Não altera dados.
// Cada teste só falha se a tela não abrir; as violações ficam no anexo "Acessibilidade - <tela>" do Allure.
// TODO: liste as telas da sua aplicação: [nome, rota, seletor que indica que a tela carregou].
const TELAS = [
  ["Início", "/", "[data-cy='menu']"],
  ["Exemplo", "/exemplo", "[data-cy='botao-novo']"],
];

describe("Acessibilidade (WCAG 2.1 A/AA)", () => {
  beforeEach(() => {
    cy.login();
  });

  TELAS.forEach(([tela, rota, carregou]) => {
    it(tela, () => {
      cy.visit(rota);
      cy.get(carregou, { timeout: 20000 }).should("be.visible");
      cy.verificarAcessibilidade(tela);
    });
  });
});
