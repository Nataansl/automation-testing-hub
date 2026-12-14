import Exemplo from "../../pages/auth/exemplo";

// Regressão visual de partes estáveis da interface (menu e formulários vazios). Não salva nada.
// 1ª execução cria as referências em cypress/visual/referencia/: revise e faça commit delas.
describe("Regressão visual", () => {
  // Textos que mudam a cada execução (datas, contadores) ficam ocultos no print.
  const VARIAVEIS = ["input[type='date']"];

  beforeEach(() => {
    cy.login();
  });

  it("Menu", () => {
    cy.visit("/");
    cy.compararVisual("menu", { alvo: "[data-cy='menu']" });
  });

  it("Exemplo › formulário Novo", () => {
    Exemplo.acessarModulo();
    Exemplo.abrirFormularioNovo();
    cy.compararVisual("exemplo-novo", { alvo: "[data-cy='formulario']", ocultar: VARIAVEIS });
    Exemplo.cancelar();
  });
});
