#!/usr/bin/env node

// Suíte completa em 2 etapas: 1) login.cy.js sozinho (único que usa a tela de login);
// 2) os demais specs num único `cypress run`, reaproveitando a sessão (cy.session) — mínimo de logins.
// PAUSA_LOGIN_SEGUNDOS (opcional): pausa entre as etapas, útil se o backend limita logins por minuto.
const path = require("path");
const { listarSpecs, pausaComContagem, rodarCypress } = require("./suite-comum");

const specs = listarSpecs();
const specsLogin = specs.filter((s) => path.basename(s) === "login.cy.js");
const specsModulos = specs.filter((s) => !specsLogin.includes(s));
const falhas = [];

console.log(`\n=== Etapa 1/2: login (${specsLogin.length} spec) ===`);
if (specsLogin.length && !rodarCypress(specsLogin)) falhas.push("Etapa 1 (login)");

pausaComContagem(Number(process.env.PAUSA_LOGIN_SEGUNDOS) || 0, "Etapa 2/2 (módulos)");

console.log(`\n=== Etapa 2/2: ${specsModulos.length} specs de módulo ===`);
if (specsModulos.length && !rodarCypress(specsModulos)) falhas.push("Etapa 2 (módulos)");

console.log("\n=== Suíte concluída ===");
console.log(falhas.length ? `Etapas com falha: ${falhas.join(", ")}` : "Todas as etapas passaram.");
process.exit(falhas.length ? 1 : 0);
