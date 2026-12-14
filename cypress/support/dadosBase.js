/**
 * Registros com NOME FIXO que os testes usam como pré-requisito. Todos começam com "E2E" para ficar claro
 * que pertencem à automação. O teste funciona igual num ambiente vazio (cria) e num já preenchido (só usa),
 * via cy.garantirRegistro(). Nome fixo de propósito: nome único a cada execução acumularia lixo no ambiente.
 */
export const DADOS_BASE = {
  categoria: "E2E Categoria",
};
