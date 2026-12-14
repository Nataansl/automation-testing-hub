# CI da suíte E2E – GitHub Actions com runner próprio

Workflow: `.github/workflows/e2e.yml`. Roda a suíte no ambiente DEV de segunda a sexta às 02:00 (Brasília) e também sob demanda (_Actions > E2E (DEV) > Run workflow_).

O job usa um **runner próprio (self-hosted)**: a máquina de QA ou uma VM no seu provedor de nuvem. Assim o relatório Allure fica no disco dessa máquina e o histórico se mantém entre as execuções.

## 1. Pré-requisitos da máquina

- Node.js 22.18+ e Google Chrome.
- Máquina ligada e sem suspensão no horário agendado.

## 2. Registrar o runner

1. No GitHub: _Settings > Actions > Runners > New self-hosted runner_ e escolha o sistema operacional. A página mostra os comandos de download e o token de registro (expira em 1 hora; não salve em arquivo).
2. Rode os comandos numa pasta fora do projeto (ex.: `C:\actions-runner`). No `config`:
   - **labels**: `e2e` (o rótulo `self-hosted` é automático);
   - no Windows, **run as service** com a sua conta de usuário (a NETWORK SERVICE não abre o Chrome direito).
3. Confira em _Settings > Actions > Runners_ que o runner aparece como **Idle**.

## 3. Credenciais da conta de teste

_Settings > Secrets and variables > Actions > New repository secret_:

| Secret         | Valor                        |
| -------------- | ---------------------------- |
| `BASE_URL_DEV` | URL raiz da aplicação em DEV |
| `API_URL_DEV`  | URL da API em DEV (opcional) |
| `USER_DEV`     | usuário da conta de teste    |
| `PASSWORD_DEV` | senha da conta de teste      |

O `.env` local não é usado pelo runner.

## 4. Resultado de cada execução

- **Status do job**: só fica vermelho com falha na categoria **Falha nova (investigar)**. Bug conhecido não reprova; mudança visual aparece como aviso na tela do job.
- **Relatório**: na pasta de trabalho do runner, em `cypress/reports/historico/<data_hora>/allure-report`. Para abrir, rode `npm run allure:abrir` nessa pasta do projeto.

## Regras

- Não rode a suíte manualmente com a mesma conta no horário agendado.
- Para enviar o relatório a um bucket/armazenamento, adicione um passo após "Relatório Allure" usando autenticação sem chave fixa (OIDC / Workload Identity Federation).
