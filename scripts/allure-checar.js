#!/usr/bin/env node

// Placar do último relatório Allure por categoria (allurerc.mjs) e status de saída para o CI.
// Falha (exit 1) só com "Falha nova"; bug conhecido não reprova; mudança visual só gera aviso.
// Uso: `npm run allure:checar` depois de `npm run allure:gerar`.
const fs = require("fs");
const path = require("path");

const HISTORICO = path.join(__dirname, "..", "cypress", "reports", "historico");
const FALHA_NOVA = "Falha nova (investigar)";
const MUDANCA_VISUAL = "Mudança visual (revisar)";

const ultima = fs.existsSync(HISTORICO)
  ? fs
      .readdirSync(HISTORICO)
      .filter((pasta) => fs.existsSync(path.join(HISTORICO, pasta, "allure-results")))
      .sort()
      .at(-1)
  : undefined;
const pasta = ultima && path.join(HISTORICO, ultima, "allure-report", "data", "test-results");

if (!pasta || !fs.existsSync(pasta)) {
  console.error(`Execução ${ultima ?? "(nenhuma)"} sem allure-report. Rode \`npm run allure:gerar\` antes.`);
  process.exit(1);
}

const testes = fs
  .readdirSync(pasta)
  .filter((a) => a.endsWith(".json"))
  .map((a) => JSON.parse(fs.readFileSync(path.join(pasta, a), "utf8")));

const porStatus = {};
const porCategoria = {};
testes.forEach((t) => {
  porStatus[t.status] = (porStatus[t.status] || 0) + 1;
  (t.categories || []).forEach(({ name }) => (porCategoria[name] ||= []).push(t.fullName || t.name));
});

console.log(`Relatório: ${ultima} · ${testes.length} testes · ${JSON.stringify(porStatus)}`);
Object.entries(porCategoria).forEach(([nome, lista]) => console.log(`- ${nome}: ${lista.length}`));

// No GitHub Actions vira anotação (::warning:: / ::error::) na tela do job.
const anotar = (tipo, nome) =>
  (porCategoria[nome] || []).forEach((t) =>
    console.log(process.env.GITHUB_ACTIONS ? `::${tipo}::${nome}: ${t}` : `  ${t}`),
  );
anotar("warning", MUDANCA_VISUAL);
anotar("error", FALHA_NOVA);

process.exit(porCategoria[FALHA_NOVA]?.length ? 1 : 0);
