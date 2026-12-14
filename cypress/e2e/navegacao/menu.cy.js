import Menu from "../../pages/auth/menu";

// Validação de módulos: cada item do menu abre a tela certa (rota do link).
// TODO: liste os itens do menu da sua aplicação.
const MODULOS = ["Início", "Exemplo"];

describe("Navegação pelo menu", () => {
  beforeEach(() => {
    cy.login();
    cy.visit("/");
  });

  MODULOS.forEach((modulo) => {
    it(`Abrir ${modulo}`, () => {
      Menu.abrirModulo(modulo);
    });
  });
});
