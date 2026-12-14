import { elements as el, mensagens } from "./elements";
import { email as emailFake, senhaInvalida } from "../../../support/dadosFake";

// Page Object da tela de login. Credenciais válidas só via cy.env() (nunca no código).
class Login {
  visitarPaginaLogin() {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit(el.rota);
    this._aguardarTelaDeLogin();
  }

  // Mensagem clara para não confundir ambiente fora do ar com seletor quebrado.
  _aguardarTelaDeLogin() {
    cy.get("body", { timeout: 15000 }).should(($body) => {
      expect(
        $body.find(el.emailInput).length,
        `A tela de login não mostrou o campo de e-mail (${el.emailInput}) em 15s. ` +
          "Verifique se o ambiente está no ar antes de revisar o seletor.",
      ).to.be.greaterThan(0);
    });
  }

  // cy.env() entrega só as chaves pedidas; log:false evita a senha no Command Log.
  preencherCredenciaisValidas() {
    cy.env(["username", "password"], { log: false }).then(({ username, password }) => {
      cy.get(el.emailInput).type(username, { log: false });
      cy.get(el.passwordInput).should("not.be.disabled").type(password, { log: false });
    });
    cy.get(el.loginButton).click();
  }

  // Credenciais inválidas geradas a cada execução (Faker).
  preencherCredenciaisInvalidas() {
    cy.get(el.emailInput).type(emailFake());
    cy.get(el.passwordInput).type(senhaInvalida(), { log: false });
    cy.get(el.loginButton).click();
  }

  loginComCamposVazios() {
    cy.get(el.emailInput).should("have.value", "");
    cy.get(el.passwordInput).should("have.value", "");
    cy.get(el.loginButton).click();
  }

  verificarMensagemCredenciaisInvalidas() {
    cy.get(el.mensagemErro).should("contain", mensagens.credenciaisInvalidas);
  }

  verificarMensagemCamposVazios() {
    cy.get(el.mensagemErro).should("contain", mensagens.emailObrigatorio);
    cy.get(el.mensagemErro).should("contain", mensagens.senhaObrigatoria);
  }

  // Login aceito: saiu da tela de login e a área logada carregou.
  verificarAppAberto() {
    cy.location("pathname", { timeout: 30000 }).should("not.include", el.rota);
    cy.get(el.areaLogada, { timeout: 30000 }).should("be.visible");
  }

  // Login recusado: continua na tela de login.
  verificarAindaNaTelaDeLogin() {
    cy.location("pathname").should("include", el.rota);
    cy.get(el.emailInput).should("be.visible");
  }
}

export default new Login();
