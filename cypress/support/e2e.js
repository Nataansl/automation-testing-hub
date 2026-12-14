// Carregado automaticamente antes de cada spec.
import "./commands";
import "cypress-real-events/support";
// Testing Library (cy.findByRole, cy.findByLabelText...): seletores por papel/rótulo, mais estáveis que CSS.
import "@testing-library/cypress/add-commands";
import "allure-cypress";
import "./acessibilidade";
import "./regressaoVisual";
import { SEMENTE_FAKER } from "./dadosFake";

// Semente dos dados fictícios: para reproduzir uma falha, rode com --expose fakerSeed=<número>.
before(() => {
  cy.log(`Faker seed: ${SEMENTE_FAKER}`);
});

// Erros JS da aplicação que NÃO devem derrubar o teste. Adicione trechos de mensagens conhecidas e inofensivas.
// Cada ocorrência ignorada fica registrada em cypress/_debug/excecoes-suprimidas.log.
const ERROS_IGNORADOS = [
  // "ResizeObserver loop limit exceeded",
];

Cypress.on("uncaught:exception", (err) => {
  if (!ERROS_IGNORADOS.some((trecho) => err.message.includes(trecho))) return;

  const teste = (Cypress.currentTest && Cypress.currentTest.title) || "desconhecido";
  cy.writeFile(
    "cypress/_debug/excecoes-suprimidas.log",
    `${new Date().toISOString()} | ${Cypress.spec.name} | ${teste} | ${err.message}\n`,
    { flag: "a+", log: false },
  );
  return false;
});

// Ao falhar, grava o HTML da página em cypress/_debug/falhas/ (complementa o screenshot).
afterEach(function () {
  if (this.currentTest && this.currentTest.state === "failed") {
    const spec = Cypress.spec.name.replace(/[\\/]/g, "_");
    const teste = this.currentTest.fullTitle().replace(/[^a-z0-9]+/gi, "_");

    cy.document({ log: false }).then((doc) => {
      cy.writeFile(`cypress/_debug/falhas/${spec}__${teste}.html`, doc.body.innerHTML, { log: false });
    });
  }
});
