#!/usr/bin/env node

// Teste de carga de LEITURA (só GET) com o JMeter sem interface, contra a API do ambiente DEV.
// Uso: `npm run carga:dev` (5 usuários, rampa 60 s, 5 min) ou com ajustes:
//   npm run carga:dev -- -Jusuarios=10 -Jduracao=600
// O endereço vem só do API_URL_DEV do .env (nunca por parâmetro): a carga não pode atingir produção por engano.
// Saída: performance/resultados/<data_hora>/ (resultados.jtl, relatorio/index.html, jmeter.log), fora do git.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { carimboDeData } = require("./historico-execucao");

const RAIZ = path.join(__dirname, "..");
const PLANO = path.join(RAIZ, "performance", "jmeter", "leitura-dev.jmx");
const JMETER_HOME = process.env.JMETER_HOME;
const JMETER = JMETER_HOME && path.join(JMETER_HOME, "bin", process.platform === "win32" ? "jmeter.bat" : "jmeter");

if (!JMETER || !fs.existsSync(JMETER)) {
  console.error("JMeter não encontrado. Instale o JMeter 5.6+ e defina JMETER_HOME no .env.");
  process.exit(1);
}
if (!process.env.API_URL_DEV) {
  console.error("API_URL_DEV ausente no .env.");
  process.exit(1);
}

// Só ajustes de carga com número. Qualquer outro argumento é recusado (inclusive troca de host).
const PERMITIDOS = /^-J(usuarios|rampa|duracao|limiteMs)=\d+$/;
const ajustes = process.argv.slice(2);
const recusados = ajustes.filter((a) => !PERMITIDOS.test(a));
if (recusados.length) {
  console.error(
    `Argumento(s) não permitido(s): ${recusados.join(" ")}. Use -Jusuarios, -Jrampa, -Jduracao, -JlimiteMs.`,
  );
  process.exit(1);
}

const api = new URL(process.env.API_URL_DEV);
const saida = path.join(RAIZ, "performance", "resultados", carimboDeData());
fs.mkdirSync(saida, { recursive: true });

console.log(`Carga de leitura em ${api.host} ${ajustes.length ? `(${ajustes.join(" ")})` : "(padrão)"}`);
const r = spawnSync(
  JMETER,
  [
    "-n",
    "-t",
    PLANO,
    "-l",
    path.join(saida, "resultados.jtl"),
    "-j",
    path.join(saida, "jmeter.log"),
    "-e",
    "-o",
    path.join(saida, "relatorio"),
    `-Jprotocolo=${api.protocol.replace(":", "")}`,
    `-Jhost=${api.hostname}`,
    `-Jporta=${api.port}`,
    ...ajustes,
  ],
  { stdio: "inherit", shell: process.platform === "win32" },
);

console.log(`\nRelatório: ${path.join(saida, "relatorio", "index.html")}`);
process.exit(r.status ?? 1);
