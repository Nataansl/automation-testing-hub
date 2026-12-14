const { defineConfig } = require("cypress");
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const { allureCypress } = require("allure-cypress/reporter");
const { PASTA_EXECUCAO } = require("./scripts/historico-execucao");
const { compararVisual } = require("./cypress/plugins/regressaoVisual");

// Ambiente ativo: definido no comando (ENV=dev|prod) ou no .env.
const ENV = process.env.ENV || "dev";

// URLs e credenciais vêm do .env (veja .env.example). Nada de endereço ou senha no código.
const urls = {
  dev: process.env.BASE_URL_DEV,
  prod: process.env.BASE_URL_PROD,
};

// Base da API (opcional). Usada pelo login via API (cy.loginApi) e pelo teste de carga.
const apiUrls = {
  dev: process.env.API_URL_DEV,
  prod: process.env.API_URL_PROD,
};

const users = {
  dev: { username: process.env.USER_DEV, password: process.env.PASSWORD_DEV },
  prod: { username: process.env.USER_PROD, password: process.env.PASSWORD_PROD },
};

// Token do login via API guardado em disco e reaproveitado entre specs (menos logins por execução).
const SESSION_CACHE_PATH = path.join(__dirname, "cypress", "_debug", `sessao-${ENV}.json`);

module.exports = defineConfig({
  // Prints e resultados do Allure de cada execução ficam em cypress/reports/historico/<data_hora>/.
  screenshotsFolder: path.join(PASTA_EXECUCAO, "screenshots"),

  viewportWidth: 1280,
  viewportHeight: 858,
  defaultCommandTimeout: 10000,
  chromeWebSecurity: false,
  video: false,

  // Libera memória do browser entre specs (evita acúmulo de RAM na suíte completa).
  numTestsKeptInMemory: 5,
  experimentalMemoryManagement: true,

  e2e: {
    baseUrl: urls[ENV],

    // Specs de diagnóstico são locais: rodar com --spec e --config excludeSpecPattern=[].
    excludeSpecPattern: ["cypress/e2e/_debug/**"],

    setupNodeEvents(on, config) {
      if (!config.baseUrl) {
        throw new Error(`BASE_URL_${ENV.toUpperCase()} não definida. Crie o .env a partir do .env.example.`);
      }

      // Relatório Allure: resultados em <pasta da execução>/allure-results; HTML com `npm run allure:gerar`.
      // O allureCypress registra after:screenshot/after:spec/after:run: não redefinir esses eventos aqui.
      allureCypress(on, config, {
        resultsDir: path.join(PASTA_EXECUCAO, "allure-results"),
        environmentInfo: { Ambiente: ENV, URL: urls[ENV] },
      });

      on("task", {
        // Regressão visual: compara com cypress/visual/referencia (ver cypress/plugins/regressaoVisual.js).
        compararVisual: (args) => compararVisual(args, PASTA_EXECUCAO),

        // Imprime no terminal do `cypress run` (cy.log só aparece no navegador).
        avisoTerminal(mensagem) {
          console.log(`\n${mensagem}\n`);
          return null;
        },

        lerSessaoCache() {
          try {
            return JSON.parse(fs.readFileSync(SESSION_CACHE_PATH, "utf-8"));
          } catch {
            return null;
          }
        },

        salvarSessaoCache(dados) {
          fs.mkdirSync(path.dirname(SESSION_CACHE_PATH), { recursive: true });
          fs.writeFileSync(SESSION_CACHE_PATH, JSON.stringify(dados));
          return null;
        },
      });

      return config;
    },
  },

  // Segurança: Cypress.env() expõe tudo no navegador; credenciais só com cy.env(["username", "password"]).
  allowCypressEnv: false,

  // Segredos (credenciais): lidos só com cy.env([...]).
  env: {
    ...users[ENV],
  },

  // Configuração pública (nunca segredos): lida com Cypress.expose("chave").
  expose: {
    ENV,
    apiUrl: apiUrls[ENV],
  },
});
