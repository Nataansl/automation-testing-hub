/**
 * Registro único dos bugs da APLICAÇÃO (não do teste) que já foram reportados.
 *
 * Enquanto o bug existir, o teste afetado falha DE PROPÓSITO com a mensagem de mensagemBug().
 * O Allure (categorias em allurerc.mjs) usa PREFIXO_BUG para separar "bug conhecido" de "falha nova",
 * e o `npm run allure:checar` só reprova o CI com falha nova.
 *
 * Quando o bug for corrigido, o teste volta a passar sozinho: apague a entrada daqui e o uso no spec.
 *
 * Uso no spec:
 *   cy.wrap(status).should("eq", 200, mensagemBug("EXEMPLO_SALVAR_500", `status ${status}`));
 */
export const PREFIXO_BUG = "BUG CONHECIDO";

export const BUGS_CONHECIDOS = {
  EXEMPLO_SALVAR_500: {
    ticket: null, // link/número do ticket no seu gerenciador de tarefas
    desde: "01/01/2026",
    descricao: "salvar registro sem descrição retorna HTTP 500 em vez de 400",
  },
};

export function mensagemBug(id, detalhe) {
  const bug = BUGS_CONHECIDOS[id];
  if (!bug) throw new Error(`bugsConhecidos: id "${id}" não está registrado.`);

  const ticket = bug.ticket ? `Ticket ${bug.ticket}` : "ticket aberto";
  return `${PREFIXO_BUG} - ${ticket} (desde ${bug.desde}): ${bug.descricao}${detalhe ? ` — ${detalhe}` : ""}`;
}
