# PulsePay — API de Carteira Digital e Transferências P2P

API REST desenvolvida com **Java 21** e **Spring Boot 4** para gerenciamento de contas digitais e transferências financeiras entre usuários com foco em consistência de dados, controle de concorrência e boas práticas de engenharia backend.

## Arquitetura e Decisões Técnicas

```mermaid
flowchart LR
    Client[Cliente HTTP] --> Controller[Controllers REST]
    Controller --> Service[Services @Transactional]
    Service --> Domain[Entidades JPA + @Version]
    Service --> Repo[Repositories Spring Data]
    Repo --> DB[(PostgreSQL 16)]
```

* **Precisão Financeira (`BigDecimal` + `NUMERIC(19,2)`):** Evita erros de arredondamento de ponto flutuante (`double`/`float`).
* **Controle de Concorrência (Lock Otimista com `@Version`):** Impede condições de corrida caso duas requisições tentem debitar o mesmo saldo simultaneamente, retornando HTTP `409 Conflict`.
* **Idempotência (`Idempotency-Key`):** Evita duplicidade de cobrança em retentativas de rede devolvendo a transação já processada.
* **Migrations Versionadas (Flyway):** `hibernate.ddl-auto=validate` garante que o schema SQL seja governado exclusivamente pelas migrations (`V1__create_initial_tables.sql`).
* **Constraints de Integridade no Banco:** Travas `CHECK` impedem saldo negativo, valores zerados/negativos e auto-transferência diretamente no PostgreSQL.
* **Tratamento Global de Erros (RFC 9457):** `@RestControllerAdvice` padronizado com `ProblemDetail` e códigos HTTP semânticos (`400`, `404`, `409`, `422`).

## Tecnologias Utilizadas

* Java 21
* Spring Boot 4.2.0 (Web, Data JPA, Validation, Flyway)
* PostgreSQL 16 + Docker Compose
* JUnit 5, Mockito & AssertJ
* GitHub Actions (CI automático em `mvn test`)

## Como Executar Localmente

### Pré-requisitos
* Java 21+
* Maven 3.9+ (ou Maven Wrapper `./mvnw`)
* Docker & Docker Compose

### 1. Subir o banco PostgreSQL
```bash
docker compose up -d
```

### 2. Executar a aplicação
```bash
mvn spring-boot:run
```
A API estará disponível em `http://localhost:8080`.

### 3. Rodar os testes unitários
```bash
mvn test
```

## Endpoints Principais

### Criar Usuário
`POST /api/v1/users`
```json
{
  "fullName": "Ana Silva",
  "document": "12345678901",
  "email": "ana@email.com",
  "userType": "COMMON",
  "initialBalance": 500.00
}
```

### Consultar Usuário / Saldo
`GET /api/v1/users/{id}`

### Realizar Transferência
`POST /api/v1/transfers`
Header opcional recomendado: `Idempotency-Key: <chave-unica>`
```json
{
  "payerId": "UUID_PAGADOR",
  "payeeId": "UUID_RECEBEDOR",
  "amount": 150.00
}
```

### Consultar Extrato Paginado
`GET /api/v1/transfers/user/{userId}?page=0&size=10`
