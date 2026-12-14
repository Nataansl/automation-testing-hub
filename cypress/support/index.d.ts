// Tipos dos comandos customizados (cypress/support/*.js): só para autocompletar no editor.
/// <reference types="cypress" />

declare namespace Cypress {
  interface Chainable {
    /** Login pela tela com cy.session (sessão reaproveitada entre testes e specs). */
    login(): Chainable<void>;
    /** Login via API com token em cache no disco. */
    loginApi(): Chainable<void>;
    /** Navega para a rota via callback, só se ainda não estiver nela. */
    irPara(rota: string, aoNavegar: () => void): Chainable<void>;
    /** Intercepta uma chamada de API com alias. */
    interceptarApi(metodo: string, alias: string, url: string): Chainable<void>;
    /** Espera a chamada interceptada e confere o status HTTP. */
    aguardarApi(alias: string, statusEsperado?: number | number[], timeout?: number): Chainable<any>;
    /** Escuta a próxima gravação na API (chamar antes do clique de salvar). */
    escutarGravacao(): Chainable<void>;
    /** Confere que a gravação escutada foi aceita (status < 400). */
    verificarGravacao(): Chainable<void>;
    /** Limpa e digita no campo (substitui `.clear().type()`). */
    preencher(texto: string, opcoes?: Partial<TypeOptions>): Chainable<void>;
    /** Seleciona a opção pelo texto exato. */
    selecionarOpcao(texto: string, opcoes?: { seletor?: string; timeout?: number }): Chainable<any>;
    /** Garante que o registro exista na listagem; chama `criar()` se não existir. */
    garantirRegistro(nome: string, criar: () => void, opcoes?: { linha?: string }): Chainable<void>;
    /** Grava arquivo em cypress/_debug/ só com --expose diagnostico=true. */
    registrarDiagnostico(caminho: string, dados: unknown): Chainable<void>;
    /** Roda o axe-core (WCAG A/AA) na tela atual; só relatório (anexo no Allure). */
    verificarAcessibilidade(tela: string): Chainable<void>;
    /** Compara o print com cypress/visual/referencia/<nome>.png. */
    compararVisual(nome: string, opcoes?: { alvo?: string; ocultar?: string[] }): Chainable<void>;
  }
}
