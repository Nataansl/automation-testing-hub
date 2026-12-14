import Exemplo from "../../pages/auth/exemplo";

// Modelo de spec CRUD: descreve O QUE é testado (padrão AAA). Copie e adapte para cada módulo.
// Os testes dependem da ordem (criar → editar → excluir) e usam o mesmo registro.
describe("Exemplo - CRUD", () => {
  let dados;

  before(() => {
    cy.fixture("exemplo").then((fixture) => {
      dados = fixture.registro;
    });
  });

  beforeEach(() => {
    // Arrange: sessão restaurada pelo cy.session (login real só na 1ª vez).
    cy.login();
    Exemplo.acessarModulo();
  });

  it("Criar registro", () => {
    // Act
    Exemplo.novoRegistro(dados.descricao);

    // Assert
    Exemplo.validarRegistroNaTabela(dados.descricao);
  });

  it("Editar registro", () => {
    // Act
    Exemplo.editarRegistro(dados.descricao, dados.descricaoEditada);

    // Assert
    Exemplo.validarRegistroNaTabela(dados.descricaoEditada);
  });

  it("Excluir registro", () => {
    // Act
    Exemplo.excluirRegistro(dados.descricaoEditada);

    // Assert
    Exemplo.validarRegistroAusente(dados.descricaoEditada);
  });
});
