export type ThemeMode = 'light' | 'dark';

export type ProjectStatus = 'implemented' | 'planned';

export interface ProjectEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  summary: string;
}

export interface JavaProject {
  id: string;
  name: string;
  subtitle: string;
  status: ProjectStatus;
  stack: string[];
  category: string;
  focus: string;
  apiVersion: string;
  summary: string;
  capabilities: string[];
  endpoints: ProjectEndpoint[];
  repoFilesCount: number;
}

export const JAVA_PROJECTS: JavaProject[] = [
  {
    id: 'pulsepay',
    name: 'PulsePay',
    subtitle: 'Carteira Digital e Transferências P2P',
    status: 'implemented',
    stack: ['Java 21', 'Spring Boot 4.2', 'PostgreSQL', 'Flyway', 'OpenAPI', 'JUnit 5'],
    category: 'Pagamentos & Fintech',
    focus: 'Consistência e Concorrência',
    apiVersion: 'v1',
    summary:
      'API REST de pagamentos entre usuários comuns e lojistas com controle de saldo via BigDecimal, lock otimista (@Version), chave de idempotência, Swagger UI e tratamento global com ProblemDetail.',
    capabilities: [
      'Precisão monetária com NUMERIC(19,2) no PostgreSQL e BigDecimal no domínio.',
      'Prevenção de condição de corrida usando @Version para Lock Otimista.',
      'Chave de idempotência no header Idempotency-Key evitando débitos duplicados.',
      'Documentação OpenAPI interativa via Swagger UI (/swagger-ui.html) e migrations Flyway.'
    ],
    endpoints: [
      { method: 'POST', path: '/api/v1/users', summary: 'Cadastra usuário comum ou lojista com validação de CPF/CNPJ' },
      { method: 'GET', path: '/api/v1/users/{id}', summary: 'Consulta dados da conta e saldo atualizado' },
      { method: 'POST', path: '/api/v1/transfers', summary: 'Executa transferência atômica com suporte a Idempotency-Key' },
      { method: 'GET', path: '/api/v1/transfers/user/{userId}', summary: 'Lista extrato paginado e ordenado por data' }
    ],
    repoFilesCount: 23
  },
  {
    id: 'urlpulse',
    name: 'UrlPulse',
    subtitle: 'Encurtador de URLs com Cache e Métricas',
    status: 'planned',
    stack: ['Java 21', 'Spring Boot 4', 'Redis', 'PostgreSQL', 'OpenAPI'],
    category: 'Infraestrutura Web',
    focus: 'Performance e Cache',
    apiVersion: 'v1-spec',
    summary:
      'Serviço de encurtamento de links de baixa latência usando Redis como camada de leitura rápida, rate limiting por IP e contagem assíncrona de acessos.',
    capabilities: [
      'Estratégia Cache-Aside com TTL configurável no Redis para redirecionamentos rápidos.',
      'Geração determinística de códigos curtos em Base62 sem colisão.',
      'Documentação automática de endpoints com Springdoc OpenAPI.'
    ],
    endpoints: [
      { method: 'POST', path: '/api/v1/links', summary: 'Gera URL curta com expiração opcional' },
      { method: 'GET', path: '/{shortCode}', summary: 'Redireciona com status 302 consultando cache Redis' },
      { method: 'GET', path: '/api/v1/links/{shortCode}/stats', summary: 'Retorna total de cliques e histórico diário' }
    ],
    repoFilesCount: 0
  },
  {
    id: 'pricewatch',
    name: 'PriceWatch',
    subtitle: 'Monitor de Preços e Alertas Agendados',
    status: 'planned',
    stack: ['Java 21', 'Virtual Threads', 'Resilience4j', 'Spring Actuator'],
    category: 'Monitoramento',
    focus: 'Integrações e Observabilidade',
    apiVersion: 'v1-spec',
    summary:
      'Serviço com agendamentos periódicos que consulta APIs externas em paralelo usando Virtual Threads do Java 21, aplica Circuit Breaker e expõe métricas.',
    capabilities: [
      'Execução paralela leve com Virtual Threads (Project Loom) do Java 21.',
      'Proteção contra falhas de APIs externas com Circuit Breaker e Retry.',
      'Métricas de saúde expostas via Spring Actuator.'
    ],
    endpoints: [
      { method: 'POST', path: '/api/v1/monitors', summary: 'Cadastra regra de monitoramento e preço alvo' },
      { method: 'GET', path: '/api/v1/monitors', summary: 'Lista monitores ativos com último valor coletado' },
      { method: 'DELETE', path: '/api/v1/monitors/{id}', summary: 'Remove monitoramento agendado' }
    ],
    repoFilesCount: 0
  },
  {
    id: 'reservehub',
    name: 'ReserveHub',
    subtitle: 'API de Agendamento e Reservas sem Conflitos',
    status: 'planned',
    stack: ['Java 21', 'Spring Data JPA', 'PostgreSQL', 'Testcontainers'],
    category: 'Agendamento',
    focus: 'Regras Temporais e SQL',
    apiVersion: 'v1-spec',
    summary:
      'Sistema de reservas de salas e horários garantindo zero sobreposição de janelas de tempo com constraints de exclusão no PostgreSQL e testes reais com Testcontainers.',
    capabilities: [
      'Validação de intervalos de datas com OffsetDateTime em UTC.',
      'Prevenção de agendamentos sobrepostos usando query de conflito e constraint.',
      'Testes de integração rodando contra PostgreSQL real via Testcontainers.'
    ],
    endpoints: [
      { method: 'POST', path: '/api/v1/bookings', summary: 'Cria reserva validando disponibilidade do horário' },
      { method: 'GET', path: '/api/v1/bookings', summary: 'Lista reservas por período e recurso' },
      { method: 'DELETE', path: '/api/v1/bookings/{id}', summary: 'Cancela reserva respeitando antecedência mínima' }
    ],
    repoFilesCount: 0
  }
];

export type StatusFilter = 'all' | ProjectStatus;

export function filterProjects(
  projects: JavaProject[],
  query: string,
  statusFilter: StatusFilter
): JavaProject[] {
  const normalizedQuery = query.trim().toLowerCase();

  return projects.filter((project) => {
    if (statusFilter !== 'all' && project.status !== statusFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchable = [
      project.name,
      project.subtitle,
      project.category,
      project.focus,
      project.summary,
      ...project.stack
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}

export function resolveNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
