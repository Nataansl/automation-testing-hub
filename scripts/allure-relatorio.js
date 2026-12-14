#!/usr/bin/env node

// Gera o relatório HTML do Allure a partir de cypress/reports/historico/<execução>/allure-results.
// Uso: `npm run allure:gerar` (última execução) ou `npm run allure:gerar -- 2` (junta as 2 últimas).
// `npm run allure:abrir` gera e serve em http://127.0.0.1 (o index.html não abre direto do disco).
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const RAIZ = path.join(__dirname, "..");
const HISTORICO = path.join(RAIZ, "cypress", "reports", "historico");
const CLI = path.join(RAIZ, "node_modules", "allure", "cli.js");
const quantidade = Number(process.argv.find((a) => /^\d+$/.test(a))) || 1;
const abrir = process.argv.includes("--abrir");

const execucoes = fs.existsSync(HISTORICO)
  ? fs
      .readdirSync(HISTORICO)
      .filter((pasta) => fs.existsSync(path.join(HISTORICO, pasta, "allure-results")))
      .sort()
      .slice(-quantidade)
  : [];

if (!execucoes.length) {
  console.error("Nenhuma execução com allure-results em cypress/reports/historico.");
  process.exit(1);
}

const resultados = execucoes.map((pasta) => path.join(HISTORICO, pasta, "allure-results"));
const saida = path.join(HISTORICO, execucoes.at(-1), "allure-report");

console.log(`Gerando Allure de: ${execucoes.join(", ")}`);
// cwd na raiz: é onde o Allure procura o allurerc.mjs (nome e categorias).
execFileSync(process.execPath, [CLI, "generate", ...resultados, "--output", saida, "--clean"], {
  cwd: RAIZ,
  stdio: "inherit",
});
console.log(`Relatório: ${path.join(saida, "index.html")}`);

if (abrir) {
  // Só na própria máquina (127.0.0.1). Ctrl+C encerra.
  execFileSync(process.execPath, [CLI, "open", "--host", "127.0.0.1"], { cwd: path.dirname(saida), stdio: "inherit" });
}
