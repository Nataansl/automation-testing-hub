import { elements as el } from "./elements";

// Page Object do módulo de exemplo: descreve COMO interagir com a tela.
class Exemplo {
  acessarModulo() {
    cy.visit(el.rota);
    cy.get(el.botaoNovo, { timeout: 15000 }).should("be.visible");
  }

  abrirFormularioNovo() {
    cy.get(el.botaoNovo).click();
    cy.get(el.formulario).should("be.visible");
  }

  novoRegistro(descricao) {
    this.abrirFormularioNovo();
    cy.get(el.inputDescricao).type(descricao);
    this.salvar();
  }

  editarRegistro(descricaoAtual, novaDescricao) {
    cy.contains(el.linhaTabela, descricaoAtual).find(el.botaoEditar).click();
    cy.get(el.inputDescricao).preencher(novaDescricao);
    this.salvar();
  }

  excluirRegistro(descricao) {
    cy.contains(el.linhaTabela, descricao).find(el.botaoExcluir).click();
    cy.escutarGravacao();
    cy.get(el.botaoConfirmar).should("not.be.disabled").click();
    cy.verificarGravacao();
  }

  // Salva e confere que a API aceitou a gravação (sem espera fixa).
  salvar() {
    cy.escutarGravacao();
    cy.get(el.botaoSalvar).should("not.be.disabled").click();
    cy.verificarGravacao();
  }

  cancelar() {
    cy.get(el.botaoCancelar).click();
    cy.get(el.formulario).should("not.exist");
  }

  pesquisar(texto) {
    cy.get(el.inputPesquisar).preencher(texto);
  }

  validarRegistroNaTabela(descricao) {
    cy.contains(el.linhaTabela, descricao, { timeout: 10000 }).should("be.visible");
  }

  validarRegistroAusente(descricao) {
    cy.contains(el.linhaTabela, descricao).should("not.exist");
  }
}

export default new Exemplo();
