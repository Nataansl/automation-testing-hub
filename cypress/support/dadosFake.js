// Dados pessoais fictícios (LGPD): nenhum CPF, e-mail ou telefone real fixo no código.
// Semente aleatória por spec, registrada no log; para reproduzir: --expose fakerSeed=<número>.
import { fakerPT_BR as faker } from "@faker-js/faker";

export const SEMENTE_FAKER = Number(Cypress.expose("fakerSeed")) || Math.floor(Math.random() * 1e9);
faker.seed(SEMENTE_FAKER);

const digitos = (n) => Array.from({ length: n }, () => faker.number.int(9));

// Dígito verificador módulo 11 (CPF e CNPJ).
const digitoMod11 = (nums, pesos) => {
  const resto = nums.reduce((acc, n, i) => acc + n * pesos[i], 0) % 11;
  return resto < 2 ? 0 : 11 - resto;
};

// CPF válido, formatado "000.000.000-00".
export function cpf() {
  const base = digitos(9);
  const d1 = digitoMod11(base, [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = digitoMod11([...base, d1], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return [...base, d1, d2].join("").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

// CNPJ válido de matriz (filial "0001"), só dígitos.
export function cnpj() {
  const base = [...digitos(8), 0, 0, 0, 1];
  const d1 = digitoMod11(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = digitoMod11([...base, d1], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return [...base, d1, d2].join("");
}

// Só letras e espaço: evita apóstrofo/hífen em campos de busca.
export const nomePessoa = () => `${faker.person.firstName()} ${faker.person.lastName()}`.replace(/[^\p{L} ]/gu, "");

// Domínio reservado example.com: nunca entrega e-mail a ninguém.
export const email = () => `teste.${faker.string.alphanumeric(10).toLowerCase()}@example.com`;

// Celular sem máscara (DDD + 9 + 8 dígitos).
export const telefone = () => `119${faker.string.numeric(8)}`;

export const textoCurto = () => `E2E ${faker.commerce.productName()}`;

export const senhaInvalida = () => faker.internet.password({ length: 12 });
