// Configuração do Allure 3 (lida por `npm run allure:gerar`, que roda na raiz do projeto).
// Categorias separam "falhou por bug já reportado" de "quebrou algo novo". A primeira regra que casar vence.
// Os prefixos são os mesmos de cypress/support/bugsConhecidos.js e cypress/support/regressaoVisual.js.
const mensagem = (d) => `${d.message ?? ""}\n${d.trace ?? ""}`;

export default {
  name: "Automation Testing Hub - E2E",
  categories: [
    {
      name: "Bug conhecido (já reportado)",
      matchers: [(d) => mensagem(d).includes("BUG CONHECIDO")],
    },
    {
      name: "Mudança visual (revisar)",
      matchers: [(d) => mensagem(d).includes("MUDANÇA VISUAL")],
    },
    {
      name: "Falha nova (investigar)",
      matchers: [(d) => ["failed", "broken"].includes(d.status)],
    },
  ],
};
