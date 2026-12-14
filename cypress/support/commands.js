import Login from "../pages/auth/login";

// ------------------------------------------------------------------
// Login
// ------------------------------------------------------------------

// Login pela tela, com cy.session: o login acontece uma vez e a sessão (cookies/localStorage) é restaurada
// nos testes seguintes, inclusive entre specs da mesma execução.
Cypress.Commands.add("login", () => {
  cy.env(["username"], { log: false }).then(({ username }) => {
    cy.session(
      ["login-ui", username],
      () => {
        Login.visitarPaginaLogin();
        Login.preencherCredenciaisValidas();
        Login.verificarAppAberto();
      },
      { cacheAcrossSpecs: true },
    );
  });
});

// Login via API (opcional, mais rápido). Ajuste as 3 constantes abaixo para a sua aplicação.
// O token fica em cache no disco (cypress/_debug/) e é reaproveitado entre execuções por até SESSAO_MAX_MS.
const ROTA_LOGIN_API = "/api/auth/login";
const CHAVE_TOKEN = "accessToken"; // chave do token no localStorage E no corpo da resposta
const SESSAO_MAX_MS = 6 * 60 * 60 * 1000;

Cypress.Commands.add("loginApi", () => {
  const entrar = (token) => cy.visit("/", { onBeforeLoad: (win) => win.localStorage.setItem(CHAVE_TOKEN, token) });

  cy.task("lerSessaoCache", null, { log: false }).then((cache) => {
    if (cache?.token && Date.now() - cache.obtidoEm < SESSAO_MAX_MS) return entrar(cache.token);

    // log:false: o corpo da requisição leva a senha.
    return cy
      .env(["username", "password"], { log: false })
      .then(({ username, password }) =>
        cy.request({
          method: "POST",
          url: `${Cypress.expose("apiUrl")}${ROTA_LOGIN_API}`,
          body: { email: username, password },
          log: false,
        }),
      )
      .then(({ body }) => {
        const token = body[CHAVE_TOKEN];
        cy.task("salvarSessaoCache", { token, obtidoEm: Date.now() }, { log: false });
        return entrar(token);
      });
  });
});

// ------------------------------------------------------------------
// Navegação e API
// ------------------------------------------------------------------

// Navega para uma rota via callback (ex.: clicar no menu) só se ainda não estiver nela.
Cypress.Commands.add("irPara", (rota, aoNavegar) => {
  cy.location("pathname").then((atual) => {
    if (atual.includes(rota)) return;
    aoNavegar();
    cy.location("pathname", { timeout: 15000 }).should("include", rota);
  });
});

// Intercepta uma chamada de API. Ex.: cy.interceptarApi("GET", "listarItens", "**/api/itens*")
Cypress.Commands.add("interceptarApi", (metodo, alias, url) => {
  cy.intercept(metodo, url).as(alias);
});

// Espera a chamada interceptada e confere o status HTTP.
Cypress.Commands.add("aguardarApi", (alias, statusEsperado = 200, timeout = 20000) => {
  return cy.wait(`@${alias}`, { timeout }).then((interception) => {
    expect(interception.response?.statusCode, `status da chamada @${alias}`).to.be.oneOf([].concat(statusEsperado));
    return interception;
  });
});

// Gravação verificada: escutarGravacao() antes do clique de salvar e verificarGravacao() depois.
// Confere que a API aceitou (status < 400) a primeira escrita (POST/PUT/PATCH/DELETE) após a escuta.
Cypress.Commands.add("escutarGravacao", () => {
  cy.intercept({ method: /^(POST|PUT|PATCH|DELETE)$/, url: "**/api/**" }).as("gravacao");
});

Cypress.Commands.add("verificarGravacao", () => {
  cy.wait("@gravacao", { timeout: 20000 }).its("response.statusCode").should("be.lessThan", 400);
});

// ------------------------------------------------------------------
// Formulários e dados
// ------------------------------------------------------------------

// Limpa e digita no campo: substitui `.clear().type()` sem encadear ação após ação.
Cypress.Commands.add("preencher", { prevSubject: "element" }, (campo, texto, opcoes = {}) => {
  cy.wrap(campo, { log: false }).clear(opcoes);
  cy.wrap(campo, { log: false }).type(texto, opcoes);
});

// Seleciona a opção pelo texto EXATO (cy.contains casa por trecho: "10" pegaria "100").
Cypress.Commands.add("selecionarOpcao", (texto, { seletor = "[role='option']", timeout = 10000 } = {}) => {
  const alvo = String(texto).trim();
  const exatas = ($opcoes) => $opcoes.filter((i, el) => el.innerText.trim() === alvo);

  cy.get(seletor, { timeout })
    .should(($opcoes) => {
      expect(exatas($opcoes).length, `opção com texto exato "${alvo}"`).to.be.greaterThan(0);
    })
    .then(($opcoes) => cy.wrap(exatas($opcoes).first()).click());
});

// Garante que um registro base exista na listagem aberta: só chama `criar()` se o nome não aparecer.
// Veja cypress/support/dadosBase.js.
Cypress.Commands.add("garantirRegistro", (nome, criar, { linha = "tr" } = {}) => {
  cy.get("body").then(($body) => {
    const existe = $body.find(linha).filter((i, el) => el.innerText.includes(nome)).length > 0;
    if (existe) {
      cy.log(`Dado base "${nome}" já existe.`);
      return;
    }
    cy.log(`Dado base "${nome}" não existe — criando.`);
    criar();
    cy.contains(linha, nome, { timeout: 15000 }).should("exist");
  });
});

// Grava arquivo de investigação em cypress/_debug/<caminho> SÓ com diagnóstico ligado (--expose diagnostico=true).
Cypress.Commands.add("registrarDiagnostico", (caminho, dados) => {
  if (String(Cypress.expose("diagnostico")) !== "true") return;
  cy.writeFile(`cypress/_debug/${caminho}`, dados, { log: false });
});
