// Histórico de execuções: prints e allure-results em cypress/reports/historico/<AAAA-MM-DD_HH-mm-ss>/.
// Relatório HTML: `npm run allure:gerar` (allure-report/ na mesma pasta).
const path = require("path");

const REPORTS_DIR = path.join(__dirname, "..", "cypress", "reports");

function carimboDeData(data = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}_${p(data.getHours())}-${p(data.getMinutes())}-${p(data.getSeconds())}`;
}

// O cypress.config.js é carregado uma vez por `cypress run`: todos os specs da execução caem na mesma pasta.
const PASTA_EXECUCAO = path.join(REPORTS_DIR, "historico", carimboDeData());

module.exports = { PASTA_EXECUCAO, carimboDeData };
