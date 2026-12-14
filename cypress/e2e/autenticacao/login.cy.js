import Login from "../../pages/auth/login";

// Login pela tela no ambiente da execução (baseUrl/credenciais do ENV). Sem cy.session: cada teste parte do zero.
describe("Login", () => {
  beforeEach(() => {
    // Arrange
    Login.visitarPaginaLogin();
  });

  it("Realizar login com sucesso", () => {
    // Act
    Login.preencherCredenciaisValidas();

    // Assert
    Login.verificarAppAberto();
  });

  it("Realizar login com credenciais inválidas", () => {
    // Act
    Login.preencherCredenciaisInvalidas();

    // Assert
    Login.verificarMensagemCredenciaisInvalidas();
    Login.verificarAindaNaTelaDeLogin();
  });

  it("Realizar login com campos vazios", () => {
    // Act
    Login.loginComCamposVazios();

    // Assert
    Login.verificarMensagemCamposVazios();
    Login.verificarAindaNaTelaDeLogin();
  });
});
