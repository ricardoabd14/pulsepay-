export type UserType = 'COMMON' | 'MERCHANT';

export interface SimUser {
  id: string;
  fullName: string;
  document: string;
  email: string;
  userType: UserType;
  balance: number;
  version: number;
  createdAt: string;
}

export interface SimTransaction {
  id: string;
  payerId: string;
  payerName: string;
  payeeId: string;
  payeeName: string;
  amount: number;
  idempotencyKey: string | null;
  createdAt: string;
}

export interface SimApiResponse {
  status: number;
  statusText: string;
  endpoint: string;
  idempotentReplay?: boolean;
  body: unknown;
}

export interface SimulatorState {
  users: SimUser[];
  transactions: SimTransaction[];
  seq: number;
}

export interface SimCreateUserInput {
  fullName: string;
  document: string;
  email: string;
  userType: UserType;
  initialBalance: number;
}

export interface SimTransferInput {
  payerId: string;
  payeeId: string;
  amount: number;
  idempotencyKey: string;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function makeUuid(seq: number): string {
  const hex = seq.toString(16).padStart(12, '0');
  return `550e8400-e29b-41d4-a716-${hex}`;
}

export function createInitialSimulatorState(): SimulatorState {
  const now = '2026-12-16T14:00:00Z';
  return {
    seq: 2,
    users: [
      {
        id: makeUuid(1),
        fullName: 'Ana Silva',
        document: '12345678901',
        email: 'ana@email.com',
        userType: 'COMMON',
        balance: 500,
        version: 0,
        createdAt: now
      },
      {
        id: makeUuid(2),
        fullName: 'Loja do João',
        document: '12345678000199',
        email: 'loja@email.com',
        userType: 'MERCHANT',
        balance: 0,
        version: 0,
        createdAt: now
      }
    ],
    transactions: []
  };
}

function problemDetail(status: number, title: string, detail: string, instance: string) {
  return {
    type: 'about:blank',
    title,
    status,
    detail,
    instance
  };
}

export function simulateCreateUser(
  state: SimulatorState,
  input: SimCreateUserInput
): { nextState: SimulatorState; response: SimApiResponse } {
  const endpoint = 'POST /api/v1/users';
  const fullName = input.fullName.trim();
  const document = input.document.trim();
  const email = input.email.trim().toLowerCase();

  const errors: string[] = [];
  if (!fullName) errors.push('fullName: Nome completo é obrigatório');
  if (!/^\d{11}$|^\d{14}$/.test(document)) {
    errors.push('document: Documento deve ter 11 ou 14 dígitos numéricos');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('email: E-mail inválido');
  }
  if (!Number.isFinite(input.initialBalance) || input.initialBalance < 0) {
    errors.push('initialBalance: Saldo inicial não pode ser negativo');
  }

  if (errors.length > 0) {
    return {
      nextState: state,
      response: {
        status: 400,
        statusText: 'Bad Request',
        endpoint,
        body: problemDetail(400, 'Bad Request', errors.join('; '), '/api/v1/users')
      }
    };
  }

  const duplicate = state.users.some(
    (u) => u.document === document || u.email.toLowerCase() === email
  );
  if (duplicate) {
    return {
      nextState: state,
      response: {
        status: 409,
        statusText: 'Conflict',
        endpoint,
        body: problemDetail(409, 'Conflict', 'CPF/CNPJ ou e-mail já cadastrado.', '/api/v1/users')
      }
    };
  }

  const nextSeq = state.seq + 1;
  const newUser: SimUser = {
    id: makeUuid(nextSeq),
    fullName,
    document,
    email,
    userType: input.userType,
    balance: roundCurrency(input.initialBalance),
    version: 0,
    createdAt: new Date().toISOString()
  };

  return {
    nextState: {
      ...state,
      seq: nextSeq,
      users: [...state.users, newUser]
    },
    response: {
      status: 201,
      statusText: 'Created',
      endpoint,
      body: {
        id: newUser.id,
        fullName: newUser.fullName,
        document: newUser.document,
        email: newUser.email,
        userType: newUser.userType,
        balance: newUser.balance.toFixed(2),
        createdAt: newUser.createdAt
      }
    }
  };
}

export function simulateTransfer(
  state: SimulatorState,
  input: SimTransferInput
): { nextState: SimulatorState; response: SimApiResponse } {
  const endpoint = 'POST /api/v1/transfers';
  const trimmedKey = input.idempotencyKey.trim();
  const idempotencyKey = trimmedKey.length > 0 ? trimmedKey : null;

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return {
      nextState: state,
      response: {
        status: 400,
        statusText: 'Bad Request',
        endpoint,
        body: problemDetail(
          400,
          'Bad Request',
          'amount: Valor da transferência deve ser maior que zero',
          '/api/v1/transfers'
        )
      }
    };
  }

  if (idempotencyKey) {
    const existing = state.transactions.find((t) => t.idempotencyKey === idempotencyKey);
    if (existing) {
      return {
        nextState: state,
        response: {
          status: 201,
          statusText: 'Created (Idempotent Replay)',
          endpoint,
          idempotentReplay: true,
          body: {
            id: existing.id,
            payerId: existing.payerId,
            payerName: existing.payerName,
            payeeId: existing.payeeId,
            payeeName: existing.payeeName,
            amount: existing.amount.toFixed(2),
            createdAt: existing.createdAt
          }
        }
      };
    }
  }

  if (input.payerId === input.payeeId) {
    return {
      nextState: state,
      response: {
        status: 422,
        statusText: 'Unprocessable Entity',
        endpoint,
        body: problemDetail(
          422,
          'Unprocessable Entity',
          'Pagador e recebedor devem ser usuários diferentes.',
          '/api/v1/transfers'
        )
      }
    };
  }

  const payer = state.users.find((u) => u.id === input.payerId);
  if (!payer) {
    return {
      nextState: state,
      response: {
        status: 404,
        statusText: 'Not Found',
        endpoint,
        body: problemDetail(404, 'Not Found', 'Pagador não encontrado.', '/api/v1/transfers')
      }
    };
  }

  const payee = state.users.find((u) => u.id === input.payeeId);
  if (!payee) {
    return {
      nextState: state,
      response: {
        status: 404,
        statusText: 'Not Found',
        endpoint,
        body: problemDetail(404, 'Not Found', 'Recebedor não encontrado.', '/api/v1/transfers')
      }
    };
  }

  if (payer.userType === 'MERCHANT') {
    return {
      nextState: state,
      response: {
        status: 422,
        statusText: 'Unprocessable Entity',
        endpoint,
        body: problemDetail(
          422,
          'Unprocessable Entity',
          'Lojistas não podem realizar transferências.',
          '/api/v1/transfers'
        )
      }
    };
  }

  const amount = roundCurrency(input.amount);
  if (payer.balance < amount) {
    return {
      nextState: state,
      response: {
        status: 422,
        statusText: 'Unprocessable Entity',
        endpoint,
        body: problemDetail(
          422,
          'Unprocessable Entity',
          'Saldo insuficiente.',
          '/api/v1/transfers'
        )
      }
    };
  }

  const nextSeq = state.seq + 1;
  const tx: SimTransaction = {
    id: makeUuid(nextSeq),
    payerId: payer.id,
    payerName: payer.fullName,
    payeeId: payee.id,
    payeeName: payee.fullName,
    amount,
    idempotencyKey,
    createdAt: new Date().toISOString()
  };

  const nextUsers = state.users.map((user) => {
    if (user.id === payer.id) {
      return { ...user, balance: roundCurrency(user.balance - amount), version: user.version + 1 };
    }
    if (user.id === payee.id) {
      return { ...user, balance: roundCurrency(user.balance + amount), version: user.version + 1 };
    }
    return user;
  });

  return {
    nextState: {
      seq: nextSeq,
      users: nextUsers,
      transactions: [tx, ...state.transactions]
    },
    response: {
      status: 201,
      statusText: 'Created',
      endpoint,
      body: {
        id: tx.id,
        payerId: tx.payerId,
        payerName: tx.payerName,
        payeeId: tx.payeeId,
        payeeName: tx.payeeName,
        amount: tx.amount.toFixed(2),
        createdAt: tx.createdAt
      }
    }
  };
}

export function simulateConcurrencyConflict(
  state: SimulatorState
): { nextState: SimulatorState; response: SimApiResponse } {
  return {
    nextState: state,
    response: {
      status: 409,
      statusText: 'Conflict',
      endpoint: 'POST /api/v1/transfers',
      body: problemDetail(
        409,
        'Conflict',
        'Conflito de concorrência ao atualizar o saldo. Tente novamente.',
        '/api/v1/transfers'
      )
    }
  };
}

