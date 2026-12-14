// Regressão visual: print da tela/elemento comparado com a referência aprovada (cypress/visual/referencia).
// Diferença acima do limite falha com PREFIXO_VISUAL (categoria "Mudança visual" no Allure, não reprova o CI).
// Nova referência: 1ª execução, ou `--expose atualizarVisual=true` depois de uma mudança de layout aprovada.
import { attachment } from "allure-js-commons";

export const PREFIXO_VISUAL = "MUDANÇA VISUAL";
const LIMITE_PERCENTUAL = 0.5; // % de pixels diferentes tolerado (antialiasing de fonte, cursor etc.)

// `alvo`: seletor do elemento (sem ele, a tela visível); `ocultar`: seletores com texto variável (datas, contadores).
Cypress.Commands.add("compararVisual", (nome, { alvo, ocultar = [] } = {}) => {
  let caminho;
  const ESTILO = "regressao-visual-ocultar";

  if (ocultar.length) {
    cy.document({ log: false }).then((doc) => {
      const estilo = doc.createElement("style");
      estilo.id = ESTILO;
      estilo.textContent = `${ocultar.join(", ")} { color: transparent !important; caret-color: transparent !important; }`;
      doc.head.appendChild(estilo);
    });
  }

  const opcoes = { overwrite: true, onAfterScreenshot: (_el, props) => (caminho = props.path) };
  if (alvo) cy.get(alvo).should("be.visible").screenshot(`visual/${nome}`, opcoes);
  else cy.screenshot(`visual/${nome}`, { ...opcoes, capture: "viewport" });
  cy.document({ log: false }).then((doc) => doc.getElementById(ESTILO)?.remove());

  cy.then(() =>
    cy.task("compararVisual", {
      nome,
      atual: caminho,
      atualizar: String(Cypress.expose("atualizarVisual")) === "true",
    }),
  ).then((r) => {
    if (r.novaReferencia) {
      cy.log(`Referência visual criada: ${nome} (revise e faça commit de cypress/visual/referencia)`);
      return;
    }
    if (r.diferenca) {
      cy.readFile(r.diferenca, "base64", { log: false }).then((b64) =>
        attachment(`Diferença visual - ${nome}`, b64, { contentType: "image/png", encoding: "base64" }),
      );
    }
    cy.then(() => {
      const motivo = r.motivo ?? `${r.percentual}% dos pixels diferentes (limite ${LIMITE_PERCENTUAL}%)`;
      expect(r.percentual, `${PREFIXO_VISUAL} - ${nome}: ${motivo}`).to.be.at.most(LIMITE_PERCENTUAL);
    });
  });
});
