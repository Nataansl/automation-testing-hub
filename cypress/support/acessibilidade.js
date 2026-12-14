// Acessibilidade: axe-core com as regras WCAG 2.0/2.1 nível A e AA.
// Só relatório: as violações viram anexo JSON no Allure e resumo no terminal; o teste não falha por elas.
// LGPD: o anexo guarda só regra, impacto e seletores, nunca o HTML (pode conter dados pessoais).
import "cypress-axe";
import { attachment } from "allure-js-commons";
import ptBR from "axe-core/locales/pt_BR.json";

const NIVEIS_WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

Cypress.Commands.add("verificarAcessibilidade", (tela) => {
  cy.injectAxe();
  cy.window({ log: false })
    .then((win) => {
      win.axe.configure({ locale: ptBR });
      return win.axe.run(win.document, { runOnly: { type: "tag", values: NIVEIS_WCAG }, resultTypes: ["violations"] });
    })
    .then(({ violations }) => {
      const resumo = violations.map((v) => ({
        regra: v.id,
        impacto: v.impact,
        descricao: v.help,
        ocorrencias: v.nodes.length,
        exemplos: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
        ajuda: v.helpUrl,
      }));
      const total = resumo.reduce((soma, v) => soma + v.ocorrencias, 0);

      attachment(`Acessibilidade - ${tela}`, JSON.stringify(resumo, null, 2), "application/json");
      cy.task(
        "avisoTerminal",
        `[acessibilidade] ${tela}: ${resumo.length} regras violadas, ${total} ocorrências` +
          resumo.map((v) => `\n  - ${v.impacto} · ${v.regra} (${v.ocorrencias}): ${v.descricao}`).join(""),
        { log: false },
      );
    });
});
