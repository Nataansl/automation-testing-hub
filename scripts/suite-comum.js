// Partes comuns do runner da suíte: lista de specs, pausa e chamada do `cypress run`.
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// O terminal integrado do VS Code exporta ELECTRON_RUN_AS_NODE: com ela o Cypress recusa as próprias flags.
delete process.env.ELECTRON_RUN_AS_NODE;

const PASTA_E2E = path.join(__dirname, "..", "cypress", "e2e");

// Todos os *.cy.js de cypress/e2e (menos _debug), em ordem alfabética, com caminho relativo à raiz.
function listarSpecs(pasta = PASTA_E2E) {
  return fs
    .readdirSync(pasta, { withFileTypes: true })
    .flatMap((item) => {
      const caminho = path.join(pasta, item.name);
      if (item.isDirectory()) return item.name === "_debug" ? [] : listarSpecs(caminho);
      return item.name.endsWith(".cy.js") ? [caminho] : [];
    })
    .map((c) => path.relative(path.join(__dirname, ".."), c).replace(/\\/g, "/"))
    .sort();
}

function sleepSync(segundos) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, segundos * 1000);
}

// Pausa com contagem regressiva, para deixar claro que a suíte está parada de propósito.
function pausaComContagem(segundos, proximo) {
  if (segundos <= 0) return;
  const passo = 15;
  console.log(`\n⏸  PAUSA de ${segundos}s antes de: ${proximo}.`);
  for (let restante = segundos; restante > 0; restante -= passo) {
    console.log(`   ... retomando em ${restante}s`);
    sleepSync(Math.min(passo, restante));
  }
  console.log("▶  Pausa concluída.");
}

// Roda os specs num único `cypress run`; retorna false se algum teste falhou.
function rodarCypress(specs) {
  const cmd = `npx cross-env CYPRESS_CACHE_FOLDER=./cypress-cache cypress run --browser chrome --spec "${specs.join(",")}"`;
  try {
    execSync(cmd, { stdio: "inherit" });
    return true;
  } catch {
    return false;
  }
}

module.exports = { listarSpecs, pausaComContagem, rodarCypress };
