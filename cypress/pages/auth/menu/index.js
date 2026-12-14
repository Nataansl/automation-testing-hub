// Page Object do menu de navegação: abre os módulos pelo menu, como o usuário faria.
// TODO: ajuste os seletores do seu menu.
const el = {
  menu: "[data-cy='menu']",
  item: "[data-cy='menu'] a",
  grupo: "[data-cy='menu-grupo']",
};

class Menu {
  // Abre um módulo direto pelo item do menu e confere a rota pelo href do link.
  abrirModulo(nome) {
    cy.get(el.menu, { timeout: 20000 }).should("be.visible");
    cy.contains(el.item, nome)
      .invoke("attr", "href")
      .then((href) => {
        cy.irPara(href, () => cy.contains(el.item, nome).click());
      });
  }

  // Abre um módulo dentro de um grupo colapsável (expande o grupo antes).
  abrirModuloDentroDoGrupo(grupo, nome) {
    cy.contains(el.grupo, grupo).then(($grupo) => {
      if ($grupo.attr("aria-expanded") !== "true") cy.wrap($grupo).click();
    });
    this.abrirModulo(nome);
  }
}

export default new Menu();
