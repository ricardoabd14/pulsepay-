import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSimulatorState,
  simulateConcurrencyConflict,
  simulateCreateUser,
  simulateTransfer
} from './pulsepaySimulator';

test('simulateCreateUser validates document and blocks duplicates with 409', () => {
  const initial = createInitialSimulatorState();

  const invalid = simulateCreateUser(initial, {
    fullName: 'Teste',
    document: '123',
    email: 'teste@email.com',
    userType: 'COMMON',
    initialBalance: 100
  });
  assert.equal(invalid.response.status, 400);

  const duplicate = simulateCreateUser(initial, {
    fullName: 'Ana Duplicada',
    document: '12345678901',
    email: 'outra@email.com',
    userType: 'COMMON',
    initialBalance: 100
  });
  assert.equal(duplicate.response.status, 409);

  const created = simulateCreateUser(initial, {
    fullName: 'Carlos Mendes',
    document: '99988877766',
    email: 'carlos@email.com',
    userType: 'COMMON',
    initialBalance: 250
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.nextState.users.length, 3);
});

test('simulateTransfer executes transfer, enforces idempotency, and blocks merchant debit', () => {
  const initial = createInitialSimulatorState();
  const [ana, loja] = initial.users;

  // Happy path
  const first = simulateTransfer(initial, {
    payerId: ana.id,
    payeeId: loja.id,
    amount: 150,
    idempotencyKey: 'req-001'
  });
  assert.equal(first.response.status, 201);
  assert.equal(first.nextState.users[0].balance, 350);
  assert.equal(first.nextState.users[1].balance, 150);
  assert.equal(first.nextState.transactions.length, 1);

  // Idempotent replay should NOT debit again
  const replay = simulateTransfer(first.nextState, {
    payerId: ana.id,
    payeeId: loja.id,
    amount: 150,
    idempotencyKey: 'req-001'
  });
  assert.equal(replay.response.status, 201);
  assert.equal(replay.response.idempotentReplay, true);
  assert.equal(replay.nextState.users[0].balance, 350);
  assert.equal(replay.nextState.transactions.length, 1);

  // Merchant cannot transfer
  const merchantError = simulateTransfer(first.nextState, {
    payerId: loja.id,
    payeeId: ana.id,
    amount: 50,
    idempotencyKey: 'req-002'
  });
  assert.equal(merchantError.response.status, 422);

  // Insufficient balance
  const insufficient = simulateTransfer(first.nextState, {
    payerId: ana.id,
    payeeId: loja.id,
    amount: 999,
    idempotencyKey: 'req-003'
  });
  assert.equal(insufficient.response.status, 422);

  // Optimistic locking conflict
  const conflict = simulateConcurrencyConflict(first.nextState);
  assert.equal(conflict.response.status, 409);
  assert.equal(conflict.nextState, first.nextState);
});
