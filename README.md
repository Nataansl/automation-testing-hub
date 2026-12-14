# automation-testing-hub

Arquitetura de referência para automação de testes **End-to-End com Cypress**, pronta para ser adaptada a qualquer aplicação web.

Traz Page Objects, múltiplos ambientes (dev/prod), credenciais isoladas em `.env`, relatório **Allure** com histórico por execução, testes de **acessibilidade** (WCAG), **regressão visual**, **dados fictícios** (Faker) e **teste de carga** com JMeter.

O objetivo é ser um **ponto de partida padronizado**: aponte a URL e as credenciais do seu ambiente de teste, ajuste os seletores e comece a escrever cenários.

---

## 📌 Tecnologias

- Cypress 15 · JavaScript / Node.js 22.18+
- Allure Report 3 (`allure-cypress`)
- axe-core (`cypress-axe`) — acessibilidade
- pixelmatch + pngjs — regressão visual
- Faker — dados fictícios
- Testing Library + cypress-real-events
- ESLint + Prettier
- JMeter — carga

---

## 📁 Estrutura do projeto

```
.
├── .env.example                  # Modelo de variáveis (URL, usuário, senha)
├── cypress.config.js             # Configuração central + seleção de ambiente
├── allurerc.mjs                  # Categorias do relatório Allure
├── eslint.config.mjs / .prettierrc.json / jsconfig.json
├── cypress/
│   ├── e2e/                      # Specs (cenários), uma pasta por domínio
│   │   ├── autenticacao/login.cy.js
│   │   ├── exemplo/exemploCrud.cy.js
│   │   ├── navegacao/menu.cy.js
│   │   ├── acessibilidade/acessibilidade.cy.js
│   │   └── regressaoVisual/regressaoVisual.cy.js
│   ├── fixtures/                 # Massa de dados (JSON)
│   ├── pages/auth/<modulo>/      # Page Objects (elements.js = seletores, index.js = ações)
│   │   ├── login/
│   │   ├── menu/
│   │   └── exemplo/              # Modelo de módulo CRUD
│   ├── plugins/
│   │   └── regressaoVisual.js    # Comparação de imagens (lado Node)
│   ├── support/
│   │   ├── e2e.js                # Configuração global (imports, exceções, HTML da falha)
│   │   ├── commands.js           # Comandos customizados (login, navegação, API…)
│   │   ├── acessibilidade.js     # cy.verificarAcessibilidade
│   │   ├── regressaoVisual.js    # cy.compararVisual
│   │   ├── bugsConhecidos.js     # Bugs já reportados (não reprovam o CI)
│   │   ├── dadosBase.js          # Registros fixos usados como pré-requisito
│   │   ├── dadosFake.js          # CPF, CNPJ, nome, e-mail… fictícios (LGPD)
│   │   └── index.d.ts            # Tipos dos comandos (autocompletar)
│   └── visual/referencia/        # Prints aprovados da regressão visual (versionados)
├── scripts/                      # Runner da suíte, Allure e JMeter
├── performance/jmeter/           # Plano de carga
├── docs/                         # Guias (CI)
└── .github/workflows/e2e.yml     # Pipeline GitHub Actions
```

---

## 🏗️ Arquitetura

Cada camada tem uma única responsabilidade:

| Camada                    | Pasta                                       | Responsabilidade                                                                             |
| ------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Configuração**          | `cypress.config.js` + `.env`                | Ambiente ativo, URL, credenciais, relatório e tasks do Node. Nenhum dado sensível no código. |
| **Specs**                 | `cypress/e2e/<dominio>/`                    | **O que** é testado, no padrão AAA (Arrange / Act / Assert). Sem seletores.                  |
| **Page Objects**          | `cypress/pages/auth/<modulo>/`              | **Como** interagir com a tela. `elements.js` guarda seletores; `index.js` expõe as ações.    |
| **Comandos customizados** | `cypress/support/commands.js`               | Ações reutilizáveis: `cy.login`, `cy.irPara`, `cy.escutarGravacao`, `cy.preencher`…          |
| **Dados**                 | `fixtures/`, `dadosFake.js`, `dadosBase.js` | Massa fixa, dados fictícios e registros de pré-requisito.                                    |
| **Qualidade extra**       | `acessibilidade.js`, `regressaoVisual.js`   | WCAG A/AA e comparação visual, anexados no Allure.                                           |
| **Relatórios / CI**       | `scripts/`, `allurerc.mjs`, `.github/`      | Histórico por execução, placar por categoria e execução agendada.                            |

### Fluxo de um teste

```
Spec (e2e/) ──► Page Object (pages/auth/) ──► Seletores (elements.js)
     │                  │
     │                  └──► Comandos customizados (support/)
     │
     └──► Dados ◄── fixtures/ · dadosFake.js          Config ◄── .env
```

Se um seletor mudar na aplicação, a correção é feita **em um único lugar** (`elements.js`).

---

## ⚙️ Instalação

```bash
git clone https://github.com/Nataansl/automation-testing-hub.git
cd automation-testing-hub
npm install
cp .env.example .env   # e preencha
```

| Variável                      | Descrição                                    |
| ----------------------------- | -------------------------------------------- |
| `ENV`                         | Ambiente padrão (`dev` ou `prod`)            |
| `BASE_URL_DEV` / `_PROD`      | URL raiz da aplicação                        |
| `API_URL_DEV` / `_PROD`       | URL da API (opcional: login via API e carga) |
| `USER_DEV` / `PASSWORD_DEV`   | Usuário de teste do dev                      |
| `USER_PROD` / `PASSWORD_PROD` | Usuário de teste do prod                     |
| `JMETER_HOME`                 | Pasta do JMeter (opcional)                   |

> ⚠️ O `.env` está no `.gitignore` e **nunca** deve ser commitado. Use sempre um usuário exclusivo de teste.

As credenciais chegam aos testes só por `cy.env(["username", "password"])` (com `allowCypressEnv: false`); configurações públicas, como a URL da API, por `Cypress.expose("apiUrl")`.

---

## 🧩 Adaptando para a sua aplicação

1. **Login** → `cypress/pages/auth/login/elements.js`: rota, seletores, `areaLogada` e mensagens.
2. **Menu** → `cypress/pages/auth/menu/index.js` e a lista `MODULOS` em `e2e/navegacao/menu.cy.js`.
3. **Novos módulos** → copie `pages/auth/exemplo/` e `e2e/exemplo/`, renomeie e ajuste.
4. **Login via API** (opcional) → constantes no topo de `cy.loginApi` em `support/commands.js`.
5. **Acessibilidade / visual** → listas de telas nos specs de `acessibilidade/` e `regressaoVisual/`.
6. **Carga** → endpoints em `performance/jmeter/leitura-dev.jmx`.

> 💡 Prefira seletores dedicados a teste (`data-cy="..."`) ou Testing Library (`cy.findByRole`).

---

## ▶️ Execução

| Comando                    | Descrição                                                              |
| -------------------------- | ---------------------------------------------------------------------- |
| `npm run cy:open:dev`      | Abre a interface do Cypress em dev                                     |
| `npm run cy:run:dev`       | Executa todos os specs em dev (headless)                               |
| `npm run cy:run:prod`      | Executa em prod                                                        |
| `npm run cy:run:dev:suite` | Suíte em 2 etapas: login sozinho, depois os módulos (mínimo de logins) |
| `npm run lint` / `format`  | ESLint / Prettier                                                      |
| `npm run allure:gerar`     | Gera o HTML do Allure da última execução (`-- 2` junta as 2 últimas)   |
| `npm run allure:abrir`     | Gera e abre em `http://127.0.0.1`                                      |
| `npm run allure:checar`    | Placar por categoria; falha só com "Falha nova"                        |
| `npm run carga:dev`        | Teste de carga de leitura (JMeter) no DEV                              |

Opções úteis no `cypress run` (via `--expose`):

- `fakerSeed=<n>` — repete os mesmos dados fictícios de uma execução que falhou;
- `atualizarVisual=true` — regrava as referências visuais após uma mudança de layout aprovada;
- `diagnostico=true` — liga a gravação de arquivos de investigação em `cypress/_debug/`.

> **Terminal do VS Code:** ele exporta `ELECTRON_RUN_AS_NODE` e o Cypress não abre. Remova antes: `unset ELECTRON_RUN_AS_NODE` (bash) ou `Remove-Item Env:ELECTRON_RUN_AS_NODE` (PowerShell). O `cy:run:dev:suite` já faz isso.

---

## 📊 Relatórios e evidências

Cada `cypress run` grava numa pasta própria, sem apagar as anteriores:

```
cypress/reports/historico/
└── 2026-01-01_10-00-00/
    ├── allure-results/     # resultados brutos
    ├── allure-report/      # HTML (npm run allure:gerar)
    ├── screenshots/        # prints das falhas
    └── visual/             # imagens de diferença da regressão visual
```

Categorias do Allure (`allurerc.mjs`):

- **Bug conhecido (já reportado)** — falhas registradas em `support/bugsConhecidos.js`;
- **Mudança visual (revisar)** — diferença acima do limite na regressão visual;
- **Falha nova (investigar)** — todo o resto; é a única que reprova o CI.

Ao falhar, o HTML da tela também vai para `cypress/_debug/falhas/`.

---

## 🚀 CI/CD

`.github/workflows/e2e.yml` roda a suíte agendada (seg–sex) e sob demanda num runner próprio. Passo a passo em [`docs/ci-github-actions.md`](docs/ci-github-actions.md).

---

## 💡 Boas práticas aplicadas

- Page Object Pattern (seletores separados das ações)
- Padrão AAA nos specs
- Sessão reaproveitada com `cy.session` (menos logins)
- Gravação conferida pela API (`cy.escutarGravacao` / `cy.verificarGravacao`) em vez de esperas fixas
- Dados pessoais sempre fictícios (LGPD) e credenciais fora do código
- Bugs conhecidos separados de falhas novas
- Lint e formatação padronizados

---

## 👨‍💻 Autor

Desenvolvido por Natan — https://github.com/Nataansl
