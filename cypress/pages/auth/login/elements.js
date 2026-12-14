// Seletores e textos da tela de login.
// TODO: ajuste para a sua aplicação (prefira atributos dedicados a teste, ex.: [data-cy="email"]).
export const elements = {
  rota: "/login",

  emailInput: "#email",
  passwordInput: "#password",
  loginButton: "button[type='submit']",

  // Elemento que só existe depois de logar (menu lateral, avatar...). Confirma que o login terminou.
  areaLogada: "[data-cy='menu']",

  mensagemErro: "[data-cy='mensagem-erro']",
};

export const mensagens = {
  credenciaisInvalidas: "Usuário ou senha inválidos",
  emailObrigatorio: "O e-mail é obrigatório",
  senhaObrigatoria: "A senha é obrigatória",
};
