# PulsePay — API de Carteira Digital P2P & Painel Interativo

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.0-6DB33F?style=flat&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat&logo=postgresql&logoColor=white)
![Flyway](https://img.shields.io/badge/Flyway-Migrations-CC0200?style=flat&logo=flyway&logoColor=white)
![JUnit 5](https://img.shields.io/badge/Tests-JUnit%205%20%2B%20Mockito-25A162?style=flat)
![React](https://img.shields.io/badge/Painel%20%26%20Simulador-React%20%2B%20Tailwind%20CSS-0EA5E9?style=flat&logo=react&logoColor=white)

API REST desenvolvida com **Java 21** e **Spring Boot 4** para gerenciamento de carteiras digitais e transferências financeiras P2P entre usuários comuns (`COMMON`) e lojistas (`MERCHANT`), acompanhada do painel web **JavaForge** com documentação interativa e **Simulador da API** em tempo real.

---

## Sumário

* [Arquitetura e Fluxo de Transferência](#arquitetura-e-fluxo-de-transferência)
* [Recursos e Garantias da API](#recursos-e-garantias-da-api)
* [Painel Interativo e Simulador da API (JavaForge)](#painel-interativo-e-simulador-da-api-javaforge)
* [Endpoints e Contratos HTTP](#endpoints-e-contratos-http)
* [Como Executar Localmente](#como-executar-localmente)

---

## Arquitetura e Fluxo de Transferência

```mermaid
flowchart LR
    Client[Cliente HTTP / Postman / Simulador] --> Controller[Controllers REST]
    Controller --> Handler["GlobalExceptionHandler (RFC 9457)"]
    Controller --> Service["Services (@Transactional)"]
    Service --> Domain["Entidades JPA (@Version)"]
    Service --> Repo[Repositories Spring Data]
    Repo --> DB[(PostgreSQL 16 + Flyway)]
```

### Fluxo de Idempotência e Consistência (`POST /api/v1/transfers`)

```mermaid
sequenceDiagram
    actor C as Cliente
    participant API as TransferController
    participant Svc as TransferService
    participant DB as PostgreSQL

    C->>API: POST /api/v1/transfers (Header: Idempotency-Key)
    API->>Svc: transfer(request, idempotencyKey)
    Svc->>DB: Busca transação por idempotencyKey
    alt Chave já processada
        DB-->>Svc: Transação existente
        Svc-->>C: 201 Created (sem novo débito)
    else Nova transferência
        Svc->>DB: Busca Pagador e Recebedor
        Svc->>Svc: Valida tipo COMMON, saldo e pagador != recebedor
        Svc->>DB: Debita/Credita (@Version) + Salva Transação
        DB-->>Svc: Commit atômico
        Svc-->>C: 201 Created (TransferResponse)
    end
```

---

## Recursos e Garantias da API

| Pilar | Implementação | Benefício em Produção |
| :--- | :--- | :--- |
| **Precisão Financeira** | `BigDecimal` no Java + `NUMERIC(19,2)` no SQL | Elimina erros de arredondamento de ponto flutuante (`double`/`float`) |
| **Concorrência** | Lock Otimista com `@Version` na entidade `User` | Impede condição de corrida no saldo em requisições simultâneas (`409 Conflict`) |
| **Idempotência** | Header `Idempotency-Key` com índice único no banco | Evita cobrança duplicada em retentativas de rede |
| **Schema Seguro** | Migrations com **Flyway** (`V1__create_initial_tables.sql`) + `ddl-auto: validate` | Garante controle versionado de tabelas e constraints `CHECK` no PostgreSQL |
| **Tratamento de Erros** | `@RestControllerAdvice` com `ProblemDetail` (RFC 9457) | Respostas padronizadas (`400`, `404`, `409`, `422`) sem expor *stack traces* |
| **Contratos Imutáveis** | Java `record` + Jakarta Validation (`@Valid`) | Separa o contrato REST das entidades JPA e valida entradas na borda |
| **Qualidade & CI** | Testes unitários (JUnit 5 + Mockito + AssertJ) + GitHub Actions | Valida regras de negócio automaticamente a cada push/PR na `main` |

---

## Painel Interativo e Simulador da API (JavaForge)

Além do backend Java, este repositório inclui uma interface web em **React + TypeScript + Tailwind CSS** projetada para explorar a arquitetura do projeto e **testar as regras de negócio da PulsePay sem precisar subir o banco de dados**:

* **Alternância de Tema (Claro / Escuro):** Botão acessível com persistência em `localStorage`.
* **Testar API (Simulador):**
  * Formulário de **Transferência P2P** (`POST /api/v1/transfers`) com envio de `Idempotency-Key` para testar replay idempotente na prática.
  * Formulário de **Cadastro de Usuário** (`POST /api/v1/users`) validando CPF/CNPJ (`11` ou `14` dígitos), e-mail e bloqueio de duplicidade (`409 Conflict`).
  * **Atalhos de Cenários Rápidos:** Botões de 1 clique para demonstrar transferência válida (`201`), replay idempotente, erro de lojista (`422`), saldo insuficiente (`422`) e conflito de concorrência `@Version` (`409`).
  * **Visualizador de Resposta HTTP:** Exibe status (`201`, `400`, `404`, `422`, `409`) e payload JSON / `ProblemDetail` em tempo real.
  * **Tabela de Contas & Extrato em Memória:** Atualiza saldos e `@Version` (`v0`, `v1`, ...) instantaneamente após cada operação.
* **Catálogo de Especificações:** Visão geral e contratos REST dos serviços (`PulsePay`, `UrlPulse`, `PriceWatch`, `ReserveHub`).

---

## Endpoints e Contratos HTTP

| Método | Rota | Descrição | Status Principais |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/users` | Cadastra usuário `COMMON` ou `MERCHANT` | `201`, `400`, `409` |
| `GET` | `/api/v1/users/{id}` | Consulta dados cadastrais e saldo atual | `200`, `404` |
| `POST` | `/api/v1/transfers` | Executa transferência atômica com `Idempotency-Key` | `201`, `400`, `404`, `409`, `422` |
| `GET` | `/api/v1/transfers/user/{userId}` | Extrato paginado (`?page=0&size=10`) ordenado por data | `200`, `404` |

### Exemplo de Erro Padronizado (`422 Unprocessable Entity` — RFC 9457)

```json
{
  "type": "about:blank",
  "title": "Unprocessable Entity",
  "status": 422,
  "detail": "Lojistas não podem realizar transferências.",
  "instance": "/api/v1/transfers"
}
```

---

## Como Executar Localmente

### 1. Backend Java (Spring Boot + PostgreSQL)

**Pré-requisitos:** Java 21+, Maven 3.9+ e Docker Compose.

```bash
# 1. Subir o banco PostgreSQL 16
docker compose up -d

# 2. Executar os testes unitários (JUnit 5 + Mockito)
mvn test

# 3. Iniciar a API na porta 8080 (o Flyway aplicará a migration V1 automaticamente)
mvn spring-boot:run
```

Com a API rodando, acesse a documentação interativa **Swagger UI** em `http://localhost:8080/swagger-ui.html`.

#### Testando via `curl`

```bash
# Criar usuário comum com saldo inicial de R$ 500,00
curl -X POST http://localhost:8080/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Ana Silva",
    "document": "12345678901",
    "email": "ana@email.com",
    "userType": "COMMON",
    "initialBalance": 500.00
  }'

# Transferência com chave de idempotência
curl -X POST http://localhost:8080/api/v1/transfers \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: req-001" \
  -d '{
    "payerId": "UUID_PAGADOR",
    "payeeId": "UUID_RECEBEDOR",
    "amount": 150.00
  }'
```

### 2. Painel Web & Simulador Interativo (JavaForge)

**Pré-requisitos:** Node.js 20+.

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` e clique na aba **Testar API (Simulador)**.
